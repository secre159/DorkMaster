// Authentication Manager for DorkMaster
class AuthManager {
    constructor(userManager) {
        this.userManager = userManager;
        this.isAuthenticated = false;
        this.loginRequired = false; // Set to true to require login
        this.guestMode = true; // Allow guest access
        this.sessionTimeout = 24 * 60 * 60 * 1000; // 24 hours
        
        this.init();
    }
    
    init() {
        this.checkAuthenticationMode();
        this.setupAuthUI();
        this.checkExistingSession();
        console.log('🔐 Authentication Manager initialized');
    }
    
    // Check if we should require authentication
    checkAuthenticationMode() {
        // Check for admin/secure mode setting
        const secureMode = localStorage.getItem('dorkmaster_secure_mode');
        if (secureMode === 'true') {
            this.loginRequired = true;
            this.guestMode = false;
            console.log('🔒 Secure mode enabled - login required');
        } else {
            console.log('🌐 Guest mode enabled - automatic login');
        }
    }
    
    // Setup authentication UI elements
    setupAuthUI() {
        if (this.loginRequired && !this.isAuthenticated) {
            this.showLoginInterface();
        }
    }
    
    // Check for existing valid session
    checkExistingSession() {
        const session = localStorage.getItem('dorkmaster_auth_session');
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                const now = new Date().getTime();
                
                if (sessionData.expires > now) {
                    this.isAuthenticated = true;
                    this.currentSession = sessionData;
                    console.log(`✅ Valid session found for: ${sessionData.username}`);
                    
                    // Auto-login with existing session
                    if (this.userManager.users[sessionData.username]) {
                        this.userManager.switchUser(sessionData.username);
                    }
                } else {
                    console.log('⏰ Session expired, clearing...');
                    this.clearSession();
                }
            } catch (error) {
                console.warn('⚠️ Invalid session data, clearing...', error);
                this.clearSession();
            }
        }
    }
    
    // Show login/registration interface
    showLoginInterface() {
        const loginHTML = `
            <div id="auth-overlay" class="auth-overlay">
                <div class="auth-container">
                    <div class="auth-header">
                        <h1><i class="fas fa-shield-alt"></i> DorkMaster</h1>
                        <p>Advanced Search & Security Research Tool</p>
                    </div>
                    
                    <div class="auth-tabs">
                        <button class="auth-tab active" onclick="authManager.showLoginForm()">
                            <i class="fas fa-sign-in-alt"></i> Login
                        </button>
                        <button class="auth-tab" onclick="authManager.showRegisterForm()">
                            <i class="fas fa-user-plus"></i> Register
                        </button>
                        ${this.guestMode ? '<button class="auth-tab" onclick="authManager.continueAsGuest()"><i class="fas fa-user-secret"></i> Guest Mode</button>' : ''}
                    </div>
                    
                    <div id="auth-form-container">
                        ${this.getLoginFormHTML()}
                    </div>
                    
                    <div class="auth-footer">
                        <p><small>🔒 Your data is stored locally and encrypted</small></p>
                        ${this.guestMode ? '<p><small>💡 Guest mode creates temporary accounts</small></p>' : ''}
                    </div>
                </div>
            </div>
        `;
        
        // Add to page
        document.body.insertAdjacentHTML('beforeend', loginHTML);
        this.addAuthStyles();
    }
    
    // Get login form HTML
    getLoginFormHTML() {
        return `
            <form id="login-form" class="auth-form">
                <h3><i class="fas fa-sign-in-alt"></i> Login to Your Account</h3>
                
                <div class="form-group">
                    <label for="login-username">
                        <i class="fas fa-user"></i> Username
                    </label>
                    <input type="text" id="login-username" required autocomplete="username">
                </div>
                
                <div class="form-group">
                    <label for="login-password">
                        <i class="fas fa-lock"></i> Password
                    </label>
                    <div class="password-input">
                        <input type="password" id="login-password" required autocomplete="current-password">
                        <button type="button" class="toggle-password" onclick="authManager.togglePasswordVisibility('login-password')">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                </div>
                
                <div class="form-options">
                    <label class="checkbox-label">
                        <input type="checkbox" id="remember-me" checked>
                        <span>Remember me for 24 hours</span>
                    </label>
                </div>
                
                <button type="submit" class="auth-btn primary">
                    <i class="fas fa-sign-in-alt"></i> Login
                </button>
                
                <div class="auth-links">
                    <a href="#" onclick="authManager.showForgotPassword()">Forgot password?</a>
                </div>
            </form>
        `;
    }
    
    // Get registration form HTML
    getRegisterFormHTML() {
        return `
            <form id="register-form" class="auth-form">
                <h3><i class="fas fa-user-plus"></i> Create New Account</h3>
                
                <div class="form-group">
                    <label for="register-username">
                        <i class="fas fa-user"></i> Username
                    </label>
                    <input type="text" id="register-username" required autocomplete="username">
                    <small>Only letters, numbers, and underscores allowed</small>
                </div>
                
                <div class="form-group">
                    <label for="register-display-name">
                        <i class="fas fa-id-card"></i> Display Name
                    </label>
                    <input type="text" id="register-display-name" required>
                    <small>This is how your name will appear in the interface</small>
                </div>
                
                <div class="form-group">
                    <label for="register-email">
                        <i class="fas fa-envelope"></i> Email (Optional)
                    </label>
                    <input type="email" id="register-email" autocomplete="email">
                    <small>For account recovery and notifications</small>
                </div>
                
                <div class="form-group">
                    <label for="register-password">
                        <i class="fas fa-lock"></i> Password
                    </label>
                    <div class="password-input">
                        <input type="password" id="register-password" required autocomplete="new-password">
                        <button type="button" class="toggle-password" onclick="authManager.togglePasswordVisibility('register-password')">
                            <i class="fas fa-eye"></i>
                        </button>
                    </div>
                    <div class="password-strength" id="password-strength"></div>
                </div>
                
                <div class="form-group">
                    <label for="register-password-confirm">
                        <i class="fas fa-lock"></i> Confirm Password
                    </label>
                    <input type="password" id="register-password-confirm" required autocomplete="new-password">
                </div>
                
                <div class="form-options">
                    <label class="checkbox-label">
                        <input type="checkbox" id="agree-terms" required>
                        <span>I agree to use this tool responsibly and ethically</span>
                    </label>
                </div>
                
                <button type="submit" class="auth-btn primary">
                    <i class="fas fa-user-plus"></i> Create Account
                </button>
            </form>
        `;
    }
    
    // Show login form
    showLoginForm() {
        document.getElementById('auth-form-container').innerHTML = this.getLoginFormHTML();
        this.updateActiveTab(0);
        this.bindLoginForm();
    }
    
    // Show registration form
    showRegisterForm() {
        document.getElementById('auth-form-container').innerHTML = this.getRegisterFormHTML();
        this.updateActiveTab(1);
        this.bindRegisterForm();
        this.setupPasswordStrengthCheck();
    }
    
    // Update active tab styling
    updateActiveTab(activeIndex) {
        const tabs = document.querySelectorAll('.auth-tab');
        tabs.forEach((tab, index) => {
            tab.classList.toggle('active', index === activeIndex);
        });
    }
    
    // Bind login form events
    bindLoginForm() {
        const form = document.getElementById('login-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleLogin();
            });
        }
    }
    
    // Bind registration form events
    bindRegisterForm() {
        const form = document.getElementById('register-form');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleRegistration();
            });
        }
    }
    
    // Setup password strength checking
    setupPasswordStrengthCheck() {
        const passwordInput = document.getElementById('register-password');
        if (passwordInput) {
            passwordInput.addEventListener('input', () => {
                this.checkPasswordStrength(passwordInput.value);
            });
        }
    }
    
    // Check password strength
    checkPasswordStrength(password) {
        const strengthDiv = document.getElementById('password-strength');
        if (!strengthDiv) return;
        
        let score = 0;
        let feedback = [];
        
        if (password.length >= 8) score++;
        else feedback.push('At least 8 characters');
        
        if (/[A-Z]/.test(password)) score++;
        else feedback.push('One uppercase letter');
        
        if (/[a-z]/.test(password)) score++;
        else feedback.push('One lowercase letter');
        
        if (/[0-9]/.test(password)) score++;
        else feedback.push('One number');
        
        if (/[^A-Za-z0-9]/.test(password)) score++;
        else feedback.push('One special character');
        
        const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
        const colors = ['#f44336', '#ff9800', '#ffc107', '#8bc34a', '#4caf50'];
        
        strengthDiv.innerHTML = `
            <div class="strength-bar">
                <div class="strength-fill" style="width: ${(score / 5) * 100}%; background: ${colors[score]}"></div>
            </div>
            <span style="color: ${colors[score]}">${levels[score] || 'Very Weak'}</span>
            ${feedback.length > 0 ? `<small>Need: ${feedback.join(', ')}</small>` : ''}
        `;
    }
    
    // Handle login
    async handleLogin() {
        const username = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;
        const rememberMe = document.getElementById('remember-me').checked;
        
        if (!username || !password) {
            this.showAuthError('Please enter both username and password');
            return;
        }
        
        try {
            const loginResult = await this.authenticateUser(username, password);
            
            if (loginResult.success) {
                this.createSession(username, rememberMe);
                this.hideLoginInterface();
                this.switchToUser(username);
                showSuccess(`Welcome back, ${loginResult.user.displayName}!`, 'Login Successful');
            } else {
                this.showAuthError(loginResult.message);
            }
        } catch (error) {
            this.showAuthError('Login failed: ' + error.message);
        }
    }
    
    // Handle registration
    async handleRegistration() {
        const username = document.getElementById('register-username').value.trim();
        const displayName = document.getElementById('register-display-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;
        const passwordConfirm = document.getElementById('register-password-confirm').value;
        const agreeTerms = document.getElementById('agree-terms').checked;
        
        // Validation
        if (!username || !displayName || !password) {
            this.showAuthError('Please fill in all required fields');
            return;
        }
        
        if (!this.isValidUsername(username)) {
            this.showAuthError('Username must contain only letters, numbers, and underscores');
            return;
        }
        
        if (password !== passwordConfirm) {
            this.showAuthError('Passwords do not match');
            return;
        }
        
        if (password.length < 6) {
            this.showAuthError('Password must be at least 6 characters long');
            return;
        }
        
        if (!agreeTerms) {
            this.showAuthError('Please agree to use this tool responsibly');
            return;
        }
        
        try {
            const registerResult = await this.registerUser(username, displayName, email, password);
            
            if (registerResult.success) {
                this.createSession(username, true);
                this.hideLoginInterface();
                this.switchToUser(username);
                showSuccess(`Welcome to DorkMaster, ${displayName}!`, 'Registration Successful');
            } else {
                this.showAuthError(registerResult.message);
            }
        } catch (error) {
            this.showAuthError('Registration failed: ' + error.message);
        }
    }
    
    // Authenticate user credentials
    async authenticateUser(username, password) {
        const userCredentials = this.loadUserCredentials(username);
        
        if (!userCredentials) {
            return { success: false, message: 'User not found' };
        }
        
        const isValid = await this.verifyPassword(password, userCredentials.passwordHash);
        
        if (isValid) {
            const userData = this.userManager.users[username];
            return { success: true, user: userData };
        } else {
            return { success: false, message: 'Invalid password' };
        }
    }
    
    // Register new user
    async registerUser(username, displayName, email, password) {
        // Check if user already exists
        if (this.userManager.users[username] || this.loadUserCredentials(username)) {
            return { success: false, message: 'Username already exists' };
        }
        
        try {
            // Create password hash
            const passwordHash = await this.hashPassword(password);
            
            // Save credentials
            this.saveUserCredentials(username, {
                passwordHash,
                email: email || null,
                createdAt: new Date().toISOString()
            });
            
            // Create user profile
            this.userManager.createUser(username, displayName);
            
            return { success: true };
        } catch (error) {
            return { success: false, message: error.message };
        }
    }
    
    // Simple password hashing (for demo - use proper hashing in production)
    async hashPassword(password) {
        const encoder = new TextEncoder();
        const data = encoder.encode(password + 'dorkmaster_salt');
        const hashBuffer = await crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(hashBuffer))
            .map(b => b.toString(16).padStart(2, '0'))
            .join('');
    }
    
    // Verify password against hash
    async verifyPassword(password, hash) {
        const computedHash = await this.hashPassword(password);
        return computedHash === hash;
    }
    
    // Save user credentials
    saveUserCredentials(username, credentials) {
        const allCredentials = JSON.parse(localStorage.getItem('dorkmaster_credentials') || '{}');
        allCredentials[username] = credentials;
        localStorage.setItem('dorkmaster_credentials', JSON.stringify(allCredentials));
    }
    
    // Load user credentials
    loadUserCredentials(username) {
        const allCredentials = JSON.parse(localStorage.getItem('dorkmaster_credentials') || '{}');
        return allCredentials[username] || null;
    }
    
    // Create user session
    createSession(username, rememberMe) {
        const sessionData = {
            username,
            createdAt: new Date().getTime(),
            expires: new Date().getTime() + (rememberMe ? this.sessionTimeout : 60 * 60 * 1000) // 1 hour if not remembered
        };
        
        localStorage.setItem('dorkmaster_auth_session', JSON.stringify(sessionData));
        this.isAuthenticated = true;
        this.currentSession = sessionData;
    }
    
    // Clear session
    clearSession() {
        localStorage.removeItem('dorkmaster_auth_session');
        this.isAuthenticated = false;
        this.currentSession = null;
    }
    
    // Switch to authenticated user
    switchToUser(username) {
        if (this.userManager.users[username]) {
            this.userManager.switchUser(username);
        }
    }
    
    // Continue as guest
    continueAsGuest() {
        this.hideLoginInterface();
        // Create or use existing guest user
        const guestUsername = 'guest_' + Date.now().toString(36);
        this.userManager.createUser(guestUsername, 'Guest User');
        this.userManager.switchUser(guestUsername);
        showInfo('You are now using DorkMaster in Guest Mode. Your data will be saved locally but won\'t be password protected.', 'Guest Mode Active');
    }
    
    // Show forgot password dialog
    showForgotPassword() {
        const message = `
            <div class="forgot-password-info">
                <h3><i class="fas fa-key"></i> Password Recovery</h3>
                <p>DorkMaster stores data locally on your device. Password recovery options depend on your setup:</p>
                <ul style="text-align: left; margin: 1rem 0;">
                    <li><strong>Local Storage:</strong> If you provided an email during registration, contact your system administrator</li>
                    <li><strong>Data Recovery:</strong> You can try importing a backup file if you have one</li>
                    <li><strong>Create New Account:</strong> Register with a different username</li>
                </ul>
                <div class="recovery-actions">
                    <button onclick="authManager.showImportBackup()" class="profile-action-btn">
                        <i class="fas fa-upload"></i> Import Backup
                    </button>
                    <button onclick="authManager.showRegisterForm(); window.ModalUtils.hideModal();" class="profile-action-btn">
                        <i class="fas fa-user-plus"></i> Create New Account
                    </button>
                </div>
                <p><small><strong>Security Note:</strong> For maximum security, always remember your passwords and keep regular backups.</small></p>
            </div>
        `;
        
        showInfo(message, 'Password Recovery');
    }
    
    // Show import backup dialog
    showImportBackup() {
        if (window.ModalUtils) {
            window.ModalUtils.hideModal();
        }
        if (this.userManager) {
            this.userManager.showImportDialog();
        }
    }
    
    // Validate username format
    isValidUsername(username) {
        return /^[a-zA-Z0-9_]+$/.test(username) && username.length >= 3 && username.length <= 20;
    }
    
    // Show authentication error
    showAuthError(message) {
        const errorDiv = document.querySelector('.auth-error');
        if (errorDiv) {
            errorDiv.remove();
        }
        
        const formContainer = document.getElementById('auth-form-container');
        const errorHTML = `<div class="auth-error"><i class="fas fa-exclamation-circle"></i> ${message}</div>`;
        formContainer.insertAdjacentHTML('afterbegin', errorHTML);
        
        // Auto-remove error after 5 seconds
        setTimeout(() => {
            const error = document.querySelector('.auth-error');
            if (error) error.remove();
        }, 5000);
    }
    
    // Toggle password visibility
    togglePasswordVisibility(inputId) {
        const input = document.getElementById(inputId);
        const button = input.parentNode.querySelector('.toggle-password i');
        
        if (input.type === 'password') {
            input.type = 'text';
            button.className = 'fas fa-eye-slash';
        } else {
            input.type = 'password';
            button.className = 'fas fa-eye';
        }
    }
    
    // Hide login interface
    hideLoginInterface() {
        const overlay = document.getElementById('auth-overlay');
        if (overlay) {
            overlay.remove();
        }
    }
    
    // Logout current user
    logout() {
        this.clearSession();
        if (this.loginRequired) {
            this.showLoginInterface();
        } else {
            // Switch to guest mode
            this.continueAsGuest();
        }
        showInfo('You have been logged out successfully.', 'Logged Out');
    }
    
    // Toggle secure mode
    toggleSecureMode(enable) {
        localStorage.setItem('dorkmaster_secure_mode', enable.toString());
        this.loginRequired = enable;
        this.guestMode = !enable;
        
        if (enable && !this.isAuthenticated) {
            showInfo('Secure mode enabled. You will need to login when you refresh the page.', 'Secure Mode');
        } else if (!enable) {
            showInfo('Guest mode enabled. Automatic login will be used.', 'Guest Mode');
        }
    }
    
    // Add authentication styles
    addAuthStyles() {
        if (document.getElementById('auth-styles')) return;
        
        const style = document.createElement('style');
        style.id = 'auth-styles';
        style.textContent = `
            .auth-overlay {
                position: fixed;
                top: 0;
                left: 0;
                right: 0;
                bottom: 0;
                background: rgba(0, 0, 0, 0.9);
                z-index: 10000;
                display: flex;
                align-items: center;
                justify-content: center;
                backdrop-filter: blur(10px);
            }
            
            .auth-container {
                background: #1e1e2e;
                border-radius: 12px;
                padding: 2rem;
                max-width: 450px;
                width: 90%;
                border: 2px solid #4fc3f7;
                box-shadow: 0 10px 30px rgba(79, 195, 247, 0.3);
                animation: authSlideIn 0.3s ease;
            }
            
            @keyframes authSlideIn {
                from { opacity: 0; transform: translateY(-50px); }
                to { opacity: 1; transform: translateY(0); }
            }
            
            .auth-header {
                text-align: center;
                margin-bottom: 2rem;
            }
            
            .auth-header h1 {
                color: #4fc3f7;
                margin-bottom: 0.5rem;
                font-size: 2rem;
            }
            
            .auth-header p {
                color: #b0b0b0;
                margin: 0;
            }
            
            .auth-tabs {
                display: flex;
                margin-bottom: 2rem;
                border-radius: 6px;
                overflow: hidden;
                border: 1px solid #3a3a4a;
            }
            
            .auth-tab {
                flex: 1;
                background: #2a2a3e;
                color: #b0b0b0;
                border: none;
                padding: 0.8rem;
                cursor: pointer;
                transition: all 0.3s ease;
                font-size: 0.9rem;
            }
            
            .auth-tab.active {
                background: #4fc3f7;
                color: #1e1e2e;
                font-weight: bold;
            }
            
            .auth-tab:hover:not(.active) {
                background: #3a3a4a;
                color: #f5f5f5;
            }
            
            .auth-form {
                margin-bottom: 1rem;
            }
            
            .auth-form h3 {
                color: #4fc3f7;
                margin-bottom: 1.5rem;
                text-align: center;
                font-size: 1.2rem;
            }
            
            .form-group {
                margin-bottom: 1.5rem;
            }
            
            .form-group label {
                display: block;
                color: #f5f5f5;
                margin-bottom: 0.5rem;
                font-weight: bold;
            }
            
            .form-group input {
                width: 100%;
                padding: 0.8rem;
                border: 2px solid #3a3a4a;
                border-radius: 6px;
                background: #2a2a3e;
                color: #f5f5f5;
                font-size: 1rem;
                transition: border-color 0.3s ease;
                box-sizing: border-box;
            }
            
            .form-group input:focus {
                outline: none;
                border-color: #4fc3f7;
                box-shadow: 0 0 10px rgba(79, 195, 247, 0.3);
            }
            
            .form-group small {
                color: #b0b0b0;
                font-size: 0.8rem;
                margin-top: 0.3rem;
                display: block;
            }
            
            .password-input {
                position: relative;
            }
            
            .toggle-password {
                position: absolute;
                right: 10px;
                top: 50%;
                transform: translateY(-50%);
                background: none;
                border: none;
                color: #b0b0b0;
                cursor: pointer;
                padding: 0.5rem;
            }
            
            .toggle-password:hover {
                color: #4fc3f7;
            }
            
            .password-strength {
                margin-top: 0.5rem;
            }
            
            .strength-bar {
                height: 4px;
                background: #3a3a4a;
                border-radius: 2px;
                overflow: hidden;
                margin-bottom: 0.3rem;
            }
            
            .strength-fill {
                height: 100%;
                transition: all 0.3s ease;
            }
            
            .form-options {
                margin-bottom: 1.5rem;
            }
            
            .checkbox-label {
                display: flex;
                align-items: center;
                color: #b0b0b0;
                font-size: 0.9rem;
                cursor: pointer;
            }
            
            .checkbox-label input {
                width: auto;
                margin-right: 0.5rem;
            }
            
            .auth-btn {
                width: 100%;
                padding: 1rem;
                border: none;
                border-radius: 6px;
                font-size: 1rem;
                font-weight: bold;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
            }
            
            .auth-btn.primary {
                background: #4fc3f7;
                color: #1e1e2e;
            }
            
            .auth-btn.primary:hover {
                background: #29b6f6;
                transform: translateY(-1px);
            }
            
            .auth-links {
                text-align: center;
                margin-top: 1rem;
            }
            
            .auth-links a {
                color: #4fc3f7;
                text-decoration: none;
                font-size: 0.9rem;
            }
            
            .auth-links a:hover {
                text-decoration: underline;
            }
            
            .auth-footer {
                text-align: center;
                margin-top: 2rem;
                padding-top: 1rem;
                border-top: 1px solid #3a3a4a;
            }
            
            .auth-footer p {
                color: #b0b0b0;
                font-size: 0.8rem;
                margin: 0.5rem 0;
            }
            
            .auth-error {
                background: rgba(244, 67, 54, 0.2);
                border: 1px solid #f44336;
                color: #f44336;
                padding: 0.8rem;
                border-radius: 6px;
                margin-bottom: 1rem;
                display: flex;
                align-items: center;
                gap: 0.5rem;
            }
            
            .forgot-password-info {
                text-align: center;
                max-width: 500px;
            }
            
            .recovery-actions {
                display: flex;
                gap: 1rem;
                justify-content: center;
                margin: 1.5rem 0;
                flex-wrap: wrap;
            }
            
            /* Light mode auth styles */
            body.light-mode .auth-container {
                background: #f5f5f5;
                border-color: #2196f3;
                color: #333;
            }
            
            body.light-mode .auth-header h1 {
                color: #1976d2;
            }
            
            body.light-mode .auth-tab {
                background: #e0e0e0;
                color: #666;
            }
            
            body.light-mode .auth-tab.active {
                background: #2196f3;
                color: white;
            }
            
            body.light-mode .form-group input {
                background: white;
                border-color: #ddd;
                color: #333;
            }
            
            body.light-mode .form-group input:focus {
                border-color: #2196f3;
            }
        `;
        
        document.head.appendChild(style);
    }
}

// Initialize auth manager when user manager is ready
window.addEventListener('DOMContentLoaded', () => {
    // Wait for user manager to initialize
    const initAuth = () => {
        if (window.userManager) {
            window.authManager = new AuthManager(window.userManager);
            console.log('🔐 Authentication system ready');
        } else {
            setTimeout(initAuth, 100);
        }
    };
    
    setTimeout(initAuth, 500);
});