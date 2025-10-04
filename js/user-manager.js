// User Management System for DorkMaster
class UserManager {
    constructor() {
        this.currentUser = null;
        this.users = {};
        this.defaultSettings = {
            darkMode: true,
            saveHistory: true,
            riskAnalysis: true,
            autoBlur: false,
            resultsPerPage: 25,
            safeSearch: 'moderate',
            dateFilter: '',
            language: 'en',
            country: 'us'
        };
        
        this.init();
    }

    init() {
        this.loadUsers();
        this.initializeCurrentUser();
        this.migrateExistingDataIfNeeded();
        this.createUserInterface();
        console.log('✅ User Manager initialized');
    }

    // Load all users from localStorage
    loadUsers() {
        try {
            const storedUsers = localStorage.getItem('dorkmaster_users');
            if (storedUsers) {
                this.users = JSON.parse(storedUsers);
                console.log(`📂 Loaded ${Object.keys(this.users).length} users`);
            } else {
                this.users = {};
                console.log('📂 No existing users found');
            }
        } catch (error) {
            console.error('❌ Error loading users:', error);
            this.users = {};
        }
    }

    // Save all users to localStorage
    saveUsers() {
        try {
            localStorage.setItem('dorkmaster_users', JSON.stringify(this.users));
            console.log('💾 Users saved to storage');
        } catch (error) {
            console.error('❌ Error saving users:', error);
        }
    }

    // Initialize or load the current user
    initializeCurrentUser() {
        // Try to get the last active user
        const lastActiveUser = localStorage.getItem('dorkmaster_current_user');
        
        if (lastActiveUser && this.users[lastActiveUser]) {
            this.currentUser = lastActiveUser;
            console.log(`👤 Restored user session: ${this.currentUser}`);
        } else {
            // Create a default user or prompt for user creation
            this.currentUser = this.getDefaultUser();
            console.log(`👤 Using default user: ${this.currentUser}`);
        }
        
        // Set current user in localStorage
        localStorage.setItem('dorkmaster_current_user', this.currentUser);
        
        // Initialize user data if not exists
        if (!this.users[this.currentUser]) {
            const isFirstTimeUser = Object.keys(this.users).length === 0;
            this.createUser(this.currentUser);
            
            // Show welcome message for first-time users
            if (isFirstTimeUser) {
                setTimeout(() => this.showWelcomeMessage(), 2000);
            }
        }
    }

    // Get or create default user based on system info
    getDefaultUser() {
        // Try to use system username or create generic default
        const systemUser = this.getSystemUsername();
        return systemUser || 'default_user';
    }

    // Attempt to get system username (limited in browser environment)
    getSystemUsername() {
        try {
            // Try various methods to get username
            const userAgent = navigator.userAgent;
            const platform = navigator.platform;
            
            // Create a hash-based identifier from browser fingerprint
            const fingerprint = this.createBrowserFingerprint();
            return `user_${fingerprint.substring(0, 8)}`;
        } catch (error) {
            console.warn('⚠️ Could not determine system username:', error);
            return null;
        }
    }

    // Create a simple browser fingerprint for user identification
    createBrowserFingerprint() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('DorkMaster fingerprint', 2, 2);
        
        const fingerprint = [
            navigator.userAgent,
            navigator.language,
            screen.width + 'x' + screen.height,
            new Date().getTimezoneOffset(),
            canvas.toDataURL()
        ].join('|');
        
        // Simple hash function
        let hash = 0;
        for (let i = 0; i < fingerprint.length; i++) {
            const char = fingerprint.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }
        
