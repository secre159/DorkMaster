// DorkMaster - Advanced Search Tool
class DorkMaster {
    constructor() {
        this.currentPage = 1;
        this.currentResults = [];
        this.totalResults = 0;
        this.isLoading = false;
        
        // API Configuration - Uses config.js file with fallback
        const fallbackConfig = {
            RAPID_API_KEY: 'b310a361a8msh198e80a37958d75p16ffb9jsn81eb03cddb89',
            RAPID_API_HOST: 'serp-scraper-api.p.rapidapi.com',
            ENDPOINT: 'https://serp-scraper-api.p.rapidapi.com/queries'
        };
        
        const config = window.API_CONFIG || fallbackConfig;
        
        this.apiConfig = {
            rapidApiKey: config.RAPID_API_KEY || '',
            rapidApiHost: config.RAPID_API_HOST || '',
            endpoint: config.ENDPOINT || ''
        };
        
        this.init();
    }

    init() {
        this.loadApiConfig(); // Load user-specific API config
        this.bindEvents();
        this.showConfigAlert();
    }

    // Load API configuration - simplified to use main config only
    loadApiConfig() {
        // Just use the main config from config.js - no user-specific overrides
        console.log('✅ Using main API configuration from config.js');
        console.log('API Config loaded:', this.apiConfig);
    }

    showConfigAlert() {
        console.log('API_CONFIG from window:', window.API_CONFIG);
        console.log('Using fallback config:', !window.API_CONFIG);
        console.log('Final loaded API config:', this.apiConfig);
        
        if (!this.apiConfig.rapidApiKey || !this.apiConfig.rapidApiHost) {
            console.error('❌ API configuration is missing!');
            console.error('rapidApiKey:', this.apiConfig.rapidApiKey ? 'Present' : 'Missing');
            console.error('rapidApiHost:', this.apiConfig.rapidApiHost ? 'Present' : 'Missing');
            console.error('endpoint:', this.apiConfig.endpoint ? 'Present' : 'Missing');
        } else {
            console.log('✅ API configuration loaded successfully!');
            console.log('Using API:', this.apiConfig.rapidApiHost);
            console.log('🔑 API Key format check:', this.validateApiKey(this.apiConfig.rapidApiKey));
        }
    }
    
    validateApiKey(apiKey) {
        if (!apiKey) return { valid: false, reason: 'No API key provided' };
        if (apiKey.length < 20) return { valid: false, reason: 'API key too short' };
        if (!apiKey.includes('msh') || !apiKey.includes('jsn')) return { valid: false, reason: 'Invalid RapidAPI key format' };
        return { valid: true, reason: 'API key format appears valid' };
    }

    bindEvents() {
        // Search functionality
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('dork-query');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }

