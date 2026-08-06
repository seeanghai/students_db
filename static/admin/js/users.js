document.addEventListener("DOMContentLoaded", () => {

    if ($.fn.DataTable) {
        $('#usersTable').DataTable({
            "paging": true,
            "lengthChange": true,
            "searching": false,
            "ordering": true,
            "info": true,
            "autoWidth": false,
            "responsive": true,
            "pageLength": 10,
            "dom": '<"row"<"col-sm-12"tr>><"row pt-3"<"col-sm-12 col-md-5"i><"col-sm-12 col-md-7"p>>'
        });
    }

    const searchInput = document.getElementById('searchUser');

    function filterData() {
        const query = searchInput ? searchInput.value.toLowerCase() : '';
        if ($.fn.DataTable.isDataTable('#usersTable')) {
            $('#usersTable').DataTable().search(query).draw();
        }
    }

    if (searchInput) {
        searchInput.addEventListener('input', filterData);
    }

});