        return Math.abs(hash).toString(16);
    }

    // Create a new user
    createUser(username, displayName = null) {
        if (!username || username.trim() === '') {
            throw new Error('Username cannot be empty');
        }

        username = username.trim().toLowerCase();
        
        if (this.users[username]) {
            console.log(`👤 User ${username} already exists, loading existing data`);
            return username;
        }

        const userData = {
            username: username,
            displayName: displayName || username,
            createdAt: new Date().toISOString(),
            lastActive: new Date().toISOString(),
            settings: { ...this.defaultSettings },
            searchHistory: [],
            customDorks: [],
            analytics: {
                totalSearches: 0,
                totalResults: 0,
                highRiskResults: 0,
                searchTimes: [],
                dailyActivity: {},
                riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 }
            }
        };

        this.users[username] = userData;
        this.saveUsers();
        
        console.log(`✅ Created new user: ${username}`);
        return username;
    }

    // Switch to a different user
    switchUser(username) {
        username = username.trim().toLowerCase();
        
        if (!this.users[username]) {
            throw new Error(`User ${username} does not exist`);
        }

        // Update last active time for previous user
        if (this.currentUser && this.users[this.currentUser]) {
            this.users[this.currentUser].lastActive = new Date().toISOString();
        }

        this.currentUser = username;
        this.users[username].lastActive = new Date().toISOString();
        
        localStorage.setItem('dorkmaster_current_user', this.currentUser);
        this.saveUsers();
        
        console.log(`👤 Switched to user: ${this.currentUser}`);
        
        // Reload application data for new user
        this.loadUserData();
        
        // Trigger event for other components to reload
        window.dispatchEvent(new CustomEvent('userChanged', { 
            detail: { username: this.currentUser } 
        }));
    }

    // Get current user data
    getCurrentUserData() {
        if (!this.currentUser || !this.users[this.currentUser]) {
            return null;
        }
        return this.users[this.currentUser];
    }

    // Update current user data
    updateCurrentUserData(updates) {
        if (!this.currentUser) return false;
        
        this.users[this.currentUser] = {
            ...this.users[this.currentUser],
            ...updates,
            lastActive: new Date().toISOString()
        };
        
        this.saveUsers();
        return true;
    }

    // Get user-specific localStorage key
    getUserKey(key) {
        return `dorkmaster_${this.currentUser}_${key}`;
    }

    // Save data to user-specific localStorage
    saveUserData(key, data) {
        try {
            const userKey = this.getUserKey(key);
            localStorage.setItem(userKey, JSON.stringify(data));
            console.log(`💾 Saved ${key} for user ${this.currentUser}`);
            return true;
        } catch (error) {
            console.error(`❌ Error saving ${key}:`, error);
            return false;
        }
    }

    // Load data from user-specific localStorage
    loadUserData(key = null) {
        if (key) {
            try {
                const userKey = this.getUserKey(key);
                const data = localStorage.getItem(userKey);
                return data ? JSON.parse(data) : null;
            } catch (error) {
                console.error(`❌ Error loading ${key}:`, error);
                return null;
            }
        } else {
            // Load all user data and update components
            if (window.advancedFeatures) {
                window.advancedFeatures.loadFromStorage();
            }
            if (window.dorkMaster) {
                window.dorkMaster.loadApiConfig();
            }
        }
    }

    // Delete a user and all their data
    deleteUser(username) {
        username = username.trim().toLowerCase();
        
        if (!this.users[username]) {
            throw new Error(`User ${username} does not exist`);
        }

        if (username === this.currentUser) {
            throw new Error('Cannot delete the currently active user');
        }

        // Delete user-specific localStorage entries
        const userPrefix = `dorkmaster_${username}_`;
        const keysToDelete = [];
        
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(userPrefix)) {
                keysToDelete.push(key);
            }
        }
        
        keysToDelete.forEach(key => localStorage.removeItem(key));
        
        // Remove user from users object
        delete this.users[username];
        this.saveUsers();
        
        console.log(`🗑️ Deleted user: ${username}`);
    }

    // Get list of all users
    getAllUsers() {
        return Object.keys(this.users).map(username => ({
            username,
            displayName: this.users[username].displayName,
            lastActive: this.users[username].lastActive,
            createdAt: this.users[username].createdAt,
            isActive: username === this.currentUser
        }));
    }

    // Export user data
    exportUserData(username = null) {
        const targetUser = username || this.currentUser;
        
        if (!this.users[targetUser]) {
            throw new Error(`User ${targetUser} does not exist`);
        }

        const userData = this.users[targetUser];
        const exportData = {
            version: '1.0',
            exportDate: new Date().toISOString(),
            user: userData,
            localStorage: {}
        };

        // Export user-specific localStorage data
        const userPrefix = `dorkmaster_${targetUser}_`;
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.startsWith(userPrefix)) {
                try {
                    exportData.localStorage[key] = localStorage.getItem(key);
                } catch (error) {
                    console.warn(`⚠️ Could not export ${key}:`, error);
                }
            }
        }

        return exportData;
    }

    // Import user data
    importUserData(importData, username = null) {
        try {
            if (!importData.version || !importData.user) {
                throw new Error('Invalid import data format');
            }

            const targetUser = username || importData.user.username;
            
            // Create or update user
            this.users[targetUser] = {
                ...importData.user,
                username: targetUser,
                lastActive: new Date().toISOString()
            };

            // Import localStorage data
            if (importData.localStorage) {
                Object.entries(importData.localStorage).forEach(([key, value]) => {
                    try {
                        localStorage.setItem(key, value);
                    } catch (error) {
                        console.warn(`⚠️ Could not import ${key}:`, error);
                    }
                });
            }

            this.saveUsers();
            console.log(`✅ Imported data for user: ${targetUser}`);
            return targetUser;
        } catch (error) {
            console.error('❌ Error importing user data:', error);
            throw error;
        }
    }

    // Create simple interface (just dark mode toggle)
    createUserInterface() {
        this.setupDarkModeToggle();
        console.log('✅ Simple interface created (dark mode only)');
    }

    // Setup dark mode toggle functionality
    setupDarkModeToggle() {
        const darkModeBtn = document.getElementById('toggle-dark-mode');
        if (darkModeBtn) {
            darkModeBtn.addEventListener('click', () => {
                this.toggleDarkMode();
            });
            
            // Load saved dark mode preference
            this.loadDarkModeSettings();
        }
    }
    
    // Toggle dark mode
    toggleDarkMode() {
        const body = document.body;
        const isLightMode = body.classList.toggle('light-mode');
        
        // Save preference (darkMode = true means dark theme, false means light)
        const userData = this.getCurrentUserData();
        if (userData) {
            userData.settings.darkMode = !isLightMode; // If light mode is active, darkMode setting is false
            this.updateCurrentUserData(userData);
            this.saveUsers();
        }
        
        // Update button text
        const btn = document.getElementById('toggle-dark-mode');
        if (btn) {
            const icon = btn.querySelector('i');
            const text = isLightMode ? 'Dark Mode' : 'Light Mode';
            const iconClass = isLightMode ? 'fa-moon' : 'fa-sun';
            
            if (icon) {
                icon.className = `fas ${iconClass}`;
            }
            btn.innerHTML = `<i class="fas ${iconClass}"></i> ${text}`;
        }
        
        console.log(`🎨 Switched to ${isLightMode ? 'light' : 'dark'} mode`);
    }
    
    // Load dark mode settings
    loadDarkModeSettings() {
        const userData = this.getCurrentUserData();
        if (userData && userData.settings) {
            const isDarkMode = userData.settings.darkMode;
            const btn = document.getElementById('toggle-dark-mode');
            
            if (isDarkMode === false) {
                // User prefers light mode
                document.body.classList.add('light-mode');
                if (btn) {
                    btn.innerHTML = '<i class="fas fa-moon"></i> Dark Mode';
                }
            } else {
                // User prefers dark mode (default)
                document.body.classList.remove('light-mode');
                if (btn) {
                    btn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
                }
            }
        } else {
            // Default to dark mode if no preference saved
            const btn = document.getElementById('toggle-dark-mode');
            if (btn) {
                btn.innerHTML = '<i class="fas fa-sun"></i> Light Mode';
            }
        }
    }

    // User profile functions removed - using simple browser fingerprint system



    // Edit current user's display name
    async editDisplayName() {
        try {
            const currentData = this.getCurrentUserData();
            if (!currentData) {
                showError('Unable to load current user data', 'Edit Failed');
                return;
            }
            
            const newDisplayName = await showPrompt(
                `Enter new display name for ${currentData.username}:`,
                'Edit Display Name',
                currentData.displayName
            );
            
            if (newDisplayName && newDisplayName.trim() !== currentData.displayName) {
                this.updateCurrentUserData({
                    displayName: newDisplayName.trim()
                });
                
                // Update UI
                this.updateUserInterfaceElements();
                
                showSuccess(`Display name updated to: ${newDisplayName.trim()}`, 'Name Updated');
                
                // Close any open modals
                if (window.ModalUtils) {
                    window.ModalUtils.hideModal();
                }
            }
        } catch (error) {
            if (error.message !== 'User cancelled') {
                showError(`Failed to update display name: ${error.message}`, 'Edit Failed');
            }
        }
    }
    
    // Update user interface elements when user data changes
    updateUserInterfaceElements() {
        const userSection = document.getElementById('user-section');
        if (userSection) {
            const currentUserData = this.getCurrentUserData();
            const displayName = currentUserData ? currentUserData.displayName : this.currentUser;
            
            const profileBtn = document.getElementById('user-profile-btn');
            if (profileBtn) {
                profileBtn.innerHTML = `<i class="fas fa-user"></i> ${displayName}`;
            }
        }
    }

    // Show import dialog
    showImportDialog() {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.json';
        input.style.display = 'none';
        
        input.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    try {
                        const importData = JSON.parse(event.target.result);
                        const importedUser = this.importUserData(importData);
                        showSuccess(`Imported data for user: ${importedUser}`, 'Import Complete');
                    } catch (error) {
                        showError(`Import failed: ${error.message}`, 'Import Failed');
                    }
                };
                reader.readAsText(file);
            }
            document.body.removeChild(input);
        };
        
        document.body.appendChild(input);
        input.click();
    }
    
    // Show welcome message for first-time users
    showWelcomeMessage() {
        const userData = this.getCurrentUserData();
        if (!userData) return;
        
        const welcomeMessage = `Welcome to DorkMaster!\n\n` +
            `You've been automatically set up with user ID: ${userData.username}\n\n` +
            `This multi-user system keeps your data separate and secure:\n\n` +
            `• Search History: Your searches are saved privately\n` +
            `• Custom Dorks: Create and save your own search templates\n` +
            `• Settings: Personalized preferences (dark mode, etc.)\n` +
            `• API Config: Your own API keys and configurations\n` +
            `• Analytics: Track your search patterns and statistics\n\n` +
            `Tip: Click your username in the toolbar anytime to manage users or switch profiles!`;
        
        alert(welcomeMessage);
    }
    
    
    // Authentication functions removed - using simple browser fingerprint only
    
    // Get relative time string (e.g., "5 minutes ago", "2 hours ago")
    getRelativeTime(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHours < 24) return `${diffHours}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return date.toLocaleDateString();
    }
    
    // Check if user was recently active (within last hour)
    isRecentlyActive(dateString) {
        const now = new Date();
        const date = new Date(dateString);
        const diffMs = now - date;
        return diffMs < (60 * 60 * 1000); // 1 hour in milliseconds
    }

    // Check if migration is needed and perform it
    migrateExistingDataIfNeeded() {
        // Check if this is the first time using the user management system
        const migrationFlag = localStorage.getItem('dorkmaster_migration_completed');
        if (migrationFlag) {
            return; // Migration already completed
        }
        
        console.log('🔄 Checking for existing data to migrate...');
        this.migrateExistingData();
        
        // Mark migration as completed
        localStorage.setItem('dorkmaster_migration_completed', 'true');
        console.log('✅ Migration check completed');
    }
    
    // Migrate existing data to current user
    migrateExistingData() {
        const legacyKeys = [
            'dorkmaster_search_history',
            'dorkmaster_custom_dorks', 
            'dorkmaster_analytics',
            'dorkmaster_settings',
            'dorkmaster_api_config',
            'dorkmaster_advanced_data'
        ];

        let migratedAny = false;
        const userData = this.getCurrentUserData();
        
        legacyKeys.forEach(oldKey => {
            const data = localStorage.getItem(oldKey);
            if (data) {
                try {
                    const parsedData = JSON.parse(data);
                    
                    // Handle different types of legacy data
                    switch(oldKey) {
                        case 'dorkmaster_advanced_data':
                            // Migrate comprehensive advanced data
                            if (parsedData.searchHistory) userData.searchHistory = parsedData.searchHistory;
                            if (parsedData.customDorks) userData.customDorks = parsedData.customDorks;
                            if (parsedData.analytics) userData.analytics = { ...userData.analytics, ...parsedData.analytics };
                            if (parsedData.settings) userData.settings = { ...userData.settings, ...parsedData.settings };
                            break;
                            
                        case 'dorkmaster_search_history':
                            userData.searchHistory = parsedData;
                            break;
                            
                        case 'dorkmaster_custom_dorks':
                            userData.customDorks = parsedData;
                            break;
                            
                        case 'dorkmaster_analytics':
                            userData.analytics = { ...userData.analytics, ...parsedData };
                            break;
                            
                        case 'dorkmaster_settings':
                            userData.settings = { ...userData.settings, ...parsedData };
                            break;
                            
                        case 'dorkmaster_api_config':
                            userData.apiConfig = { ...userData.apiConfig, ...parsedData };
                            break;
                    }
                    
                    // Also create user-specific localStorage entry
                    const newKey = oldKey.replace('dorkmaster_', `dorkmaster_${this.currentUser}_`);
                    localStorage.setItem(newKey, data);
                    
                    // Remove old key
                    localStorage.removeItem(oldKey);
                    migratedAny = true;
                    
                    console.log(`🔄 Migrated ${oldKey} to user-specific storage`);
                } catch (error) {
                    console.warn(`⚠️ Error migrating ${oldKey}:`, error);
                }
            }
        });

        if (migratedAny) {
            // Update user data with migrated information
            this.updateCurrentUserData(userData);
            console.log('✅ Legacy data migration completed for user:', this.currentUser);
        } else {
            console.log('📁 No legacy data found to migrate');
        }
    }
}

// Debug function to test userManager
function testUserManager() {
    console.log('🧪 Testing userManager...');
    if (window.userManager) {
        console.log('✅ userManager exists:', window.userManager);
        console.log('Current user:', window.userManager.currentUser);
        return true;
    } else {
        console.error('❌ userManager not found!');
        return false;
    }
}

// Global test function
window.testUserManager = testUserManager;

// Global user manager instance
window.userManager = new UserManager();

// Test after creation
setTimeout(() => {
    console.log('🔧 UserManager initialization check:');
    testUserManager();
}, 1000);
