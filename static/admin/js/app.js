/**
 * Admin Panel Core JavaScript
 * Handles sidebar toggling, dark mode, and global initializations
 */

document.addEventListener('DOMContentLoaded', function() {
    // 1. Sidebar Toggle Logic
    const sidebar = document.getElementById('sidebar');
    const sidebarToggleBtn = document.getElementById('sidebarToggle');
    const sidebarOverlay = document.getElementById('sidebarOverlay');

    function toggleSidebar() {
        sidebar.classList.toggle('show');
        sidebarOverlay.classList.toggle('show');
    }

    if (sidebarToggleBtn) {
        sidebarToggleBtn.addEventListener('click', toggleSidebar);
    }

    if (sidebarOverlay) {
        sidebarOverlay.addEventListener('click', toggleSidebar);
    }

    // 2. Dark Mode Toggle
    const darkModeBtn = document.getElementById('darkModeToggle');
    const body = document.body;
    
    // Check local storage for preference
    const isDarkMode = localStorage.getItem('adminDarkMode') === 'true';
    if (isDarkMode) {
        body.classList.add('dark-mode');
        if (darkModeBtn) darkModeBtn.innerHTML = '<i class="fa-solid fa-sun text-warning"></i>';
    }

    if (darkModeBtn) {
        darkModeBtn.addEventListener('click', function() {
            body.classList.toggle('dark-mode');
            const isDarkNow = body.classList.contains('dark-mode');
            localStorage.setItem('adminDarkMode', isDarkNow);
            
            if (isDarkNow) {
                this.innerHTML = '<i class="fa-solid fa-sun text-warning"></i>';
            } else {
                this.innerHTML = '<i class="fa-solid fa-moon text-muted"></i>';
            }
            
            // If Chart.js exists, trigger resize/update if needed for color changes
            if (window.updateChartColors) {
                window.updateChartColors(isDarkNow);
            }
        });
    }

    // 3. Initialize Bootstrap Tooltips & Popovers
    const tooltipTriggerList = document.querySelectorAll('[data-bs-toggle="tooltip"]');
    const tooltipList = [...tooltipTriggerList].map(tooltipTriggerEl => new bootstrap.Tooltip(tooltipTriggerEl));

    // 4. Global function to show a Toast notification
    window.showToast = function(title, message, type = 'success') {
        const toastContainer = document.querySelector('.toast-container');
        if (!toastContainer) return;
        
        let icon = 'fa-check-circle text-success';
        if (type === 'danger' || type === 'error') icon = 'fa-circle-xmark text-danger';
        if (type === 'warning') icon = 'fa-triangle-exclamation text-warning';
        if (type === 'info') icon = 'fa-circle-info text-info';

        const toastId = 'toast-' + Date.now();
        const toastHTML = `
            <div id="${toastId}" class="toast align-items-center bg-white border-0 shadow-lg" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="toast-header border-0">
                    <i class="fa-solid ${icon} me-2 fs-5"></i>
                    <strong class="me-auto text-dark">${title}</strong>
                    <small class="text-muted">Just now</small>
                    <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
                <div class="toast-body pt-0 text-muted">
                    ${message}
                </div>
            </div>
        `;
        
        toastContainer.insertAdjacentHTML('beforeend', toastHTML);
        const toastElement = document.getElementById(toastId);
        const toast = new bootstrap.Toast(toastElement, { delay: 4000 });
        toast.show();
        
        // Remove from DOM after hidden
        toastElement.addEventListener('hidden.bs.toast', () => {
            toastElement.remove();
        });
    };
});