        // Template buttons - use event delegation for dynamic content
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('template-btn') || e.target.closest('.template-btn')) {
                const btn = e.target.classList.contains('template-btn') ? e.target : e.target.closest('.template-btn');
                const dorkQuery = btn.getAttribute('data-dork');
                if (dorkQuery && !btn.classList.contains('add-custom-btn')) {
                    const queryInput = document.getElementById('dork-query');
                    if (queryInput) {
                        queryInput.value = dorkQuery;
                        this.performSearch();
                    }
                }
            }
        });

        // Advanced options toggle
        const advancedToggle = document.getElementById('toggle-advanced');
        const advancedPanel = document.getElementById('advanced-panel');
        
        if (advancedToggle && advancedPanel) {
            advancedToggle.addEventListener('click', () => {
                advancedPanel.classList.toggle('hidden');
            });
        }

        // Pagination
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        
        if (prevBtn) {
            prevBtn.addEventListener('click', () => {
                if (this.currentPage > 1 && !this.isLoading) {
                    console.log('⬅️ Going to previous page:', this.currentPage - 1);
                    this.currentPage--;
                    this.performSearch(false); // Don't reset page for pagination
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                if (!this.isLoading) {
                    console.log('➡️ Going to next page:', this.currentPage + 1);
                    this.currentPage++;
                    this.performSearch(false); // Don't reset page for pagination
                }
            });
        }

        // Error handling
        const closeErrorBtn = document.getElementById('close-error');
        if (closeErrorBtn) {
            closeErrorBtn.addEventListener('click', () => {
                this.hideError();
            });
        }

        // Modal handling
        const closeModalBtn = document.getElementById('close-modal');
        if (closeModalBtn) {
            closeModalBtn.addEventListener('click', () => {
                this.hideModal();
            });
        }

        // Click outside to close modal
        const modal = document.getElementById('modal');
        if (modal) {
            modal.addEventListener('click', (e) => {
                if (e.target.id === 'modal') {
                    this.hideModal();
                }
            });
        }
    }

    async performSearch(resetPage = true) {
        const query = document.getElementById('dork-query').value.trim();
        
        if (!query) {
            this.showError('Please enter a search query');
            return;
        }

        if (!this.apiConfig.rapidApiKey || !this.apiConfig.rapidApiHost) {
            this.showError('API configuration is missing. Please check the console for more information.');
            return;
        }
        
        // Reset to page 1 for new searches (but not for pagination)
        if (resetPage) {
            this.currentPage = 1;
        }

        this.showLoading();
        
        try {
            const searchParams = this.getSearchParameters();
            const results = await this.callSearchAPI(query, searchParams);
            this.displayResults(results, query);
        } catch (error) {
            console.error('Search error:', error);
            console.error('Error stack:', error.stack);
            console.error('Last request details:', this.lastRequest);
            
            // Show more detailed error information
            let errorMessage = 'Search failed: ' + error.message;
            
            // Special handling for pagination errors
            if (error.message.includes('JSON') || error.message.includes('Empty response')) {
                if (params.page && params.page > 1) {
                    errorMessage = `Pagination failed on page ${params.page}. This usually means:\n`;
                    errorMessage += `• No more results available after page ${params.page - 1}\n`;
                    errorMessage += `• The API doesn't support this page offset (start=${this.lastRequest?.startIndex})\n`;
                    errorMessage += `• Try a different search query or go back to previous pages\n\n`;
                    errorMessage += `Technical error: ${error.message}`;
                    
                    // Offer retry or auto-revert options
                    setTimeout(() => {
                        if (this.currentPage > 1) {
                            console.log('🔄 Auto-reverting to previous page due to pagination error');
                            this.currentPage--;
                            this.updatePagination();
                            showWarning(`Reverted to page ${this.currentPage}. Page ${this.currentPage + 1} appears to have no results.`, 'Pagination Issue');
                        }
                    }, 2000);
                } else {
                    errorMessage += '\n\nThis usually means:';
                    errorMessage += '\n• The API returned an empty or invalid response';
                    errorMessage += '\n• The API key might be invalid or expired';
                    errorMessage += '\n• The API endpoint might be down';
                    errorMessage += '\n\nCheck the browser console for detailed logs.';
                }
            }
            
            this.showError(errorMessage);
        }
        
        this.hideLoading();
    }

    getSearchParameters() {
        return {
            resultsCount: document.getElementById('results-count')?.value || 25,
            safeSearch: document.getElementById('safe-search')?.value || 'moderate',
            dateFilter: document.getElementById('date-filter')?.value || '',
            page: this.currentPage
        };
    }

    async callSearchAPI(query, params) {
        // SERP Scraper API integration using POST with JSON body
        const startIndex = (params.page - 1) * parseInt(params.resultsCount);
        
        // Some APIs have limits on start offset (e.g., max 100 results total)
        const maxStartIndex = 100; // Common API limitation
        
        if (startIndex > maxStartIndex) {
            console.warn(`⚠️ Start index ${startIndex} exceeds typical API limit of ${maxStartIndex}`);
            throw new Error(`Cannot access page ${params.page}. Most search APIs limit results to ${maxStartIndex + parseInt(params.resultsCount)} total results.`);
        }
        
        const requestData = {
            source: 'google_search',
            query: query,
            parse: true,
            limit: parseInt(params.resultsCount),
            start: startIndex  // Add pagination offset
        };

        // Add geographic location if available
        // requestData.geo_location = 'United States'; // Optional
        
        // Add safe search parameter if specified
        if (params.safeSearch === 'strict') {
            requestData.safe = 'active';
        } else if (params.safeSearch === 'off') {
            requestData.safe = 'off';
        }
        
        // Add date filter if specified
        if (params.dateFilter) {
            const dateFilters = {
                'd': 'qdr:d',
                'w': 'qdr:w', 
                'm': 'qdr:m',
                'y': 'qdr:y'
            };
            requestData.tbs = dateFilters[params.dateFilter];
        }

        console.log('🔍 API Request Data:', requestData);
        console.log('📋 Pagination Info:', { page: params.page, limit: params.resultsCount, start: startIndex });
        
        // Store the request for debugging
        this.lastRequest = {
            query,
            page: params.page,
            startIndex,
            timestamp: new Date().toISOString()
        };
        
        const options = {
            method: 'POST',
            headers: {
                'x-rapidapi-key': this.apiConfig.rapidApiKey,
                'x-rapidapi-host': this.apiConfig.rapidApiHost,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        };

        console.log('📡 Sending API request to:', this.apiConfig.endpoint);
        console.log('🔑 Using API key:', this.apiConfig.rapidApiKey ? this.apiConfig.rapidApiKey.substring(0, 10) + '...' : 'Not set');

        let response;
        try {
            response = await fetch(this.apiConfig.endpoint, options);
        } catch (error) {
            console.error('🌐 Network error:', error);
            throw new Error(`Network error: ${error.message}`);
        }
        
        console.log('📥 Response status:', response.status, response.statusText);
        console.log('📋 Response headers:', Object.fromEntries(response.headers.entries()));
        
        if (!response.ok) {
            let errorText;
            try {
                errorText = await response.text();
            } catch (textError) {
                errorText = 'Could not read error response';
            }
            console.error('❌ API Error Response:', errorText);
            throw new Error(`HTTP ${response.status}: ${response.statusText} - ${errorText}`);
        }
        
        // Get the raw response text first
        let responseText;
        try {
            responseText = await response.text();
        } catch (error) {
            console.error('📄 Error reading response text:', error);
            throw new Error(`Failed to read response: ${error.message}`);
        }
        
        console.log('📄 Raw response text (first 500 chars):', responseText.substring(0, 500));
        
        // Try to parse JSON
        let data;
        try {
            if (!responseText || responseText.trim() === '') {
                throw new Error('Empty response received from API');
            }
            data = JSON.parse(responseText);
        } catch (jsonError) {
            console.error('❌ JSON Parse Error:', jsonError);
            console.error('📄 Full response text:', responseText);
            throw new Error(`JSON parsing failed: ${jsonError.message}. Response was: ${responseText.substring(0, 200)}...`);
        }
        
        console.log('✅ Parsed API response:', data);
        return this.parseApiResponse(data);
    }

    parseApiResponse(data) {
        // SERP Scraper API response parser
        console.log('API Response:', data); // For debugging
        
        // Handle SERP Scraper API response structure
        if (data && Array.isArray(data.results) && data.results.length > 0) {
            const firstResult = data.results[0];
            
            // Check if we have the expected SERP structure
            if (firstResult.content && firstResult.content.results) {
                const contentResults = firstResult.content.results;
                const organicResults = contentResults.organic || [];
                const searchInfo = contentResults.search_information || {};
                
                console.log('Found SERP organic results:', organicResults.length);
                
                return {
                    results: organicResults.map(item => ({
                        title: item.title || 'No Title',
                        url: item.url || '#',
                        description: item.desc || item.snippet || 'No description available',
                        displayUrl: item.url_shown || item.url || '#',
                        position: item.pos || 0
                    })),
                    totalResults: parseInt(searchInfo.total_results_count || organicResults.length),
                    searchTime: searchInfo.time_taken_displayed || '0.1',
                    query: searchInfo.query || '',
                    hasLocalPack: !!contentResults.local_pack,
                    localResults: contentResults.local_pack?.items || [],
                    relatedSearches: contentResults.related_searches?.related_searches || []
                };
            }
        }
        
        // Handle alternative response formats
        if (data && data.organic_results && Array.isArray(data.organic_results)) {
            console.log('Found organic results:', data.organic_results.length);
            
            return {
                results: data.organic_results.map((item, index) => ({
                    title: item.title || 'No Title',
                    url: item.link || item.url || '#',
                    description: item.snippet || item.description || 'No description available',
                    displayUrl: item.displayed_link || item.link || item.url || '#',
                    position: item.position || index + 1
                })),
                totalResults: parseInt(data.search_information?.total_results || data.organic_results.length),
                searchTime: data.search_information?.time_taken_displayed || '0.1',
                query: data.search_parameters?.q || '',
                hasLocalPack: !!data.local_results,
                localResults: data.local_results || [],
                relatedSearches: data.related_searches || []
            };
        }
        
        // Handle direct array of results
        if (Array.isArray(data)) {
            console.log('Found direct array of results:', data.length);
            
            return {
                results: data.map((item, index) => ({
                    title: item.title || `Result ${index + 1}`,
                    url: item.url || item.link || '#',
                    description: item.description || item.snippet || 'No description available',
                    displayUrl: item.displayUrl || item.url || item.link || '#',
                    position: index + 1
                })),
                totalResults: data.length,
                searchTime: '0.1'
            };
        }
        
        // Handle error responses
        if (data && data.error) {
            console.error('API Error:', data.error);
            throw new Error(`API Error: ${data.error.message || data.error}`);
        }
        
        // Handle status-based responses
        if (data && data.status && data.status !== 'success') {
            console.warn('API Status:', data.status, data.message);
            throw new Error(`API Status: ${data.status} - ${data.message || 'Unknown error'}`);
        }
        
        // Fallback for unexpected response structure
        console.warn('Unexpected API response structure:', data);
        console.warn('Available keys:', Object.keys(data || {}));
        
        return {
            results: [],
            totalResults: 0,
            searchTime: '0',
            error: 'No search results found in response'
        };
    }

    displayResults(searchData, query) {
        // Add to history if advanced features are available
        if (window.advancedFeatures) {
            window.advancedFeatures.addToHistory(query, searchData);
        }
        
        const resultsSection = document.getElementById('results-section');
        const resultsContainer = document.getElementById('results-container');
        const resultsCountDisplay = document.getElementById('results-count-display');
        const searchTimeDisplay = document.getElementById('search-time');
        
        if (!resultsSection || !resultsContainer) return;
        
        this.currentResults = searchData.results;
        this.totalResults = searchData.totalResults;
        
        // Update results info
        const resultsText = this.currentResults.length > 0 
            ? `${this.currentResults.length} results shown (${this.totalResults.toLocaleString()} total found)`
            : '0 results found';
        if (resultsCountDisplay) resultsCountDisplay.textContent = resultsText;
        if (searchTimeDisplay) searchTimeDisplay.textContent = `(${searchData.searchTime} seconds)`;
        
        // Clear previous results
        resultsContainer.innerHTML = '';
        
        if (this.currentResults.length === 0) {
            resultsContainer.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search"></i>
                    <h3>No results found</h3>
                    <p>Try modifying your search query or using different dorking operators.</p>
                    ${searchData.error ? `<p style="color: #ff9800; margin-top: 1rem;"><strong>Error:</strong> ${searchData.error}</p>` : ''}
                </div>
            `;
        } else {
            // Display local results first if available
            if (searchData.localResults && searchData.localResults.length > 0) {
                const localSection = document.createElement('div');
                localSection.className = 'local-results-section';
                localSection.innerHTML = `
                    <h3><i class="fas fa-map-marker-alt"></i> Local Results</h3>
                    <div class="local-results-grid">
                        ${searchData.localResults.map(local => `
                            <div class="local-result-item">
                                <div class="local-title">${local.title}</div>
                                <div class="local-rating">
                                    <span class="rating-stars">★</span> ${local.rating} (${local.rating_count} reviews)
                                </div>
                                <div class="local-address">${local.address}</div>
                                ${local.subtitle ? `<div class="local-type">${local.subtitle}</div>` : ''}
                            </div>
                        `).join('')}
                    </div>
                `;
                resultsContainer.appendChild(localSection);
            }
            
            // Display organic results
            const organicSection = document.createElement('div');
            organicSection.className = 'organic-results-section';
            if (searchData.localResults && searchData.localResults.length > 0) {
                organicSection.innerHTML = '<h3><i class="fas fa-globe"></i> Web Results</h3>';
            }
            
            this.currentResults.forEach(result => {
                const resultElement = this.createResultElement(result);
                organicSection.appendChild(resultElement);
            });
            
            resultsContainer.appendChild(organicSection);
            
            // Add related searches if available
            if (searchData.relatedSearches && searchData.relatedSearches.length > 0) {
                const relatedSection = document.createElement('div');
                relatedSection.className = 'related-searches-section';
                relatedSection.innerHTML = `
                    <h3><i class="fas fa-lightbulb"></i> Related Searches</h3>
                    <div class="related-searches-grid">
                        ${searchData.relatedSearches.map(related => `
                            <button class="related-search-btn" onclick="document.getElementById('dork-query').value='${related}'; window.dorkMaster.performSearch();">
                                ${related}
                            </button>
                        `).join('')}
                    </div>
                `;
                resultsContainer.appendChild(relatedSection);
            }
        }
        
        // Update pagination
        this.updatePagination();
        
        // Show results section
        resultsSection.classList.remove('hidden');
        
        // Scroll to results
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    createResultElement(result) {
        const resultDiv = document.createElement('div');
        resultDiv.className = 'result-item';
        
        // Sanitize content to prevent XSS
        const title = this.sanitizeHtml(result.title);
        const description = this.sanitizeHtml(result.description);
        const url = this.sanitizeUrl(result.url);
        const displayUrl = this.sanitizeHtml(result.displayUrl || result.url);
        
        resultDiv.innerHTML = `
            <div class="result-title">
                <a href="${url}" target="_blank" rel="noopener noreferrer">${title}</a>
            </div>
            <div class="result-url">${displayUrl}</div>
            <div class="result-description">${description}</div>
        `;
        
        return resultDiv;
    }

    updatePagination() {
        const prevBtn = document.getElementById('prev-page');
        const nextBtn = document.getElementById('next-page');
        const pageInfo = document.getElementById('page-info');
        
        if (!prevBtn || !nextBtn || !pageInfo) return;
        
        const resultsPerPage = parseInt(document.getElementById('results-count')?.value || 25);
        const totalPages = Math.max(Math.ceil(this.totalResults / resultsPerPage), 1);
        const startResult = (this.currentPage - 1) * resultsPerPage + 1;
        const endResult = Math.min(this.currentPage * resultsPerPage, this.totalResults);
        
        // Update page info with more details
        if (this.totalResults > 0) {
            pageInfo.innerHTML = `
                <span>Page ${this.currentPage} of ${totalPages.toLocaleString()}</span>
                <br>
                <small>Results ${startResult.toLocaleString()}-${endResult.toLocaleString()} of ${this.totalResults.toLocaleString()}</small>
            `;
        } else {
            pageInfo.textContent = 'Page 1 of 1';
        }
        
        // Update button states
        prevBtn.disabled = this.currentPage <= 1;
        // For search APIs, we might not know the exact total, so allow next if we got full results
        const hasFullPage = this.currentResults.length >= resultsPerPage;
        nextBtn.disabled = this.currentPage >= totalPages && !hasFullPage;
        
        console.log('📋 Pagination updated:', {
            currentPage: this.currentPage,
            totalPages,
            totalResults: this.totalResults,
            resultsOnPage: this.currentResults.length,
            hasFullPage
        });
    }

    showLoading() {
        this.isLoading = true;
        const loading = document.getElementById('loading');
        const resultsSection = document.getElementById('results-section');
        const searchBtn = document.getElementById('search-btn');
        
        if (loading) loading.classList.remove('hidden');
        if (resultsSection) resultsSection.classList.add('hidden');
        if (searchBtn) searchBtn.disabled = true;
    }

    hideLoading() {
        this.isLoading = false;
        const loading = document.getElementById('loading');
        const searchBtn = document.getElementById('search-btn');
        
        if (loading) loading.classList.add('hidden');
        if (searchBtn) searchBtn.disabled = false;
    }

    showError(message) {
        const errorMessage = document.getElementById('error-message');
        const errorDisplay = document.getElementById('error-display');
        
        if (errorMessage) errorMessage.textContent = message;
        if (errorDisplay) errorDisplay.classList.remove('hidden');
    }

    hideError() {
        const errorDisplay = document.getElementById('error-display');
        if (errorDisplay) errorDisplay.classList.add('hidden');
    }

    showModal(title, content) {
        const modalTitle = document.getElementById('modal-title');
        const modalText = document.getElementById('modal-text');
        const modal = document.getElementById('modal');
        
        if (modalTitle) modalTitle.textContent = title;
        if (modalText) modalText.innerHTML = content;
        if (modal) modal.classList.remove('hidden');
    }

    hideModal() {
        const modal = document.getElementById('modal');
        if (modal) modal.classList.add('hidden');
    }

    // Simple connectivity test
    async testConnectivity() {
        console.log('🌐 Testing basic connectivity...');
        
        try {
            // Simple fetch test to the API endpoint without full API call
            const response = await fetch(this.apiConfig.endpoint, {
                method: 'OPTIONS', // OPTIONS request to check if endpoint exists
                headers: {
                    'x-rapidapi-key': this.apiConfig.rapidApiKey,
                    'x-rapidapi-host': this.apiConfig.rapidApiHost,
                }
            });
            
            console.log('📥 Connectivity test response:', response.status, response.statusText);
            return response;
        } catch (error) {
            console.error('❌ Connectivity test failed:', error);
            throw error;
        }
    }

    // Debug function to test pagination parameters
    async debugPaginationTest() {
        console.log('📋 Testing pagination parameters...');
        
        const query = document.getElementById('dork-query')?.value || 'test';
        const testPages = [1, 2, 3];
        const resultsPerPage = 10;
        
        for (const page of testPages) {
            const startIndex = (page - 1) * resultsPerPage;
            console.log(`Testing page ${page} (start=${startIndex})...`);
            
            try {
                const params = { page, resultsCount: resultsPerPage, safeSearch: 'moderate', dateFilter: '' };
                const result = await this.callSearchAPI(query, params);
                console.log(`✅ Page ${page} worked:`, result.results.length, 'results');
            } catch (error) {
                console.error(`❌ Page ${page} failed:`, error.message);
            }
        }
    }

    // Debug function to test API connectivity
    async debugApiTest() {
        console.log('🔍 Starting API debug test...');
        console.log('API Configuration:', {
            endpoint: this.apiConfig.endpoint,
            host: this.apiConfig.rapidApiHost,
            keyPresent: !!this.apiConfig.rapidApiKey,
            keyLength: this.apiConfig.rapidApiKey?.length || 0,
            keyValidation: this.validateApiKey(this.apiConfig.rapidApiKey)
        });
        
        // Step 1: Test basic connectivity
        try {
            console.log('🔄 Step 1: Testing connectivity...');
            await this.testConnectivity();
            console.log('✅ Connectivity test passed');
        } catch (error) {
            console.warn('⚠️ Connectivity test failed, but continuing with full test:', error.message);
        }
        
        // Step 2: Test full API call
        try {
            console.log('🔄 Step 2: Testing full API call...');
            const testQuery = 'test';
            const testParams = {
                resultsCount: 10,
                safeSearch: 'moderate',
                dateFilter: '',
                page: 1
            };
            
            console.log('🎯 Testing with simple query:', testQuery);
            const result = await this.callSearchAPI(testQuery, testParams);
            console.log('✅ API test successful:', result);
            
            showSuccess('API test completed successfully! Check console for details.', 'Debug Test');
        } catch (error) {
            console.error('❌ API test failed:', error);
            
            let troubleshootingInfo = 'Troubleshooting info:\n\n';
            troubleshootingInfo += `• API Key: ${this.apiConfig.rapidApiKey ? 'Present' : 'Missing'}\n`;
            troubleshootingInfo += `• API Host: ${this.apiConfig.rapidApiHost || 'Missing'}\n`;
            troubleshootingInfo += `• Endpoint: ${this.apiConfig.endpoint || 'Missing'}\n`;
            troubleshootingInfo += `• Error: ${error.message}\n\n`;
            troubleshootingInfo += 'Common solutions:\n';
            troubleshootingInfo += '• Verify your RapidAPI subscription is active\n';
            troubleshootingInfo += '• Check if API key has the correct permissions\n';
            troubleshootingInfo += '• Ensure you have remaining API calls for today';
            
            showError(troubleshootingInfo, 'Debug Test Failed');
        }
    }

    // Utility functions
    sanitizeHtml(str) {
        if (!str) return '';
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }

    sanitizeUrl(url) {
        if (!url) return '#';
        try {
            const urlObj = new URL(url);
            return urlObj.href;
        } catch {
            return '#';
        }
    }
}

// Global functions for modal content - Updated to use new ModalUtils system
function showAbout() {
    const content = `
        <h3>About DorkMaster</h3>
        <p>DorkMaster is an advanced search tool designed for security researchers and ethical hackers. It provides an easy-to-use interface for performing Google dorking queries.</p>
        <br>
        <h4>Features:</h4>
        <ul>
            <li>Predefined dork templates for common searches</li>
            <li>Advanced search options</li>
            <li>Clean, responsive interface</li>
            <li>Export capabilities</li>
        </ul>
        <br>
        <p><strong>Remember:</strong> Always use this tool ethically and responsibly!</p>
    `;
    
    // Use new modal system if available, fallback to old system
    if (typeof showInfo === 'function' && showInfo.length > 0) {
        // New ModalUtils system with parameters
        showInfo(content, 'About DorkMaster');
    } else if (window.dorkMaster) {
        // Fallback to old system
        window.dorkMaster.showModal('About', content);
    }
}

function showDisclaimer() {
    const content = `
        <h3>Legal Disclaimer</h3>
        <p><strong>IMPORTANT:</strong> This tool is provided for educational and authorized testing purposes only.</p>
        <br>
        <h4>You agree to:</h4>
        <ul>
            <li>Use this tool only on systems you own or have explicit written permission to test</li>
            <li>Comply with all applicable local, state, and federal laws</li>
            <li>Not use this tool for malicious purposes</li>
            <li>Take full responsibility for your actions</li>
        </ul>
        <br>
        <p>The developers of this tool are not responsible for any misuse or damage caused by its use.</p>
        <br>
        <p><strong>If you do not agree with these terms, do not use this tool.</strong></p>
    `;
    
    // Use new modal system if available, fallback to old system
    if (typeof showWarning === 'function') {
        showWarning(content, 'Legal Disclaimer');
    } else if (window.dorkMaster) {
        window.dorkMaster.showModal('Legal Disclaimer', content);
    }
}

function showHelp() {
    const content = `
        <h3>How to Use DorkMaster</h3>
        <br>
        <h4>Basic Search:</h4>
        <p>Enter your search query in the search box and click "Search" or press Enter.</p>
        <br>
        <h4>Quick Dorks:</h4>
        <p>Click on any of the predefined dork buttons to quickly search for common vulnerabilities.</p>
        <br>
        <h4>Advanced Options:</h4>
        <p>Click "Advanced Options" to configure results per page, safe search, and date filters.</p>
        <br>
        <h4>Common Dork Operators:</h4>
        <ul>
            <li><code>site:</code> - Search specific websites</li>
            <li><code>filetype:</code> - Search for specific file types</li>
            <li><code>intitle:</code> - Search in page titles</li>
            <li><code>inurl:</code> - Search in URLs</li>
            <li><code>intext:</code> - Search in page content</li>
        </ul>
    `;
    
    // Use new modal system if available, fallback to old system
    if (typeof showInfo === 'function' && showInfo.length > 0) {
        showInfo(content, 'Help');
    } else if (window.dorkMaster) {
        window.dorkMaster.showModal('Help', content);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing DorkMaster...');
    window.dorkMaster = new DorkMaster();
    console.log('✅ DorkMaster initialized successfully!');
});

// Export functionality
function exportResults(format = 'json') {
    if (window.advancedFeatures) {
        window.advancedFeatures.exportCurrentResults(format);
    } else {
        console.log(`Export functionality called with format: ${format}`);
        showWarning(`Export feature will be available once advanced features are loaded. Format requested: ${format}`, 'Export Not Ready');
    }
}

function saveSearch() {
    if (window.advancedFeatures) {
        const query = document.getElementById('dork-query')?.value;
        if (query) {
            window.advancedFeatures.saveCurrentSearch();
        } else {
            showWarning('No search query to save.', 'No Query');
        }
    } else {
        console.log('Save search functionality called');
        showWarning('Save search feature will be available once advanced features are loaded.', 'Save Not Ready');
    }
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    // Ctrl+Enter to search
    if (e.ctrlKey && e.key === 'Enter') {
        if (window.dorkMaster && !window.dorkMaster.isLoading) {
            window.dorkMaster.performSearch();
        }
    }
    
    // Escape to close modals/errors
    if (e.key === 'Escape') {
        if (window.dorkMaster) {
            const modal = document.getElementById('modal');
            const error = document.getElementById('error-display');
            
            if (modal && !modal.classList.contains('hidden')) {
                window.dorkMaster.hideModal();
            } else if (error && !error.classList.contains('hidden')) {
                window.dorkMaster.hideError();
            }
        }
    }
});