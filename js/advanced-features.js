// Advanced Features for DorkMaster
class AdvancedFeatures {
    constructor(dorkMaster) {
        this.dorkMaster = dorkMaster;
        this.searchHistory = [];
        this.customDorks = [];
        this.analytics = {
            totalSearches: 0,
            totalResults: 0,
            highRiskResults: 0,
            searchTimes: [],
            dailyActivity: {},
            riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 }
        };
        this.settings = {
            darkMode: true,
            saveHistory: true,
            riskAnalysis: true,
            autoBlur: false
        };
        
        this.init();
    }

    init() {
        this.loadFromStorage();
        this.bindEvents();
        this.initializeAnalytics();
        this.setupDorkCategories();
        this.setupUserChangeHandler();
    }

    // Helper method for safe event listener binding
    safeAddEventListener(elementId, eventType, handler) {
        const element = document.getElementById(elementId);
        if (element) {
            element.addEventListener(eventType, handler);
            console.log(`✅ Bound ${eventType} event to ${elementId}`);
        } else {
            console.warn(`⚠️ Element with ID '${elementId}' not found, skipping event binding`);
        }
    }

    bindEvents() {
        console.log('🔗 Binding advanced features events...');
        
        // Use a small delay to ensure all DOM elements are loaded
        setTimeout(() => {
            // Toolbar events with better error handling
            this.safeAddEventListener('show-dork-builder', 'click', () => this.showDorkBuilder());
            this.safeAddEventListener('show-batch-search', 'click', () => this.showBatchSearch());
            this.safeAddEventListener('show-search-history', 'click', () => this.showSearchHistory());
            this.safeAddEventListener('show-analytics', 'click', () => this.showAnalytics());
            this.safeAddEventListener('show-api-settings', 'click', () => this.showApiSettings());
            this.safeAddEventListener('toggle-dark-mode', 'click', () => this.toggleDarkMode());

        // Dork Builder events
        this.safeAddEventListener('close-builder-btn', 'click', () => this.hideDorkBuilder());
        this.safeAddEventListener('clear-builder-btn', 'click', () => this.clearDorkBuilder());
        this.safeAddEventListener('test-dork-btn', 'click', () => this.testBuiltDork());
        this.safeAddEventListener('save-dork-btn', 'click', () => this.saveBuiltDork());

        // Batch Search events
        this.safeAddEventListener('close-batch-btn', 'click', () => this.hideBatchSearch());
        this.safeAddEventListener('start-batch-btn', 'click', () => this.startBatchSearch());

        // History events
        this.safeAddEventListener('close-history-btn', 'click', () => this.hideSearchHistory());
        this.safeAddEventListener('clear-history-btn', 'click', () => this.clearSearchHistory());

        // Analytics events
        this.safeAddEventListener('close-analytics-btn', 'click', () => this.hideAnalytics());

        // Custom Dork Dialog events
        this.safeAddEventListener('close-custom-dork', 'click', () => this.hideCustomDorkDialog());
        this.safeAddEventListener('save-custom-dork', 'click', () => this.saveCustomDork());
        this.safeAddEventListener('cancel-custom-dork', 'click', () => this.hideCustomDorkDialog());

        // API Settings events
        this.safeAddEventListener('close-api-settings', 'click', () => this.hideApiSettings());
        this.safeAddEventListener('save-api-settings', 'click', () => this.saveApiSettings());
        this.safeAddEventListener('test-api-connection', 'click', () => this.testApiConnection());

            // Component buttons for dork builder
            document.querySelectorAll('.component-btn').forEach(btn => {
                btn.addEventListener('click', () => this.addComponentToDork(btn));
            });

            // Category tabs
            document.querySelectorAll('.category-tab').forEach(tab => {
                tab.addEventListener('click', () => this.switchDorkCategory(tab.dataset.category));
            });
            
            console.log('✅ Advanced features event binding completed');
        }, 250); // 250ms delay to ensure DOM is ready
    }

    // User Change Handler
    setupUserChangeHandler() {
        window.addEventListener('userChanged', (event) => {
            console.log(`🔄 User changed to: ${event.detail.username}`);
            // Reload data for new user
            this.loadFromStorage();
            // Update UI elements that might show user-specific data
            this.refreshUserSpecificUI();
        });
    }
    
    // Refresh UI elements when user changes
    refreshUserSpecificUI() {
        // Reload custom dorks
        this.loadCustomDorks();
        // Clear any open dialogs
        this.hideSearchHistory();
        this.hideAnalytics();
        this.hideDorkBuilder();
        this.hideBatchSearch();
        // Update analytics displays if visible
        if (!document.getElementById('analytics-section').classList.contains('hidden')) {
            this.drawActivityChart();
            this.drawRiskChart();
        }
    }

    // Dork Categories Management
    setupDorkCategories() {
        this.switchDorkCategory('common'); // Show common dorks by default
    }

    switchDorkCategory(category) {
        // Hide all template grids
        document.querySelectorAll('.template-grid').forEach(grid => {
            grid.classList.add('hidden');
        });

        // Show selected category
        const selectedGrid = document.querySelector(`.template-grid[data-category="${category}"]`);
        if (selectedGrid) {
            selectedGrid.classList.remove('hidden');
        }

        // Update active tab
        document.querySelectorAll('.category-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelector(`.category-tab[data-category="${category}"]`)?.classList.add('active');

        // Load custom dorks if custom category
        if (category === 'custom') {
            this.loadCustomDorks();
        }
    }

    // Search History Management
    addToHistory(query, results, timestamp = new Date()) {
        if (!this.settings.saveHistory) return;

        const historyItem = {
            id: Date.now(),
            query,
            results: results.length,
            totalResults: results.totalResults || 0,
            timestamp,
            riskLevel: this.assessQueryRisk(query)
        };

        this.searchHistory.unshift(historyItem);
        
        // Keep only last 100 searches
        if (this.searchHistory.length > 100) {
            this.searchHistory = this.searchHistory.slice(0, 100);
        }

        this.saveToStorage();
        this.updateAnalytics(historyItem);
    }

    showSearchHistory() {
        const section = document.getElementById('search-history-section');
        const container = document.getElementById('history-container');
        
        container.innerHTML = '';

        if (this.searchHistory.length === 0) {
            container.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-history"></i>
                    <h3>No search history</h3>
                    <p>Your search history will appear here after you perform searches.</p>
                </div>
            `;
        } else {
            this.searchHistory.forEach(item => {
                const historyElement = this.createHistoryElement(item);
                container.appendChild(historyElement);
            });
        }

        section.classList.remove('hidden');
        section.scrollIntoView({ behavior: 'smooth' });
    }

    createHistoryElement(item) {
        const div = document.createElement('div');
        div.className = 'history-item';
        
        const riskColor = this.getRiskColor(item.riskLevel);
        
        div.innerHTML = `
            <div class="history-query">${item.query}</div>
            <div class="history-meta">
                <span>
                    <i class="fas fa-calendar"></i> ${item.timestamp.toLocaleString()}
                    <span style="color: ${riskColor}; margin-left: 1rem;">
                        <i class="fas fa-shield-alt"></i> ${item.riskLevel.toUpperCase()}
                    </span>
                </span>
                <div class="history-actions">
                    <button class="history-action-btn" onclick="advancedFeatures.rerunSearch('${item.query}')">
                        <i class="fas fa-redo"></i> Rerun
                    </button>
                    <button class="history-action-btn" onclick="advancedFeatures.deleteHistoryItem(${item.id})">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }

    rerunSearch(query) {
        document.getElementById('dork-query').value = query;
        this.dorkMaster.performSearch();
        this.hideSearchHistory();
    }

    deleteHistoryItem(id) {
        this.searchHistory = this.searchHistory.filter(item => item.id !== id);
        this.saveToStorage();
        this.showSearchHistory(); // Refresh display
    }

    clearSearchHistory() {
        if (confirm('Are you sure you want to clear all search history?')) {
            this.searchHistory = [];
            this.saveToStorage();
            this.showSearchHistory(); // Refresh display
        }
    }

    hideSearchHistory() {
        document.getElementById('search-history-section').classList.add('hidden');
    }

    // Batch Search Functionality
    showBatchSearch() {
        const section = document.getElementById('batch-search-section');
        section.classList.remove('hidden');
        section.scrollIntoView({ behavior: 'smooth' });
    }

    hideBatchSearch() {
        document.getElementById('batch-search-section').classList.add('hidden');
    }

    async startBatchSearch() {
        const queries = document.getElementById('batch-queries').value.trim().split('\n').filter(q => q.trim());
        const addDelay = document.getElementById('batch-delay').checked;
        const delayTime = parseInt(document.getElementById('batch-delay-time').value) * 1000;

        if (queries.length === 0) {
            showWarning('Please enter at least one search query.', 'No Queries');
            return;
        }

        const progressContainer = document.getElementById('batch-progress');
        const progressFill = document.getElementById('progress-fill');
        const currentQuerySpan = document.getElementById('current-query');
        const progressCounter = document.getElementById('progress-counter');
        const startBtn = document.getElementById('start-batch-btn');

        progressContainer.classList.remove('hidden');
        startBtn.disabled = true;
        startBtn.innerHTML = '<i class="fas fa-stop"></i> Running...';

        let allResults = [];
        
        for (let i = 0; i < queries.length; i++) {
            const query = queries[i].trim();
            const progress = ((i + 1) / queries.length) * 100;
            
            progressFill.style.width = `${progress}%`;
            currentQuerySpan.textContent = `Searching: ${query}`;
            progressCounter.textContent = `${i + 1} / ${queries.length}`;

            try {
                // Set the query and perform search
                document.getElementById('dork-query').value = query;
                
                // Get search parameters
                const searchParams = this.dorkMaster.getSearchParameters();
                
                // Perform the search
                const results = await this.dorkMaster.callSearchAPI(query, searchParams);
                allResults.push({ query, results });
                
                // Add delay if enabled
                if (addDelay && i < queries.length - 1) {
                    await this.sleep(delayTime);
                }
            } catch (error) {
                console.error(`Error searching for "${query}":`, error);
                allResults.push({ query, error: error.message });
            }
        }

        // Show completion
        currentQuerySpan.textContent = 'Batch search completed!';
        progressFill.style.width = '100%';

        // Reset UI
        setTimeout(() => {
            progressContainer.classList.add('hidden');
            startBtn.disabled = false;
            startBtn.innerHTML = '<i class="fas fa-play"></i> Start Batch';
        }, 2000);

        // Export batch results
        this.exportBatchResults(allResults);
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    exportBatchResults(results) {
        const timestamp = new Date().toISOString().split('T')[0];
        const exportData = {
            timestamp: new Date().toISOString(),
            totalQueries: results.length,
            results: results
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `batch-search-results-${timestamp}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Dork Builder Functionality
    showDorkBuilder() {
        const section = document.getElementById('dork-builder-section');
        section.classList.remove('hidden');
        section.scrollIntoView({ behavior: 'smooth' });
    }

    hideDorkBuilder() {
        document.getElementById('dork-builder-section').classList.add('hidden');
    }

    clearDorkBuilder() {
        document.getElementById('built-dork').value = '';
    }

    addComponentToDork(button) {
        const operator = button.dataset.operator;
        const placeholder = button.dataset.placeholder;
        const textarea = document.getElementById('built-dork');
        
        let toAdd = operator;
        if (placeholder) {
            toAdd += placeholder;
        }
        
        // Add space if textarea has content and doesn't end with space
        if (textarea.value && !textarea.value.endsWith(' ')) {
            toAdd = ' ' + toAdd;
        }
        
        textarea.value += toAdd;
        textarea.focus();
        
        // Place cursor after the added operator for user to type
        if (placeholder) {
            const cursorPos = textarea.value.length - placeholder.length;
            textarea.setSelectionRange(cursorPos, textarea.value.length);
        }
    }

    testBuiltDork() {
        const dork = document.getElementById('built-dork').value.trim();
        if (!dork) {
            showWarning('Please build a dork first.', 'No Dork Built');
            return;
        }
        
        document.getElementById('dork-query').value = dork;
        this.dorkMaster.performSearch();
        this.hideDorkBuilder();
    }

    async saveBuiltDork() {
        const dork = document.getElementById('built-dork').value.trim();
        if (!dork) {
            showWarning('Please build a dork first.', 'No Dork Built');
            return;
        }
        
        const name = await showPrompt('Enter a name for this dork:', '', 'Save Dork');
        if (name) {
            this.addCustomDork({
                name: name,
                query: dork,
                risk: 'medium',
                description: 'Built using Dork Builder'
            });
            showSuccess('Dork saved successfully!', 'Dork Saved');
        }
    }

    // Custom Dorks Management
    loadCustomDorks() {
        const container = document.getElementById('custom-dorks-container');
        
        // Clear existing custom dorks except the add button
        const addBtn = container.querySelector('.add-custom-btn');
        container.innerHTML = '';
        container.appendChild(addBtn);

        // Add custom dorks
        this.customDorks.forEach(dork => {
            const button = document.createElement('button');
            button.className = `template-btn`;
            button.setAttribute('data-dork', dork.query);
            button.setAttribute('data-risk', dork.risk);
            button.innerHTML = `
                ${dork.name}
                <button class="delete-custom-btn" onclick="advancedFeatures.deleteCustomDork('${dork.id}')" style="margin-left: 0.5rem; color: #f44336;">
                    <i class="fas fa-times"></i>
                </button>
            `;
            
            // Add click event for search
            button.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-custom-btn') && !e.target.closest('.delete-custom-btn')) {
                    document.getElementById('dork-query').value = dork.query;
                    this.dorkMaster.performSearch();
                }
            });
            
            container.insertBefore(button, addBtn);
        });
    }

    addCustomDork(dorkData) {
        const customDork = {
            id: Date.now().toString(),
            name: dorkData.name,
            query: dorkData.query,
            risk: dorkData.risk,
            description: dorkData.description || '',
            created: new Date()
        };
        
        this.customDorks.push(customDork);
        this.saveToStorage();
        
        if (document.querySelector('.category-tab[data-category="custom"]')?.classList.contains('active')) {
            this.loadCustomDorks();
        }
    }

    deleteCustomDork(id) {
        if (confirm('Are you sure you want to delete this custom dork?')) {
            this.customDorks = this.customDorks.filter(dork => dork.id !== id);
            this.saveToStorage();
            this.loadCustomDorks();
        }
    }

    // Analytics and Statistics
    updateAnalytics(historyItem) {
        this.analytics.totalSearches++;
        this.analytics.totalResults += historyItem.totalResults;
        
        // Update risk distribution
        this.analytics.riskDistribution[historyItem.riskLevel]++;
        
        // Update daily activity
        const dateKey = historyItem.timestamp.toDateString();
        this.analytics.dailyActivity[dateKey] = (this.analytics.dailyActivity[dateKey] || 0) + 1;
        
        // Keep only last 7 days of activity
        const sevenDaysAgo = new Date();
        sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
        
        Object.keys(this.analytics.dailyActivity).forEach(dateKey => {
            if (new Date(dateKey) < sevenDaysAgo) {
                delete this.analytics.dailyActivity[dateKey];
            }
        });
        
        this.saveToStorage();
    }

    showAnalytics() {
        const section = document.getElementById('analytics-section');
        
        // Update stat cards
        document.getElementById('total-searches').textContent = this.analytics.totalSearches;
        document.getElementById('total-results').textContent = this.analytics.totalResults.toLocaleString();
        document.getElementById('high-risk-results').textContent = this.analytics.highRiskResults;
        
        const avgTime = this.analytics.searchTimes.length > 0 
            ? Math.round(this.analytics.searchTimes.reduce((a, b) => a + b, 0) / this.analytics.searchTimes.length)
            : 0;
        document.getElementById('avg-response-time').textContent = `${avgTime}ms`;
        
        // Draw charts
        this.drawActivityChart();
        this.drawRiskChart();
        
        section.classList.remove('hidden');
        section.scrollIntoView({ behavior: 'smooth' });
    }

    hideAnalytics() {
        document.getElementById('analytics-section').classList.add('hidden');
    }

    drawActivityChart() {
        const canvas = document.getElementById('activity-chart');
        const ctx = canvas.getContext('2d');
        
        // Clear canvas
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        // Get last 7 days data
        const data = [];
        const labels = [];
        
        for (let i = 6; i >= 0; i--) {
            const date = new Date();
            date.setDate(date.getDate() - i);
            const dateKey = date.toDateString();
            labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
            data.push(this.analytics.dailyActivity[dateKey] || 0);
        }
        
        this.drawBarChart(ctx, canvas, data, labels, '#4fc3f7');
    }

    drawRiskChart() {
        const canvas = document.getElementById('risk-chart');
        const ctx = canvas.getContext('2d');
        
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        
        const data = [
            this.analytics.riskDistribution.low,
            this.analytics.riskDistribution.medium,
            this.analytics.riskDistribution.high,
            this.analytics.riskDistribution.critical
        ];
        
        const colors = ['#4caf50', '#ff9800', '#f44336', '#9c27b0'];
        const labels = ['Low', 'Medium', 'High', 'Critical'];
        
        this.drawPieChart(ctx, canvas, data, labels, colors);
    }

    drawBarChart(ctx, canvas, data, labels, color) {
        const padding = 40;
        const chartWidth = canvas.width - padding * 2;
        const chartHeight = canvas.height - padding * 2;
        const maxValue = Math.max(...data, 1);
        const barWidth = chartWidth / data.length * 0.8;
        const barSpacing = chartWidth / data.length * 0.2;

        // Draw bars
        data.forEach((value, index) => {
            const barHeight = (value / maxValue) * chartHeight;
            const x = padding + (barWidth + barSpacing) * index + barSpacing / 2;
            const y = padding + chartHeight - barHeight;

            ctx.fillStyle = color;
            ctx.fillRect(x, y, barWidth, barHeight);

            // Draw labels
            ctx.fillStyle = '#b0b0b0';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(labels[index], x + barWidth / 2, canvas.height - 10);
            ctx.fillText(value.toString(), x + barWidth / 2, y - 5);
        });
    }

    drawPieChart(ctx, canvas, data, labels, colors) {
        const centerX = canvas.width / 2;
        const centerY = canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 20;
        const total = data.reduce((sum, value) => sum + value, 0);

        if (total === 0) {
            ctx.fillStyle = '#b0b0b0';
            ctx.font = '14px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('No data available', centerX, centerY);
            return;
        }

        let currentAngle = -Math.PI / 2;

        data.forEach((value, index) => {
            const sliceAngle = (value / total) * 2 * Math.PI;

            // Draw slice
            ctx.beginPath();
            ctx.moveTo(centerX, centerY);
            ctx.arc(centerX, centerY, radius, currentAngle, currentAngle + sliceAngle);
            ctx.closePath();
            ctx.fillStyle = colors[index];
            ctx.fill();

            // Draw label
            const labelAngle = currentAngle + sliceAngle / 2;
            const labelX = centerX + Math.cos(labelAngle) * (radius * 0.7);
            const labelY = centerY + Math.sin(labelAngle) * (radius * 0.7);

            ctx.fillStyle = '#ffffff';
            ctx.font = '12px Arial';
            ctx.textAlign = 'center';
            ctx.fillText(`${labels[index]}: ${value}`, labelX, labelY);

            currentAngle += sliceAngle;
        });
    }

    // Risk Assessment
    assessQueryRisk(query) {
        const lowerQuery = query.toLowerCase();
        
        // Critical risk indicators
        const criticalPatterns = [
            'password', 'pwd', 'passwd', 'api_key', 'secret', 'token',
            'private key', 'credential', 'auth', 'login', 'database',
            'db_password', 'mysql', 'config', 'env'
        ];
        
        // High risk indicators
        const highPatterns = [
            'admin', 'administrator', 'root', 'user', 'email',
            'backup', 'dump', 'sql', 'ftp', 'ssh'
        ];
        
        // Medium risk indicators
        const mediumPatterns = [
            'internal', 'confidential', 'private', 'sensitive',
            'restricted', 'classified'
        ];
        
        if (criticalPatterns.some(pattern => lowerQuery.includes(pattern))) {
            return 'critical';
        } else if (highPatterns.some(pattern => lowerQuery.includes(pattern))) {
            return 'high';
        } else if (mediumPatterns.some(pattern => lowerQuery.includes(pattern))) {
            return 'medium';
        } else {
            return 'low';
        }
    }

    getRiskColor(riskLevel) {
        const colors = {
            low: '#4caf50',
            medium: '#ff9800',
            high: '#f44336',
            critical: '#9c27b0'
        };
        return colors[riskLevel] || '#b0b0b0';
    }

    // Settings Management
    showApiSettings() {
        // Load current settings into dialog
        document.getElementById('api-key-input').value = this.dorkMaster.apiConfig.rapidApiKey || '';
        document.getElementById('api-host-input').value = this.dorkMaster.apiConfig.rapidApiHost || '';
        document.getElementById('api-endpoint-input').value = this.dorkMaster.apiConfig.endpoint || '';
        
        document.getElementById('api-settings-dialog').classList.remove('hidden');
    }

    hideApiSettings() {
        document.getElementById('api-settings-dialog').classList.add('hidden');
    }

    saveApiSettings() {
        const apiKey = document.getElementById('api-key-input').value;
        const apiHost = document.getElementById('api-host-input').value;
        const endpoint = document.getElementById('api-endpoint-input').value;

        // Update the main app configuration
        this.dorkMaster.apiConfig.rapidApiKey = apiKey;
        this.dorkMaster.apiConfig.rapidApiHost = apiHost;
        this.dorkMaster.apiConfig.endpoint = endpoint;

        // Save to localStorage
        localStorage.setItem('dorkmaster_api_config', JSON.stringify(this.dorkMaster.apiConfig));

        showSuccess('API settings saved successfully!', 'Settings Saved');
        this.hideApiSettings();
    }

    async testApiConnection() {
        const testBtn = document.getElementById('test-api-connection');
        const originalText = testBtn.innerHTML;
        
        testBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Testing...';
        testBtn.disabled = true;

        try {
            // Try a simple test search
            const testQuery = 'test';
            const searchParams = { resultsCount: 1, safeSearch: 'moderate', dateFilter: '', page: 1 };
            
            await this.dorkMaster.callSearchAPI(testQuery, searchParams);
            showSuccess('API connection successful!', 'Connection Test');
        } catch (error) {
            showError(`API connection failed: ${error.message}`, 'Connection Failed');
        }

        testBtn.innerHTML = originalText;
        testBtn.disabled = false;
    }

    toggleDarkMode() {
        this.settings.darkMode = !this.settings.darkMode;
        document.body.classList.toggle('light-mode', !this.settings.darkMode);
        
        const btn = document.getElementById('toggle-dark-mode');
        btn.innerHTML = this.settings.darkMode 
            ? '<i class="fas fa-moon"></i> Dark Mode' 
            : '<i class="fas fa-sun"></i> Light Mode';
        
        this.saveToStorage();
    }

    // Custom Dork Dialog
    showCustomDorkDialog() {
        document.getElementById('custom-dork-dialog').classList.remove('hidden');
    }

    hideCustomDorkDialog() {
        document.getElementById('custom-dork-dialog').classList.add('hidden');
        // Clear form
        document.getElementById('custom-dork-name').value = '';
        document.getElementById('custom-dork-query').value = '';
        document.getElementById('custom-dork-risk').value = 'medium';
        document.getElementById('custom-dork-description').value = '';
    }

    saveCustomDork() {
        const name = document.getElementById('custom-dork-name').value.trim();
        const query = document.getElementById('custom-dork-query').value.trim();
        const risk = document.getElementById('custom-dork-risk').value;
        const description = document.getElementById('custom-dork-description').value.trim();

        if (!name || !query) {
            showWarning('Please enter both name and query for the dork.', 'Missing Information');
            return;
        }

        this.addCustomDork({ name, query, risk, description });
        this.hideCustomDorkDialog();
        showSuccess('Custom dork saved successfully!', 'Dork Saved');
    }

    // Export current search results
    exportCurrentResults(format = 'json') {
        if (!window.dorkMaster || !window.dorkMaster.currentResults || window.dorkMaster.currentResults.length === 0) {
            showWarning('No search results available to export.', 'No Results');
            return;
        }

        const currentQuery = document.getElementById('dork-query')?.value || 'unknown';
        const timestamp = new Date().toISOString().split('T')[0];
        const results = window.dorkMaster.currentResults;

        let exportData, fileName, mimeType;

        switch (format.toLowerCase()) {
            case 'json':
                exportData = {
                    timestamp: new Date().toISOString(),
                    query: currentQuery,
                    totalResults: window.dorkMaster.totalResults,
                    results: results
                };
                fileName = `dorking-results-${timestamp}.json`;
                mimeType = 'application/json';
                exportData = JSON.stringify(exportData, null, 2);
                break;

            case 'csv':
                const csvHeaders = ['Position', 'Title', 'URL', 'Description'];
                const csvRows = results.map((result, index) => [
                    index + 1,
                    `"${(result.title || '').replace(/"/g, '""')}"`,
                    result.url || '',
                    `"${(result.description || '').replace(/"/g, '""')}"`
                ]);
                exportData = [csvHeaders, ...csvRows]
                    .map(row => row.join(','))
                    .join('\n');
                fileName = `dorking-results-${timestamp}.csv`;
                mimeType = 'text/csv';
                break;

            case 'pdf':
                showWarning('PDF export functionality requires a library like jsPDF. For now, try JSON or CSV export.', 'PDF Export Not Available');
                return;

            default:
                showError(`Unsupported export format: ${format}`, 'Unsupported Format');
                return;
        }

        // Create and download file
        const blob = new Blob([exportData], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        console.log(`Exported ${results.length} results as ${format.toUpperCase()}`);
    }

    // Save current search to history and favorites
    async saveCurrentSearch() {
        const query = document.getElementById('dork-query')?.value;
        if (!query) {
            showWarning('No search query to save.', 'No Query');
            return;
        }

        const existingSaved = this.customDorks.find(dork => dork.query === query);
        if (existingSaved) {
            showWarning('This search query is already saved!', 'Already Saved');
            return;
        }

        const name = await showPrompt('Enter a name for this saved search:', query, 'Save Search');
        if (name) {
            const riskLevel = this.assessQueryRisk(query);
            this.addCustomDork({
                name: name,
                query: query,
                risk: riskLevel,
                description: 'Saved from search results'
            });
            showSuccess('Search saved successfully! You can find it in the Custom dorks category.', 'Search Saved');
        }
    }

    // Storage Management (User-Specific)
    saveToStorage() {
        if (!window.userManager) {
            console.warn('UserManager not available, using legacy storage');
            const dataToSave = {
                searchHistory: this.searchHistory,
                customDorks: this.customDorks,
                analytics: this.analytics,
                settings: this.settings
            };
            localStorage.setItem('dorkmaster_advanced_data', JSON.stringify(dataToSave));
            return;
        }
        
        window.userManager.saveUserData('search_history', this.searchHistory);
        window.userManager.saveUserData('custom_dorks', this.customDorks);
        window.userManager.saveUserData('analytics', this.analytics);
        window.userManager.saveUserData('settings', this.settings);
        
        // Also update user data in UserManager
        window.userManager.updateCurrentUserData({
            searchHistory: this.searchHistory,
            customDorks: this.customDorks,
            analytics: this.analytics,
            settings: this.settings
        });
    }

    loadFromStorage() {
        try {
            if (!window.userManager) {
                console.warn('UserManager not available, using legacy storage');
                const savedData = localStorage.getItem('dorkmaster_advanced_data');
                if (savedData) {
                    const parsed = JSON.parse(savedData);
                    this.searchHistory = parsed.searchHistory || [];
                    this.customDorks = parsed.customDorks || [];
                    this.analytics = { ...this.analytics, ...(parsed.analytics || {}) };
                    this.settings = { ...this.settings, ...(parsed.settings || {}) };
                }
                return;
            }
            
            // Load user-specific data
            const userData = window.userManager.getCurrentUserData();
            if (userData) {
                this.searchHistory = userData.searchHistory || [];
                this.customDorks = userData.customDorks || [];
                this.analytics = { ...this.analytics, ...(userData.analytics || {}) };
                this.settings = { ...this.settings, ...(userData.settings || {}) };
            }
            
            // Also try loading from user-specific localStorage as fallback
            const storedHistory = window.userManager.loadUserData('search_history');
            if (storedHistory) this.searchHistory = storedHistory;
            
            const storedDorks = window.userManager.loadUserData('custom_dorks');
            if (storedDorks) this.customDorks = storedDorks;
            
            const storedAnalytics = window.userManager.loadUserData('analytics');
            if (storedAnalytics) this.analytics = { ...this.analytics, ...storedAnalytics };
            
            const storedSettings = window.userManager.loadUserData('settings');
            if (storedSettings) this.settings = { ...this.settings, ...storedSettings };
            
            console.log(`✅ Loaded user data for: ${window.userManager.currentUser}`);
        } catch (error) {
            console.error('Error loading from storage:', error);
        }
    }

    initializeAnalytics() {
        // Convert stored timestamps back to Date objects
        this.searchHistory.forEach(item => {
            if (typeof item.timestamp === 'string') {
                item.timestamp = new Date(item.timestamp);
            }
        });
    }
}

