(function () {
  var currentPath = window.location.pathname.split("/").pop().toLowerCase() || "admin.html";
  var sideLinks = document.querySelectorAll("#mainNav .navbar-sidenav .nav-link");

  sideLinks.forEach(function (link) {
    var href = (link.getAttribute("href") || "").toLowerCase();
    if (!href) return;
    if (href === currentPath) {
      link.classList.add("active");
      var parentItem = link.closest(".nav-item");
      if (parentItem) parentItem.classList.add("active");
    }
  });

  var simpleTables = document.querySelectorAll(".card-body table");
  simpleTables.forEach(function (table) {
    table.classList.add("table", "table-bordered", "table-hover", "admin-table");
  });
})();
