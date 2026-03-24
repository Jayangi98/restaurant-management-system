window.addEventListener("load", initialize);

var privilages;

var item, olditem;
var items = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnDelete.addEventListener("click", btnDeleteMC);
    btnClear.addEventListener("click", btnClearMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    // privileges
    privilages = httpRequest("../privilage?module=INVENTORYITEM", "GET");

    valid = "2px solid green";
    invalid = "2px solid red";
    initial = "2px solid #d6d6c2";
    updated = "2px solid #ff9900";
    active = "#ff9900";

    loadView();
    loadForm();
    changeTab('form');
}

function loadView() {
    txtSearchName.value = "";
    activerowno = "";
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {
    page = page - 1;
    items = [];

    var data = httpRequest("/inventoryitem/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) items = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblInventoryItem', items, fillForm, btnDeleteFromRow, viewItem);
    clearSelection(tblInventoryItem);

    if (activerowno !== "") selectRow(tblInventoryItem, activerowno, active);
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

    item = {};
    olditem = null;


    txtItemName.value = "";
    txtUnit.value = "";
    txtReorderLevel.value = "";
    txtCurrentQty.value = "";

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    txtItemName.style.border = style;
    txtUnit.style.border = style;
    txtReorderLevel.style.border = style;
    txtCurrentQty.style.border = style;
}

function getErrors() {

    var errors = "";

    if (txtItemName.value.trim() === "") {
        errors += "\nItem Name is empty";
        txtItemName.style.border = invalid;
    } else {
        txtItemName.style.border = valid;
        item.item_name = txtItemName.value.trim();
    }

    if (txtUnit.value.trim() === "") {
        errors += "\nUnit is empty";
        txtUnit.style.border = invalid;
    } else {
        txtUnit.style.border = valid;
        item.unit = txtUnit.value.trim();
    }

    if (txtReorderLevel.value === "" || Number(txtReorderLevel.value) < 0) {
        errors += "\nReorder Level is invalid";
        txtReorderLevel.style.border = invalid;
    } else {
        txtReorderLevel.style.border = valid;
        item.reorder_level = Number(txtReorderLevel.value);
    }

    if (txtCurrentQty.value === "" || Number(txtCurrentQty.value) < 0) {
        errors += "\nCurrent Qty is invalid";
        txtCurrentQty.style.border = invalid;
    } else {
        txtCurrentQty.style.border = valid;
        item.current_qty = Number(txtCurrentQty.value);
    }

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
        title: "Add Inventory Item?",
        text: "\nName: " + item.item_name +
            "\nUnit: " + item.unit +
            "\nReorder: " + item.reorder_level +
            "\nQty: " + item.current_qty,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/inventoryitem", "POST", item);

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

    if (!olditem) {
        swal({title: "Select a record", text: "Choose an item from table to update.", icon: "warning"});
        return;
    }

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    item.inventory_item_id = olditem.inventory_item_id;

    swal({
        title: "Update Inventory Item?",
        text: "\nItem ID: " + item.inventory_item_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/inventoryitem", "PUT", item);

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

    if (!olditem) {
        swal({title: "Select a record", text: "Choose an item from table to delete.", icon: "warning"});
        return;
    }

    swal({
        title: "Delete Inventory Item?",
        text: "\nItem ID: " + olditem.inventory_item_id +
            "\nName: " + olditem.item_name,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var delobj = { inventory_item_id: olditem.inventory_item_id };
        var response = httpRequest("/inventoryitem", "DELETE", delobj);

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
   TABLE -> FORM
   ========================= */

function fillForm(ob, rowno) {

    activerowno = rowno;
    clearSelection(tblInventoryItem);
    selectRow(tblInventoryItem, activerowno, active);

    item = JSON.parse(JSON.stringify(ob));
    olditem = JSON.parse(JSON.stringify(ob));

    txtItemId.value = item.inventory_item_id || "";
    txtItemName.value = item.item_name || "";
    txtUnit.value = item.unit || "";
    txtReorderLevel.value = item.reorder_level || "";
    txtCurrentQty.value = item.current_qty || "";

    setStyle(valid);
    disableButtons(true, false, false);
    changeTab('form');
}

function viewItem(ob, rowno) {
    fillForm(ob, rowno);
}

function btnDeleteFromRow(ob) {
    fillForm(ob, activerowno);
    btnDeleteMC();
}

/* =========================
   CLEAR + PRINT
   ========================= */

function btnClearMC() {
    swal({title: "Clear form?", icon: "warning", buttons: true, dangerMode: true})
        .then((ok) => { if (ok) loadForm(); });
}

function btnPrintTableMC() {
    var newwindow = window.open();
    var formattab = tblInventoryItem.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Inventory Items</h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
