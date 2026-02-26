// Initialize DataTable with a cleaner admin config
$(document).ready(function () {
  if (!$.fn.dataTable || !$("#dataTable").length) return;
  if ($.fn.dataTable.isDataTable("#dataTable")) return;

  $("#dataTable").DataTable({
    pageLength: 8,
    lengthMenu: [8, 15, 30, 50],
    order: [],
    autoWidth: false,
    language: {
      lengthMenu: "Hiển thị _MENU_ dòng",
      search: "Lọc nhanh:",
      info: "Hiển thị _START_ đến _END_ trên _TOTAL_ dòng",
      infoEmpty: "Không có dữ liệu",
      zeroRecords: "Không tìm thấy kết quả phù hợp",
      paginate: {
        first: "Đầu",
        previous: "Trước",
        next: "Sau",
        last: "Cuối"
      }
    }
  });
});
