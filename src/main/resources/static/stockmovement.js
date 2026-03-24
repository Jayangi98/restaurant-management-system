window.addEventListener("load", initialize);

var privilages;

var sm, oldsm;
var sms = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnDelete.addEventListener("click", btnDeleteMC);
    btnClear.addEventListener("click", btnClearMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=STOCKMOVEMENT", "GET");

    valid = "2px solid green";
    invalid = "2px solid red";
    initial = "2px solid #d6d6c2";
    updated = "2px solid #ff9900";
    active = "#ff9900";

    loadInventoryItems();

    loadView();
    loadForm();
    changeTab('form');
}

function loadInventoryItems() {
    var items = httpRequest("/inventoryitem/listBasic", "GET");
    cmbInventoryItem.innerHTML = "<option value=''>-- Select Item --</option>";

    if (items) {
        items.forEach(i => {
            var opt = document.createElement("option");
            opt.value = i.inventory_item_id;
            opt.text = i.item_name + " (ID: " + i.inventory_item_id + ")";
            cmbInventoryItem.appendChild(opt);
        });
    }
}

function loadView() {
    txtSearchName.value = "";
    activerowno = "";
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {
    page = page - 1;
    sms = [];

    var data = httpRequest("/stockmovement/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) sms = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblStockMovement', sms, fillForm, btnDeleteFromRow, viewSM);
    clearSelection(tblStockMovement);

    if (activerowno !== "") selectRow(tblStockMovement, activerowno, active);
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

    sm = {};
    oldsm = null;


    cmbInventoryItem.value = "";
    cmbMovementType.value = "";
    txtQty.value = "";
    cmbRefType.value = "";
    txtRefId.value = "";
    txtCreatedAt.value=getCurrentDateTimeISO();
    txtCreatedAt.value = sm.created_at.replace("T", " ");
    txtCreatedAt.disabled = true;

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbInventoryItem.style.border = style;
    cmbMovementType.style.border = style;
    txtQty.style.border = style;
    cmbRefType.style.border = style;
    txtRefId.style.border = style;
}

function getErrors() {

    var errors = "";

    if (cmbInventoryItem.value === "") {
        errors += "\nInventory Item is not selected";
        cmbInventoryItem.style.border = invalid;
    } else {
        cmbInventoryItem.style.border = valid;
        sm.inventory_item_id = Number(cmbInventoryItem.value);
    }

    if (cmbMovementType.value === "") {
        errors += "\nMovement Type is not selected";
        cmbMovementType.style.border = invalid;
    } else {
        cmbMovementType.style.border = valid;
        sm.movement_type = cmbMovementType.value;
    }

    if (txtQty.value === "" || Number(txtQty.value) <= 0) {
        errors += "\nQty is invalid";
        txtQty.style.border = invalid;
    } else {
        txtQty.style.border = valid;
        sm.qty = Number(txtQty.value);
    }

    if (cmbRefType.value === "") {
        errors += "\nReference Type is not selected";
        cmbRefType.style.border = invalid;
    } else {
        cmbRefType.style.border = valid;
        sm.ref_type = cmbRefType.value;
    }

    if (txtRefId.value === "" || Number(txtRefId.value) <= 0) {
        errors += "\nReference ID is invalid";
        txtRefId.style.border = invalid;
    } else {
        txtRefId.style.border = valid;
        sm.ref_id = Number(txtRefId.value);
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
        title: "Add Stock Movement?",
        text: "\nItem ID: " + sm.inventory_item_id +
            "\nType: " + sm.movement_type +
            "\nQty: " + sm.qty +
            "\nRef: " + sm.ref_type + " / " + sm.ref_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/stockmovement", "POST", sm);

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

    if (!oldsm) {
        swal({title: "Select a record", text: "Choose a movement from table to update.", icon: "warning"});
        return;
    }

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    sm.movement_id = oldsm.movement_id;

    // keep created_at (backend can keep if null, but safer)
    sm.created_at = oldsm.created_at;

    swal({
        title: "Update Stock Movement?",
        text: "\nMovement ID: " + sm.movement_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/stockmovement", "PUT", sm);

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

    if (!oldsm) {
        swal({title: "Select a record", text: "Choose a movement from table to delete.", icon: "warning"});
        return;
    }

    swal({
        title: "Delete Stock Movement?",
        text: "\nMovement ID: " + oldsm.movement_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var delobj = { movement_id: oldsm.movement_id };
        var response = httpRequest("/stockmovement", "DELETE", delobj);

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
    clearSelection(tblStockMovement);
    selectRow(tblStockMovement, activerowno, active);

    sm = JSON.parse(JSON.stringify(ob));
    oldsm = JSON.parse(JSON.stringify(ob));

    txtMovementId.value = sm.movement_id || "";
    cmbInventoryItem.value = sm.inventory_item_id || "";
    cmbMovementType.value = sm.movement_type || "";
    txtQty.value = sm.qty || "";
    cmbRefType.value = sm.ref_type || "";
    txtRefId.value = sm.ref_id || "";
    txtCreatedAt.value = sm.created_at || "";

    setStyle(valid);
    disableButtons(true, false, false);
    changeTab('form');
}

function viewSM(ob, rowno) {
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
    var formattab = tblStockMovement.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Stock Movement</h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
