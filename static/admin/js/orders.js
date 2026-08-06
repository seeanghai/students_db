/**
 * Orders Management JS
 */

document.addEventListener('DOMContentLoaded', function() {
    // 1. Initialize DataTable
    const table = $('#ordersTable').DataTable({
        pageLength: 10,
        lengthMenu: [10, 25, 50, 100],
        order: [[1, 'desc']], // Order by Order ID descending
        columnDefs: [
            { orderable: false, targets: [0, 7] } // Disable sorting on checkbox and actions
        ],
        language: {
            search: "",
            searchPlaceholder: "Search orders...",
        },
        dom: '<"row"<"col-md-6"l><"col-md-6"f>>rt<"row"<"col-md-6"i><"col-md-6"p>>'
    });

    // 2. Global Filter Function (Called from HTML onclick)
    window.filterOrders = function(status) {
        if (status === 'All') {
            table.column(6).search('').draw();
        } else {
            table.column(6).search(status).draw();
        }
        
        // Visual feedback for selected card
        document.querySelectorAll('.card.cursor-pointer').forEach(card => {
            card.classList.remove('border-bottom', 'border-primary', 'border-3');
        });
        
        // Need to find the clicked card to highlight it (simplified logic)
        const cards = document.querySelectorAll('.card.cursor-pointer');
        cards.forEach(card => {
            if (card.innerText.includes(status)) {
                card.classList.add('border-bottom', 'border-primary', 'border-3');
            }
        });
    };

    // 3. Handle Select All Checkbox
    const selectAll = document.getElementById('selectAllOrders');
    const rowCheckboxes = document.querySelectorAll('.row-checkbox');

    if (selectAll) {
        selectAll.addEventListener('change', function() {
            rowCheckboxes.forEach(cb => cb.checked = selectAll.checked);
        });
    }

    rowCheckboxes.forEach(cb => {
        cb.addEventListener('change', function() {
            const allChecked = Array.from(rowCheckboxes).every(c => c.checked);
            const someChecked = Array.from(rowCheckboxes).some(c => c.checked);
            selectAll.checked = allChecked;
            selectAll.indeterminate = someChecked && !allChecked;
        });
    });

    // 4. Handle View Order Modal
    const orderModalEl = document.getElementById('orderModal');
    let orderModal;
    if (orderModalEl) {
        orderModal = new bootstrap.Modal(orderModalEl);
    }

    document.querySelectorAll('.view-order').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.preventDefault();
            const orderId = this.getAttribute('data-id') || this.closest('tr').querySelector('.view-order').getAttribute('data-id');
            
            // In a real app, fetch order details via AJAX here
            document.getElementById('orderModalTitle').textContent = 'Order Details ' + orderId;
            
            if (orderModal) orderModal.show();
        });
    });

    // 5. Handle Update Order Status
    const btnUpdateStatus = document.getElementById('btnUpdateStatus');
    if (btnUpdateStatus) {
        btnUpdateStatus.addEventListener('click', function() {
            const newStatus = document.getElementById('orderStatusSelect').value;
            
            // Show loading state
            const originalText = this.innerHTML;
            this.innerHTML = '<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>Updating...';
            this.disabled = true;

            // Simulate AJAX request
            setTimeout(() => {
                this.innerHTML = originalText;
                this.disabled = false;
                
                orderModal.hide();
                window.showToast('Status Updated', `Order status was successfully changed to ${newStatus}.`, 'success');
                
                // In a real app, you would reload the DataTable or update the specific row here.
            }, 800);
        });
    }
});