// Global functions for HTML onclick handlers
function showCustomDorkDialog() {
    window.advancedFeatures?.showCustomDorkDialog();
}

function toggleApiKeyVisibility() {
    const input = document.getElementById('api-key-input');
    const button = input.parentNode.querySelector('.toggle-visibility i');
    
    if (input.type === 'password') {
        input.type = 'text';
        button.className = 'fas fa-eye-slash';
    } else {
        input.type = 'password';
        button.className = 'fas fa-eye';
    }
}

// Initialize advanced features when the main app is ready
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Advanced features script loaded');
    
    // Wait for the main DorkMaster to be initialized
    const initAdvancedFeatures = (attempts = 0) => {
        const maxAttempts = 50; // Maximum 10 seconds of waiting
        
        if (window.dorkMaster) {
            try {
                window.advancedFeatures = new AdvancedFeatures(window.dorkMaster);
                console.log('✅ Advanced features initialized successfully');
                
                // Test if key elements exist after initialization
                const testElements = ['show-dork-builder', 'show-batch-search', 'show-search-history', 'show-analytics'];
                const missingElements = testElements.filter(id => !document.getElementById(id));
                
                if (missingElements.length > 0) {
                    console.warn('⚠️ Some toolbar elements not found:', missingElements);
                    console.log('This might be normal if the HTML hasn\'t fully loaded yet.');
                } else {
                    console.log('✅ All toolbar elements found and should be functional');
                }
                
            } catch (error) {
                console.error('❌ Error initializing advanced features:', error);
                console.error('Error details:', error.stack);
            }
        } else if (attempts < maxAttempts) {
            console.log(`⏳ Waiting for DorkMaster to initialize... (attempt ${attempts + 1}/${maxAttempts})`);
            setTimeout(() => initAdvancedFeatures(attempts + 1), 200);
        } else {
            console.error('❌ Failed to initialize advanced features: DorkMaster not found after maximum attempts');
        }
    };
    
    // Start initialization with a small delay to ensure DOM is ready
    setTimeout(() => initAdvancedFeatures(0), 100);
});
