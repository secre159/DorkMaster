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
        this.bindEvents();
        this.showConfigAlert();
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
        }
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
                if (this.currentPage > 1) {
                    this.currentPage--;
                    this.performSearch();
                }
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                this.currentPage++;
                this.performSearch();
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

    async performSearch() {
        const query = document.getElementById('dork-query').value.trim();
        
        if (!query) {
            this.showError('Please enter a search query');
            return;
        }

        if (!this.apiConfig.rapidApiKey || !this.apiConfig.rapidApiHost) {
            this.showError('API configuration is missing. Please check the console for more information.');
            return;
        }

        this.showLoading();
        
        try {
            const searchParams = this.getSearchParameters();
            const results = await this.callSearchAPI(query, searchParams);
            this.displayResults(results, query);
        } catch (error) {
            console.error('Search error:', error);
            this.showError('Search failed: ' + error.message);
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
        // SERP Scraper API integration
        const requestData = {
            source: 'google_search',
            query: query,
            parse: true,
            limit: parseInt(params.resultsCount),
            start: (params.page - 1) * parseInt(params.resultsCount)
        };

        // Add safe search parameter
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
        
        const options = {
            method: 'POST',
            headers: {
                'x-rapidapi-key': this.apiConfig.rapidApiKey,
                'x-rapidapi-host': this.apiConfig.rapidApiHost,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(requestData)
        };

        const response = await fetch(this.apiConfig.endpoint, options);
        
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
        }
        
        const data = await response.json();
        
        return this.parseApiResponse(data);
    }

    parseApiResponse(data) {
        // SERP Scraper API response parser
        console.log('API Response:', data); // For debugging
        
        // Handle the actual SERP Scraper API response structure
        if (data && Array.isArray(data.results) && data.results.length > 0) {
            const firstResult = data.results[0];
            
            // Check if we have the expected structure
            if (firstResult.content && firstResult.content.results) {
                const contentResults = firstResult.content.results;
                const organicResults = contentResults.organic || [];
                const searchInfo = contentResults.search_information || {};
                
                console.log('Found organic results:', organicResults.length);
                
                return {
                    results: organicResults.map(item => ({
                        title: item.title || 'No Title',
                        url: item.url || '#',
                        description: item.desc || 'No description available',
                        displayUrl: item.url_shown || item.url || '#',
                        position: item.pos || 0
                    })),
                    totalResults: parseInt(searchInfo.total_results_count || organicResults.length),
                    searchTime: '0.1', // API doesn't provide search time
                    query: searchInfo.query || '',
                    hasLocalPack: !!contentResults.local_pack,
                    localResults: contentResults.local_pack?.items || [],
                    relatedSearches: contentResults.related_searches?.related_searches || []
                };
            }
            
            // Fallback: handle if results is directly an array of search results
            if (Array.isArray(data.results)) {
                return {
                    results: data.results.map((item, index) => ({
                        title: item.title || `Result ${index + 1}`,
                        url: item.url || item.link || '#',
                        description: item.description || item.snippet || item.desc || 'No description available',
                        displayUrl: item.displayUrl || item.url_shown || item.url || item.link || '#',
                        position: index + 1
                    })),
                    totalResults: data.results.length,
                    searchTime: '0.1'
                };
            }
        }
        
        // Handle error responses
        if (data && data.error) {
            console.error('API Error:', data.error);
            throw new Error(`API Error: ${data.error}`);
        }
        
        // Handle job status errors
        if (data && data.job && data.job.status !== 'done') {
            console.warn('Job not completed:', data.job.status);
            throw new Error(`Search job status: ${data.job.status}`);
        }
        
        // Fallback for unexpected response structure
        console.warn('Unexpected API response structure:', data);
        console.warn('Available keys:', Object.keys(data || {}));
        console.warn('First result structure:', data?.results?.[0]);
        
        return {
            results: [],
            totalResults: 0,
            searchTime: '0',
            error: 'No organic results found in response'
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
        const totalPages = Math.ceil(this.totalResults / resultsPerPage);
        
        // Update page info
        pageInfo.textContent = `Page ${this.currentPage} of ${totalPages.toLocaleString()}`;
        
        // Update button states
        prevBtn.disabled = this.currentPage <= 1;
        nextBtn.disabled = this.currentPage >= totalPages;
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

// Global functions for modal content
function showInfo() {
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
    if (window.dorkMaster) {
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
    if (window.dorkMaster) {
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
    if (window.dorkMaster) {
        window.dorkMaster.showModal('Help', content);
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Initializing DorkMaster...');
    window.dorkMaster = new DorkMaster();
    console.log('✅ DorkMaster initialized successfully!');
});

// Export functionality placeholder
function exportResults(format = 'json') {
    console.log(`Export functionality called with format: ${format}`);
    alert(`Export feature will be available once advanced features are loaded. Format requested: ${format}`);
}

function saveSearch() {
    console.log('Save search functionality called');
    alert('Save search feature will be available once advanced features are loaded.');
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