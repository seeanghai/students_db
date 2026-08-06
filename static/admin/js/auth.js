/**
 * Authentication & Role Simulation
 * Uses LocalStorage to simulate a session and RBAC (Role-Based Access Control).
 */

// If a user successfully logs in, this is called (e.g. from login.html)
function simulateLogin(username, password) {
    if (username === 'admin' && password === 'admin') {
        localStorage.setItem('userRole', 'super_admin');
        localStorage.setItem('userName', 'Super Admin User');
        return true;
    } else if (username === 'user' && password === 'user') {
        localStorage.setItem('userRole', 'user');
        localStorage.setItem('userName', 'Standard User');
        return true;
    }
    return false;
}

function logout() {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userName');
    window.location.href = '/admin/login'; // Redirect to login
}

document.addEventListener("DOMContentLoaded", () => {
    // 1. Get Current Role
    const role = localStorage.getItem('userRole') || 'super_admin'; // Default to super admin for demo purposes if not set
    const userName = localStorage.getItem('userName') || 'Admin User';

    // 2. Update Navbar UI
    const navName = document.getElementById('navbarUserName');
    const navRole = document.getElementById('navbarUserRole');
    if (navName) navName.textContent = userName;
    if (navRole) navRole.textContent = role === 'super_admin' ? 'Super Admin' : 'Standard User';

    // 3. Enforce Sidebar Restrictions
    // We added the class "auth-restricted" to items that only super_admins can see
    const restrictedItems = document.querySelectorAll('.auth-restricted');
    
    restrictedItems.forEach(item => {
        const requiredRole = item.getAttribute('data-role');
        
        // If the user's role does not match the required role (and they aren't super admin)
        if (requiredRole === 'super_admin' && role !== 'super_admin') {
            item.style.display = 'none';
        }
    });

    // 4. Protect Current Page Access (Simple frontend check)
    // If the body has a specific data-require-role attribute
    const pageRequiredRole = document.body.getAttribute('data-require-role');
    if (pageRequiredRole && pageRequiredRole === 'super_admin' && role !== 'super_admin') {
        Swal.fire({
            icon: 'error',
            title: 'Access Denied',
            text: 'You do not have permission to view this page.',
            confirmButtonColor: '#4361ee'
        }).then(() => {
            window.location.href = '/admin/dashboard';
        });
    }
});
