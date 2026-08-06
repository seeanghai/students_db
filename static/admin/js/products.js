/**
 * Products Management JS
 */

document.addEventListener('DOMContentLoaded', function() {
    // 1. Initialize DataTable
    const table = $('#productsTable').DataTable({
        pageLength: 10,
        lengthMenu: [10, 25, 50, 100],
        order: [[1, 'asc']], // Order by product name initially
        columnDefs: [
            { orderable: false, targets: [0, 7] } // Disable sorting on checkbox and actions
        ],
        language: {
            search: "",
            searchPlaceholder: "Search products...",
        },
        dom: '<"row"<"col-md-6"l><"col-md-6"f>>rt<"row"<"col-md-6"i><"col-md-6"p>>'
    });

    // 2. Handle Select All Checkbox
    const selectAll = document.getElementById('selectAll');
    const rowCheckboxes = document.querySelectorAll('.row-checkbox');
    const btnBulkDelete = document.getElementById('btnBulkDelete');

    function updateBulkActionBtn() {
        const checkedCount = document.querySelectorAll('.row-checkbox:checked').length;
        btnBulkDelete.disabled = checkedCount === 0;
    }

    if (selectAll) {
        selectAll.addEventListener('change', function() {
            rowCheckboxes.forEach(cb => cb.checked = selectAll.checked);
            updateBulkActionBtn();
        });
    }

    rowCheckboxes.forEach(cb => {
        cb.addEventListener('change', function() {
            const allChecked = Array.from(rowCheckboxes).every(c => c.checked);
            const someChecked = Array.from(rowCheckboxes).some(c => c.checked);
            selectAll.checked = allChecked;
            selectAll.indeterminate = someChecked && !allChecked;
            updateBulkActionBtn();
        });
    });

    // 3. Handle Delete Product via SweetAlert2
    document.querySelectorAll('.delete-product').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.getAttribute('data-id');
            const tr = this.closest('tr');
            
            Swal.fire({
                title: 'Are you sure?',
                text: "You won't be able to revert this! This product will be moved to trash.",
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#ef4444',
                cancelButtonColor: '#64748b',
                confirmButtonText: 'Yes, delete it!'
            }).then((result) => {
                if (result.isConfirmed) {
                    // Simulate AJAX delete request
                    table.row(tr).remove().draw();
                    
                    Swal.fire(
                        'Deleted!',
                        'Product has been deleted successfully.',
                        'success'
                    );
                    
                    // Or use the custom Toast
                    // window.showToast('Success', 'Product deleted successfully', 'success');
                }
            });
        });
    });

    // 4. Handle Add/Edit Product Form Submit
    const btnSaveProduct = document.getElementById('btnSaveProduct');
    const productModalEl = document.getElementById('productModal');
    
    if (productModalEl && btnSaveProduct) {
        const productModal = new bootstrap.Modal(productModalEl);
        
        btnSaveProduct.addEventListener('click', function() {
            // Validate form (simplified)
            const form = document.getElementById('productForm');
            if (!form.checkValidity()) {
                form.reportValidity();
                return;
            }
            
            // Show loading state
            const originalText = this.innerHTML;
            this.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Saving...';
            this.disabled = true;

            // Simulate AJAX request
            setTimeout(() => {
                this.innerHTML = originalText;
                this.disabled = false;
                
                productModal.hide();
                form.reset();
                
                window.showToast('Success', 'Product saved successfully!', 'success');
            }, 1000);
        });

        // Reset modal on hide
        productModalEl.addEventListener('hidden.bs.modal', function () {
            document.getElementById('productForm').reset();
            document.getElementById('modalTitle').textContent = 'Add New Product';
        });
    }

    // 5. Handle Edit Button Click
    document.querySelectorAll('.edit-product').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const productId = this.getAttribute('data-id');
            
            // In a real app, you would fetch product data via AJAX here
            // and populate the form fields
            
            document.getElementById('modalTitle').textContent = 'Edit Product #' + productId;
            const productModal = new bootstrap.Modal(document.getElementById('productModal'));
            productModal.show();
        });
    });
});
