// Modal Utility Functions for DorkMaster
// Replaces all alert() calls with styled modal dialogs

class ModalUtils {
    constructor() {
        console.log('🏗️  ModalUtils constructor called');
        this.createModalHTML();
        this.bindEvents();
        console.log('✅ ModalUtils constructor completed');
    }

    createModalHTML() {
        // Check if modal already exists
        if (document.getElementById('utility-modal')) return;

        const modalHTML = `
            <!-- Utility Modal for Messages -->
            <div id="utility-modal" class="modal hidden">
                <div class="modal-content">
                    <div class="modal-header" id="utility-modal-header">
                        <h2 id="utility-modal-title">
                            <i id="utility-modal-icon" class="fas fa-info-circle"></i>
                            <span id="utility-modal-title-text">Message</span>
                        </h2>
                        <button id="utility-modal-close" class="close-modal">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                    <div class="modal-body">
                        <p id="utility-modal-message"></p>
                        <div id="utility-modal-input-container" class="hidden">
                            <input type="text" id="utility-modal-input" class="form-input" placeholder="">
                        </div>
                    </div>
                    <div class="modal-footer" id="utility-modal-footer">
                        <button id="utility-modal-confirm" class="btn primary">
                            <i class="fas fa-check"></i> OK
                        </button>
                        <button id="utility-modal-cancel" class="btn secondary hidden">
                            <i class="fas fa-times"></i> Cancel
                        </button>
                    </div>
                </div>
            </div>
        `;

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    bindEvents() {
        // Use event delegation since modal might not exist when this is called
        document.addEventListener('click', (e) => {
            if (e.target.id === 'utility-modal-close' || e.target.closest('#utility-modal-close')) {
                this.closeModal();
            } else if (e.target.id === 'utility-modal-cancel' || e.target.closest('#utility-modal-cancel')) {
                this.closeModal();
                if (this.currentReject) this.currentReject(false);
            } else if (e.target.id === 'utility-modal-confirm' || e.target.closest('#utility-modal-confirm')) {
                this.handleConfirm();
            } else if (e.target.id === 'utility-modal') {
                // Click outside modal to close
                this.closeModal();
                if (this.currentReject) this.currentReject(false);
            }
        });

        // Handle Enter key in input
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Enter' && document.getElementById('utility-modal-input') === document.activeElement) {
                this.handleConfirm();
            } else if (e.key === 'Escape') {
                const modal = document.getElementById('utility-modal');
                if (modal && !modal.classList.contains('hidden')) {
                    this.closeModal();
                    if (this.currentReject) this.currentReject(false);
                }
            }
        });
    }

    handleConfirm() {
        const inputContainer = document.getElementById('utility-modal-input-container');
        const input = document.getElementById('utility-modal-input');
        
        if (inputContainer && !inputContainer.classList.contains('hidden')) {
            // This is a prompt dialog
            const value = input.value;
            this.closeModal();
            if (this.currentResolve) this.currentResolve(value);
        } else {
            // This is an alert or confirm dialog
            this.closeModal();
            if (this.currentResolve) this.currentResolve(true);
        }
    }

    closeModal() {
        const modal = document.getElementById('utility-modal');
        if (modal) {
            modal.classList.add('hidden');
        }
        
        // Clear any pending promises
        this.currentResolve = null;
        this.currentReject = null;
    }
    
    hideModal() {
        this.closeModal();
    }

    showModal(type, title, message, options = {}) {
        return new Promise((resolve, reject) => {
            this.currentResolve = resolve;
            this.currentReject = reject;

            const modal = document.getElementById('utility-modal');
            const header = document.getElementById('utility-modal-header');
            const titleElement = document.getElementById('utility-modal-title-text');
            const iconElement = document.getElementById('utility-modal-icon');
            const messageElement = document.getElementById('utility-modal-message');
            const confirmBtn = document.getElementById('utility-modal-confirm');
            const cancelBtn = document.getElementById('utility-modal-cancel');
            const inputContainer = document.getElementById('utility-modal-input-container');
            const input = document.getElementById('utility-modal-input');

            if (!modal) {
                console.error('Utility modal not found, falling back to alert');
                alert(message);
                resolve(true);
                return;
            }

            // Set content
            titleElement.textContent = title;
            messageElement.innerHTML = message.replace(/\n/g, '<br>');

            // Configure based on type
            switch (type) {
                case 'success':
                    header.className = 'modal-header success';
                    iconElement.className = 'fas fa-check-circle';
                    confirmBtn.innerHTML = '<i class="fas fa-check"></i> OK';
                    confirmBtn.className = 'btn success';
                    break;
                case 'error':
                    header.className = 'modal-header error';
                    iconElement.className = 'fas fa-exclamation-circle';
                    confirmBtn.innerHTML = '<i class="fas fa-check"></i> OK';
                    confirmBtn.className = 'btn error';
                    break;
                case 'warning':
                    header.className = 'modal-header warning';
                    iconElement.className = 'fas fa-exclamation-triangle';
                    confirmBtn.innerHTML = '<i class="fas fa-check"></i> OK';
                    confirmBtn.className = 'btn warning';
                    break;
                case 'confirm':
                    header.className = 'modal-header info';
                    iconElement.className = 'fas fa-question-circle';
                    confirmBtn.innerHTML = '<i class="fas fa-check"></i> Yes';
                    confirmBtn.className = 'btn primary';
                    cancelBtn.classList.remove('hidden');
                    break;
                case 'prompt':
                    header.className = 'modal-header info';
                    iconElement.className = 'fas fa-edit';
                    confirmBtn.innerHTML = '<i class="fas fa-check"></i> OK';
                    confirmBtn.className = 'btn primary';
                    cancelBtn.classList.remove('hidden');
                    inputContainer.classList.remove('hidden');
                    input.placeholder = options.placeholder || '';
                    input.value = options.defaultValue || '';
                    break;
                default:
                    header.className = 'modal-header info';
                    iconElement.className = 'fas fa-info-circle';
                    confirmBtn.innerHTML = '<i class="fas fa-check"></i> OK';
                    confirmBtn.className = 'btn primary';
                    break;
            }

            // Hide cancel button for simple alerts
            if (type !== 'confirm' && type !== 'prompt') {
                cancelBtn.classList.add('hidden');
            }

            // Hide input container for non-prompt dialogs
            if (type !== 'prompt') {
                inputContainer.classList.add('hidden');
            }

            // Show modal
            modal.classList.remove('hidden');

            // Focus input if prompt
            if (type === 'prompt') {
                setTimeout(() => {
                    input.focus();
                    input.select();
                }, 100);
            }
        });
    }

    // Convenience methods
    alert(message, title = 'Information') {
        return this.showModal('info', title, message);
    }

    success(message, title = 'Success') {
        return this.showModal('success', title, message);
    }

    error(message, title = 'Error') {
        return this.showModal('error', title, message);
    }

    warning(message, title = 'Warning') {
        return this.showModal('warning', title, message);
    }

    confirm(message, title = 'Confirm') {
        return this.showModal('confirm', title, message);
    }

    prompt(message, defaultValue = '', title = 'Input Required') {
        return this.showModal('prompt', title, message, { defaultValue, placeholder: 'Enter value...' });
    }
}

