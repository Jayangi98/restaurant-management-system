window.addEventListener("load", initialize);

var privilages;

var gr, oldgr;
var grs = [];
var pos = [];
var users = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnDelete.addEventListener("click", btnDeleteMC);
    btnClear.addEventListener("click", btnClearMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=GOODSRECEIPT", "GET");

    valid = "2px solid green";
    invalid = "2px solid red";
    initial = "2px solid #d6d6c2";
    updated = "2px solid #ff9900";
    active = "#ff9900";

    loadPOs();
    loadUsers();
    loadView();
    loadForm();
    changeTab('form');
}

function loadPOs() {
    pos = httpRequest("/purchaseorder/list", "GET");
    if (!pos) pos = [];

    // show PO id in dropdown
    fillCombo(cmbPO, "Select PO", pos, "po_id", "");
}

function loadUsers() {
    // ✅ Change this endpoint if your user list API is different
    users = httpRequest("/user/list", "GET");
    if (!users) users = [];

    // show username in dropdown
    fillCombo(cmbReceivedBy, "Select User", users, "userName", "");
}

function loadView() {
    txtSearchName.value = "";
    activerowno = "";
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {
    page = page - 1;
    grs = [];

    var data = httpRequest("/goodsreceipt/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) grs = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblGoodsReceipt', grs, fillForm, btnDeleteFromRow, viewItem);
    clearSelection(tblGoodsReceipt);

    if (activerowno !== "") selectRow(tblGoodsReceipt, activerowno, active);
}

function paginate(page) {
    activepage = page;
    activerowno = "";
    loadForm();
    loadSearchedTable();
}

function loadSearchedTable() {
    var searchtext = txtSearchName.value;
    var query = "&searchtext=";
    if (searchtext !== "") query = "&searchtext=" + searchtext;
    loadTable(activepage, cmbPageSize.value, query);
}

function btnSearchMC() {
    activepage = 1;
    loadSearchedTable();
}

/* =========================
   FORM
   ========================= */

function loadForm() {
    gr = {};
    oldgr = null;


    txtReceivedAt.value = "";

    cmbPO.value = "";
    cmbReceivedBy.value = "";

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbPO.style.border = style;
    cmbReceivedBy.style.border = style;
}

function cmbPOCH() {
    if (cmbPO.value !== "") {
        gr.po_id = JSON.parse(cmbPO.value);
        cmbPO.style.border = valid;
    } else {
        gr.po_id = null;
        cmbPO.style.border = invalid;
    }
}

function cmbReceivedByCH() {
    if (cmbReceivedBy.value !== "") {
        gr.received_by_user_id = JSON.parse(cmbReceivedBy.value);
        cmbReceivedBy.style.border = valid;
    } else {
        gr.received_by_user_id = null;
        cmbReceivedBy.style.border = invalid;
    }
}

function getErrors() {
    var errors = "";
    if (gr.po_id == null) errors += "\nPurchase Order not selected";
    if (gr.received_by_user_id == null) errors += "\nReceived By user not selected";
    return errors;
}

function disableButtons(add, upd, del) {

    if (add || !privilages.add) {
        btnAdd.setAttribute("disabled", "disabled");
        $('#btnAdd').css('cursor', 'not-allowed');
    } else {
        btnAdd.removeAttribute("disabled");
        $('#btnAdd').css('cursor', 'pointer');
    }

    if (upd || !privilages.update) {
        btnUpdate.setAttribute("disabled", "disabled");
        $('#btnUpdate').css('cursor', 'not-allowed');
    } else {
        btnUpdate.removeAttribute("disabled");
        $('#btnUpdate').css('cursor', 'pointer');
    }

    if (del || !privilages.delete) {
        btnDelete.setAttribute("disabled", "disabled");
        $('#btnDelete').css('cursor', 'not-allowed');
    } else {
        btnDelete.removeAttribute("disabled");
        $('#btnDelete').css('cursor', 'pointer');
    }
}

/* =========================
   CRUD
   ========================= */

function btnAddMC() {

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    swal({
        title: "Add Goods Receipt?",
        text: "\nPO: " + gr.po_id.po_id +
            "\nReceived By: " + gr.received_by_user_id.userName,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/goodsreceipt", "POST", gr);

        if (response === "0") {
            swal({icon: "success", title: "Saved!", button: false, timer: 1200});
            loadSearchedTable();
            loadForm();
        } else {
            swal({title: "Save Failed", text: response, icon: "error", button: true});
        }
    });
}

function btnUpdateMC() {

    if (!oldgr) {
        swal({title: "Select a record", text: "Choose a GRN from table to update.", icon: "warning"});
        return;
    }

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    swal({
        title: "Update Goods Receipt?",
        text: "\nGRN ID: " + gr.grn_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/goodsreceipt", "PUT", gr);
        if (response === "0") {
            swal({icon: "success", title: "Updated!", button: false, timer: 1200});
            loadSearchedTable();
            loadForm();
        } else {
            swal({title: "Update Failed", text: response, icon: "error", button: true});
        }
    });
}

function btnDeleteMC() {

    if (!oldgr) {
        swal({title: "Select a record", text: "Choose a GRN from table to delete.", icon: "warning"});
        return;
    }

    swal({
        title: "Delete Goods Receipt?",
        text: "\nGRN ID: " + gr.grn_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/goodsreceipt", "DELETE", gr);
        if (response === "0") {
            swal({icon: "success", title: "Deleted!", button: false, timer: 1200});
            loadSearchedTable();
            loadForm();
        } else {
            swal({title: "Delete Failed", text: response, icon: "error", button: true});
        }
    });
}

/* =========================
   Table → Form
   ========================= */

function fillForm(ob, rowno) {
    activerowno = rowno;
    clearSelection(tblGoodsReceipt);
    selectRow(tblGoodsReceipt, activerowno, active);

    gr = JSON.parse(JSON.stringify(ob));
    oldgr = JSON.parse(JSON.stringify(ob));

    txtGrnId.value = gr.grn_id || "";
    txtReceivedAt.value = gr.received_at || "";

    setPOCombo(gr.po_id.po_id);
    setUserCombo(gr.received_by_user_id.user_id);

    setStyle(valid);
    disableButtons(true, false, false);
    changeTab('form');
}

function setPOCombo(poId) {
    cmbPO.value = "";
    for (var i = 0; i < cmbPO.options.length; i++) {
        if (cmbPO.options[i].value !== "") {
            var po = JSON.parse(cmbPO.options[i].value);
            if (po.po_id == poId) {
                cmbPO.selectedIndex = i;
                cmbPO.style.border = valid;
                gr.po_id = po;
                return;
            }
        }
    }
}

function setUserCombo(userId) {
    cmbReceivedBy.value = "";
    for (var i = 0; i < cmbReceivedBy.options.length; i++) {
        if (cmbReceivedBy.options[i].value !== "") {
            var u = JSON.parse(cmbReceivedBy.options[i].value);
            if (u.user_id == userId) {
                cmbReceivedBy.selectedIndex = i;
                cmbReceivedBy.style.border = valid;
                gr.received_by_user_id = u;
                return;
            }
        }
    }
}

function viewItem(ob, rowno) {
    fillForm(ob, rowno);
}

function btnDeleteFromRow(ob) {
    fillForm(ob, activerowno);
    btnDeleteMC();
}

/* =========================
   Clear
   ========================= */

function btnClearMC() {
    swal({title: "Clear form?", icon: "warning", buttons: true, dangerMode: true})
        .then((ok) => { if (ok) loadForm(); });
}

/* =========================
   Print
   ========================= */

function btnPrintTableMC() {
    var newwindow = window.open();
    var formattab = tblGoodsReceipt.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Goods Receipts (GRN)</h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
