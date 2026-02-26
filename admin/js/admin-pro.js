(function ($) {
  "use strict";

  function normalizeText(value) {
    return String(value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
  }

  function ensureToastHost() {
    var host = document.getElementById("adminToastHost");
    if (!host) {
      host = document.createElement("div");
      host.id = "adminToastHost";
      document.body.appendChild(host);
    }
    return host;
  }

  function showToast(message, type) {
    var host = ensureToastHost();
    var item = document.createElement("div");
    item.className = "admin-toast " + (type || "info");
    item.textContent = message;
    host.appendChild(item);
    setTimeout(function () {
      item.remove();
    }, 2600);
  }

  function badgeMarkup(statusValue) {
    var map = {
      pending: { cls: "info", text: "Cho xac nhan" },
      processing: { cls: "warning", text: "Dang xu ly" },
      shipping: { cls: "warning", text: "Dang giao" },
      done: { cls: "success", text: "Hoan tat" },
      active: { cls: "success", text: "Hoat dong" },
      inactive: { cls: "danger", text: "Tam khoa" }
    };

    var info = map[statusValue] || map.pending;
    return '<span class="status-badge ' + info.cls + '">' + info.text + '</span>';
  }

  function ensureActionModal() {
    var modal = document.getElementById("adminActionModal");
    if (modal) return modal;

    var html = [
      '<div class="modal fade admin-action-modal" id="adminActionModal" tabindex="-1" role="dialog" aria-hidden="true">',
      '  <div class="modal-dialog" role="document">',
      '    <div class="modal-content">',
      '      <div class="modal-header">',
      '        <h5 class="modal-title" id="adminActionModalTitle">Xu ly du lieu</h5>',
      '        <button type="button" class="close" data-dismiss="modal" aria-label="Close"><span aria-hidden="true">&times;</span></button>',
      '      </div>',
      '      <form id="adminActionForm">',
      '        <div class="modal-body">',
      '          <div class="form-group">',
      '            <label for="adminFieldCode">Ma / ID</label>',
      '            <input type="text" class="form-control" id="adminFieldCode" required>',
      '          </div>',
      '          <div class="form-group">',
      '            <label for="adminFieldName">Ten / Noi dung</label>',
      '            <input type="text" class="form-control" id="adminFieldName" required>',
      '          </div>',
      '          <div class="form-group">',
      '            <label for="adminFieldStatus">Trang thai</label>',
      '            <select class="form-control" id="adminFieldStatus">',
      '              <option value="pending">Cho xac nhan</option>',
      '              <option value="processing">Dang xu ly</option>',
      '              <option value="shipping">Dang giao</option>',
      '              <option value="done">Hoan tat</option>',
      '              <option value="active">Hoat dong</option>',
      '              <option value="inactive">Tam khoa</option>',
      '            </select>',
      '          </div>',
      '          <div class="form-group mb-0">',
      '            <label for="adminFieldNote">Ghi chu</label>',
      '            <textarea class="form-control" id="adminFieldNote" rows="3" placeholder="Nhap ghi chu xu ly..."></textarea>',
      '          </div>',
      '        </div>',
      '        <div class="modal-footer">',
      '          <button type="button" class="btn btn-secondary" data-dismiss="modal">Dong</button>',
      '          <button type="submit" class="btn btn-primary">Luu</button>',
      '        </div>',
      '      </form>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join("");

    document.body.insertAdjacentHTML("beforeend", html);
    return document.getElementById("adminActionModal");
  }

  function getMainTableApi() {
    if (!$.fn.dataTable || !$.fn.dataTable.isDataTable("#dataTable")) return null;
    return $("#dataTable").DataTable();
  }

  function guessColumnIndex($table, keywordList) {
    var headers = $table.find("thead th");
    var found = -1;
    headers.each(function (index) {
      var txt = normalizeText($(this).text());
      keywordList.forEach(function (key) {
        if (found === -1 && txt.indexOf(key) >= 0) found = index;
      });
    });
    return found;
  }

  function inferStatusValue(text) {
    var t = normalizeText(text);
    if (t.indexOf("hoan tat") >= 0 || t.indexOf("dang ban") >= 0 || t.indexOf("hien thi") >= 0 || t.indexOf("hoat dong") >= 0) return "active";
    if (t.indexOf("dang xu ly") >= 0) return "processing";
    if (t.indexOf("dang giao") >= 0) return "shipping";
    if (t.indexOf("tam") >= 0 || t.indexOf("khoa") >= 0) return "inactive";
    if (t.indexOf("cho") >= 0) return "pending";
    return "pending";
  }

  $(function () {
    var yearNode = document.getElementById("currentYear");
    if (yearNode) yearNode.textContent = String(new Date().getFullYear());

    var tableApi = getMainTableApi();
    var statusFilter = "all";
    var actionState = {
      mode: "create",
      row: null,
      statusCol: -1,
      nameCol: -1,
      codeCol: 0
    };

    if ($.fn.dataTable && tableApi) {
      $.fn.dataTable.ext.search.push(function (settings, data) {
        if (settings.nTable.id !== "dataTable") return true;
        if (statusFilter === "all") return true;

        var statusText = normalizeText(data[4] || "");
        if (statusFilter === "pending") return statusText.indexOf("cho") >= 0;
        if (statusFilter === "processing") return statusText.indexOf("xu ly") >= 0;
        if (statusFilter === "shipping") return statusText.indexOf("giao") >= 0;
        if (statusFilter === "done") return statusText.indexOf("hoan tat") >= 0;
        return true;
      });
    }

    $("#adminGlobalSearch").on("keyup", function () {
      var keyword = $(this).val();
      if (tableApi) {
        tableApi.search(keyword).draw();
        return;
      }

      $("#dataTable tbody tr").each(function () {
        var text = $(this).text().toLowerCase();
        $(this).toggle(text.indexOf(String(keyword).toLowerCase()) >= 0);
      });
    });

    function openActionModal(mode, triggerButton) {
      var modalNode = ensureActionModal();
      var $modal = $(modalNode);
      var $table = $("#dataTable");
      var $row = $(triggerButton).closest("tr");

      actionState.mode = mode;
      actionState.row = $row.length ? $row : null;
      actionState.codeCol = 0;
      actionState.nameCol = guessColumnIndex($table, ["khach", "ten", "tai khoan", "noi dung"]);
      if (actionState.nameCol < 0) actionState.nameCol = 1;
      actionState.statusCol = guessColumnIndex($table, ["trang thai"]);

      var title = mode === "create" ? "Tao ban ghi moi" : "Cap nhat ban ghi";
      var defaultCode = "";
      var defaultName = "";
      var defaultStatus = "pending";
      var defaultNote = "";

      if (actionState.row) {
        var cells = actionState.row.children("td");
        defaultCode = $.trim($(cells[actionState.codeCol]).text());
        defaultName = $.trim($(cells[actionState.nameCol]).text());

        if (actionState.statusCol >= 0) {
          var statusText = $.trim($(cells[actionState.statusCol]).text());
          defaultStatus = inferStatusValue(statusText);
        }

        var buttonLabel = normalizeText($(triggerButton).text());
        if (buttonLabel.indexOf("chi tiet") >= 0) title = "Xu ly / cap nhat don";
      }

      $modal.find("#adminActionModalTitle").text(title);
      $modal.find("#adminFieldCode").val(defaultCode);
      $modal.find("#adminFieldName").val(defaultName);
      $modal.find("#adminFieldStatus").val(defaultStatus);
      $modal.find("#adminFieldNote").val(defaultNote);
      $modal.modal("show");
    }

    $(document).on("click", ".btn-create", function (event) {
      event.preventDefault();
      openActionModal("create", this);
    });

    $(document).on("click", ".btn-edit", function (event) {
      event.preventDefault();
      openActionModal("edit", this);
    });

    $(document).on("submit", "#adminActionForm", function (event) {
      event.preventDefault();

      var code = $.trim($("#adminFieldCode").val());
      var name = $.trim($("#adminFieldName").val());
      var status = $("#adminFieldStatus").val();

      if (!code || !name) {
        showToast("Vui long nhap day du ma va ten.", "warning");
        return;
      }

      if (actionState.row && actionState.row.length) {
        var cells = actionState.row.children("td");
        if (cells[actionState.codeCol]) $(cells[actionState.codeCol]).text(code);
        if (cells[actionState.nameCol]) $(cells[actionState.nameCol]).text(name);
        if (actionState.statusCol >= 0 && cells[actionState.statusCol]) {
          $(cells[actionState.statusCol]).html(badgeMarkup(status));
        }

        if (tableApi) {
          tableApi.row(actionState.row).invalidate().draw(false);
        }
        showToast("Da cap nhat ban ghi thanh cong.", "success");
      } else {
        showToast("Da tao ban ghi moi (demo).", "success");
      }

      $("#adminActionModal").modal("hide");
    });

    $(document).on("click", ".btn-delete", function (event) {
      event.preventDefault();
      var row = $(this).closest("tr");
      var name = $(this).data("name") || "muc nay";
      if (!window.confirm("Ban chac chan muon xoa " + name + "?")) return;

      row.addClass("row-removed");
      if (tableApi) {
        setTimeout(function () {
          tableApi.row(row).remove().draw(false);
          showToast("Da xoa " + name + ".", "danger");
        }, 180);
      } else {
        setTimeout(function () {
          row.remove();
          showToast("Da xoa " + name + ".", "danger");
        }, 180);
      }
    });

    $(".status-chip").on("click", function () {
      var chip = $(this);
      var status = chip.data("status");
      $(".status-chip").removeClass("active");
      chip.addClass("active");
      statusFilter = String(status || "all").toLowerCase();

      if (tableApi) {
        tableApi.draw();
        return;
      }

      var rows = $("#dataTable tbody tr");
      if (!rows.length) return;

      if (!status || status === "all") {
        rows.show();
        return;
      }

      rows.each(function () {
        var value = ($(this).data("status") || "").toLowerCase();
        $(this).toggle(value === String(status).toLowerCase());
      });
    });
  });

  window.AdminPro = {
    toast: showToast
  };
})(jQuery);