// Export ModalUtils class to window immediately
window.ModalUtils = ModalUtils;
console.log('✅ ModalUtils class exported to window');

// Create basic convenience functions immediately (before initialization)
window.showInfo = function(message, title = 'Information') {
    if (window.modalUtils && typeof window.modalUtils.alert === 'function') {
        return window.modalUtils.alert(message, title);
    } else {
        console.warn('⚠️ ModalUtils not ready, using alert fallback');
        const cleanMessage = message.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
        return alert(`${title}:\n\n${cleanMessage}`);
    }
};

window.showSuccess = function(message, title = 'Success') {
    if (window.modalUtils && typeof window.modalUtils.success === 'function') {
        return window.modalUtils.success(message, title);
    } else {
        const cleanMessage = message.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
        return alert(`${title}: ${cleanMessage}`);
    }
};

window.showError = function(message, title = 'Error') {
    if (window.modalUtils && typeof window.modalUtils.error === 'function') {
        return window.modalUtils.error(message, title);
    } else {
        const cleanMessage = message.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
        return alert(`${title}: ${cleanMessage}`);
    }
};

window.showWarning = function(message, title = 'Warning') {
    if (window.modalUtils && typeof window.modalUtils.warning === 'function') {
        return window.modalUtils.warning(message, title);
    } else {
        const cleanMessage = message.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
        return alert(`${title}: ${cleanMessage}`);
    }
};

window.showConfirm = function(message, title = 'Confirm') {
    if (window.modalUtils && typeof window.modalUtils.confirm === 'function') {
        return window.modalUtils.confirm(message, title);
    } else {
        return confirm(message);
    }
};

window.showPrompt = function(message, defaultValue = '', title = 'Input Required') {
    if (window.modalUtils && typeof window.modalUtils.prompt === 'function') {
        return window.modalUtils.prompt(message, defaultValue, title);
    } else {
        return prompt(message, defaultValue);
    }
};

console.log('✅ Convenience functions created immediately');

// Create global modal utils instance immediately
let modalUtils = null;

