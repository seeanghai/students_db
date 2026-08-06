/**
 * Roles & Permissions Management Script
 * Simulates saving/loading roles and permission matrices using LocalStorage.
 */

document.addEventListener("DOMContentLoaded", () => {
    
    // --- ROLES LOGIC ---
    const rolesTableBody = document.getElementById('rolesTableBody');
    if (rolesTableBody) {
        const defaultRoles = [
            { id: 1, name: "Super Admin", desc: "Full access to all system features.", usersCount: 2, status: "Active", isSystem: true },
            { id: 2, name: "Manager", desc: "Can manage products and orders, but not system settings.", usersCount: 5, status: "Active", isSystem: false },
            { id: 3, name: "User", desc: "Standard access. Can view dashboard and profile only.", usersCount: 120, status: "Active", isSystem: true }
        ];

        let roles = JSON.parse(localStorage.getItem('roles_db'));
        if (!roles) {
            roles = defaultRoles;
            localStorage.setItem('roles_db', JSON.stringify(roles));
        }

        function renderRoles() {
            rolesTableBody.innerHTML = '';
            roles.forEach(role => {
                const statusBadge = role.status === 'Active' ? 'bg-success' : 'bg-secondary';
                
                // System roles cannot be deleted
                const deleteBtn = role.isSystem 
                    ? `<button class="btn btn-light btn-sm btn-icon text-muted" disabled title="System Role"><i class="fa-solid fa-lock"></i></button>`
                    : `<button class="btn btn-light btn-sm btn-icon text-danger" title="Delete" onclick="deleteRole(${role.id})"><i class="fa-regular fa-trash-can"></i></button>`;

                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td class="fw-bold text-dark"><i class="fa-solid fa-shield me-2 text-muted"></i>${role.name}</td>
                    <td class="text-muted small">${role.desc}</td>
                    <td class="text-center"><span class="badge bg-primary bg-opacity-10 text-primary rounded-pill px-3">${role.usersCount} Users</span></td>
                    <td class="text-center"><span class="badge ${statusBadge} bg-opacity-10 text-${statusBadge.replace('bg-', '')} border border-${statusBadge.replace('bg-', '')} border-opacity-25 rounded-pill px-2 py-1 fw-semibold">${role.status}</span></td>
                    <td class="text-end">
                        <button class="btn btn-light btn-sm btn-icon me-1 text-info" title="Edit"><i class="fa-regular fa-pen-to-square"></i></button>
                        ${deleteBtn}
                    </td>
                `;
                rolesTableBody.appendChild(tr);
            });
        }
        renderRoles();

        window.saveNewRole = function() {
            const name = document.getElementById('newRoleName').value;
            const desc = document.getElementById('newRoleDesc').value;

            if (!name || !desc) {
                Swal.fire('Error', 'Please fill in all fields.', 'error');
                return;
            }

            const newId = roles.length > 0 ? Math.max(...roles.map(r => r.id)) + 1 : 1;
            roles.push({
                id: newId,
                name: name,
                desc: desc,
                usersCount: 0,
                status: "Active",
                isSystem: false
            });

            localStorage.setItem('roles_db', JSON.stringify(roles));
            $('#addRoleModal').modal('hide');
            renderRoles();
            
            Swal.fire({
                icon: 'success',
                title: 'Role Created',
                timer: 1500,
                showConfirmButton: false
            });
        };

        window.deleteRole = function(id) {
            Swal.fire({
                title: 'Delete Role?',
                text: "This action cannot be undone.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                confirmButtonText: 'Yes, delete it!'
            }).then((result) => {
                if (result.isConfirmed) {
                    roles = roles.filter(r => r.id !== id);
                    localStorage.setItem('roles_db', JSON.stringify(roles));
                    renderRoles();
                    Swal.fire('Deleted!', 'The role has been removed.', 'success');
                }
            });
        };
    }

    // --- PERMISSIONS MATRIX LOGIC ---
    const permTableBody = document.getElementById('permissionsTableBody');
    const roleSelectDropdown = document.getElementById('roleSelectDropdown');

    if (permTableBody) {
        
        const modules = ['Users', 'Products', 'Orders', 'Reports', 'Settings'];
        const actions = ['view', 'create', 'edit', 'delete', 'export'];

        // Default mapping simulation
        const defaultMatrix = {
            'Manager': {
                'Users': ['view'],
                'Products': ['view', 'create', 'edit'],
                'Orders': ['view', 'create', 'edit', 'export'],
                'Reports': ['view', 'export'],
                'Settings': []
            },
            'User': {
                'Users': [],
                'Products': ['view'],
                'Orders': ['view'],
                'Reports': [],
                'Settings': []
            }
        };

        let savedMatrix = JSON.parse(localStorage.getItem('permissions_matrix'));
        if (!savedMatrix) {
            savedMatrix = defaultMatrix;
            localStorage.setItem('permissions_matrix', JSON.stringify(savedMatrix));
        }

        function renderMatrix(roleKey) {
            permTableBody.innerHTML = '';
            const rolePerms = savedMatrix[roleKey] || {};

            modules.forEach(mod => {
                const tr = document.createElement('tr');
                let rowHtml = `<td class="ps-4 fw-bold text-dark"><i class="fa-solid fa-folder me-2 text-muted"></i>${mod}</td>`;
                
                actions.forEach(action => {
                    const hasPerm = (rolePerms[mod] || []).includes(action);
                    const checked = hasPerm ? 'checked' : '';
                    
                    // Specific logic: Settings cannot have export, etc. (just visual cleanup)
                    if (mod === 'Settings' && action === 'export') {
                        rowHtml += `<td class="text-center"><span class="text-muted small">-</span></td>`;
                    } else {
                        rowHtml += `
                        <td class="text-center">
                            <div class="form-check form-switch d-flex justify-content-center m-0">
                                <input class="form-check-input perm-toggle" type="checkbox" data-module="${mod}" data-action="${action}" ${checked} style="cursor:pointer;">
                            </div>
                        </td>`;
                    }
                });

                tr.innerHTML = rowHtml;
                permTableBody.appendChild(tr);
            });
        }

        // Initial Render
        if(roleSelectDropdown) {
            renderMatrix(roleSelectDropdown.value);
            roleSelectDropdown.addEventListener('change', (e) => {
                renderMatrix(e.target.value);
            });
        }

        window.savePermissions = function() {
            const roleKey = roleSelectDropdown.value;
            const newRolePerms = {};
            
            modules.forEach(mod => {
                newRolePerms[mod] = [];
            });

            document.querySelectorAll('.perm-toggle').forEach(checkbox => {
                if (checkbox.checked) {
                    const mod = checkbox.getAttribute('data-module');
                    const act = checkbox.getAttribute('data-action');
                    newRolePerms[mod].push(act);
                }
            });

            savedMatrix[roleKey] = newRolePerms;
            localStorage.setItem('permissions_matrix', JSON.stringify(savedMatrix));
            
            Swal.fire({
                icon: 'success',
                title: 'Permissions Saved',
                text: `The permission matrix for ${roleKey} has been updated.`,
                timer: 2000,
                showConfirmButton: false
            });
        };
    }
});