function initializeModalUtils() {
    if (modalUtils) {
        console.log('ℹ️  ModalUtils already initialized');
        return; // Already initialized
    }
    
    try {
        console.log('🔧 Creating new ModalUtils instance...');
        modalUtils = new ModalUtils();
        
        // Make it globally available
        window.modalUtils = modalUtils;
        console.log('✅ modalUtils instance created and exported');
        
        // Override global alert, confirm, and prompt functions
        window.originalAlert = window.originalAlert || window.alert;
        window.originalConfirm = window.originalConfirm || window.confirm;
        window.originalPrompt = window.originalPrompt || window.prompt;
        
        window.alert = function(message) {
            if (modalUtils) {
                return modalUtils.alert(message);
            } else {
                return window.originalAlert(message);
            }
        };
        
        window.confirm = function(message) {
            if (modalUtils) {
                return modalUtils.confirm(message);
            } else {
                return window.originalConfirm(message);
            }
        };
        
        window.prompt = function(message, defaultValue = '') {
            if (modalUtils) {
                return modalUtils.prompt(message, defaultValue);
            } else {
                return window.originalPrompt(message, defaultValue);
            }
        };
        
        // Set up convenience functions
        setupConvenienceFunctions();
        
        console.log('✅ Modal utilities initialized - all alerts now use modals');
    } catch (error) {
        console.error('❌ Error initializing modal utilities:', error);
    }
}

// Setup convenience functions
function setupConvenienceFunctions() {
    window.showSuccess = function(message, title = 'Success') {
        if (modalUtils) {
            return modalUtils.success(message, title);
        } else {
            console.warn('ModalUtils not available, using alert');
            return window.originalAlert(`${title}: ${message}`);
        }
    };
    
    window.showError = function(message, title = 'Error') {
        if (modalUtils) {
            return modalUtils.error(message, title);
        } else {
            console.warn('ModalUtils not available, using alert');
            return window.originalAlert(`${title}: ${message}`);
        }
    };
    
    window.showWarning = function(message, title = 'Warning') {
        if (modalUtils) {
            return modalUtils.warning(message, title);
        } else {
            console.warn('ModalUtils not available, using alert');
            return window.originalAlert(`${title}: ${message}`);
        }
    };
    
    window.showInfo = function(message, title = 'Information') {
        if (modalUtils && typeof modalUtils.alert === 'function') {
            return modalUtils.alert(message, title);
        } else {
            console.warn('ModalUtils not available, using alert fallback');
            const cleanMessage = message.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ');
            return (window.originalAlert || alert)(`${title}:\n\n${cleanMessage}`);
        }
    };
    
    window.showConfirm = function(message, title = 'Confirm') {
        if (modalUtils) {
            return modalUtils.confirm(message, title);
        } else {
            console.warn('ModalUtils not available, using confirm');
            return window.originalConfirm(message);
        }
    };
    
    window.showPrompt = function(message, defaultValue = '', title = 'Input Required') {
        if (modalUtils) {
            return modalUtils.prompt(message, defaultValue, title);
        } else {
            console.warn('ModalUtils not available, using prompt');
            return window.originalPrompt(message, defaultValue);
        }
    };
}

// Make initialization function globally accessible
window.initializeModalUtils = initializeModalUtils;

// Force immediate initialization
console.log('🚀 Attempting immediate ModalUtils initialization...');
initializeModalUtils();

// Initialize immediately if DOM is ready, otherwise wait
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initializeModalUtils);
} else {
    // DOM is already ready, try again
    setTimeout(initializeModalUtils, 0);
}

// Also try to initialize after a short delay as fallback
setTimeout(() => {
    if (!modalUtils) {
        console.log('🔄 Fallback initialization of ModalUtils');
        initializeModalUtils();
    }
}, 100);

// Final fallback after longer delay
setTimeout(() => {
    if (!modalUtils) {
        console.log('🔄 Final fallback initialization of ModalUtils');
        initializeModalUtils();
    }
}, 1000);

// Add a debug function to check modal status
window.checkModalStatus = function() {
    console.log('Modal Status Check:');
    console.log('- ModalUtils class:', window.ModalUtils ? 'EXISTS' : 'MISSING');
    console.log('- modalUtils instance:', window.modalUtils ? 'EXISTS' : 'MISSING');
    console.log('- showInfo function:', typeof showInfo === 'function' ? 'EXISTS' : 'MISSING');
    console.log('- Modal HTML in DOM:', document.getElementById('utility-modal') ? 'EXISTS' : 'MISSING');
    return {
        ModalUtils: !!window.ModalUtils,
        modalUtils: !!window.modalUtils,
        showInfo: typeof showInfo === 'function',
        modalHTML: !!document.getElementById('utility-modal')
    };
};
