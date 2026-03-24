/* =========================
   purchaseorder.js (MODIFIED)
   - Fixes missing fields (po_date / created_by_user_id)
   - Uses your HTML ids: txtPODate, txtCreatedBy
   - Safer combo matching (supplier vs inventory)
   - Enables items only after PO is created/selected
   ========================= */

window.addEventListener("load", initialize);

var privilagesPO, privilagesPOI;

var purchaseOrder, oldPurchaseOrder;
var purchaseOrders = [];

var suppliers = [];
var inventoryItems = [];
var poItemsUI = []; // UI rows (not DB rows yet)

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    // Header buttons
    btnAdd.addEventListener("click", btnAddPO);
    btnUpdate.addEventListener("click", btnUpdatePO);
    btnClear.addEventListener("click", btnClearMC);

    // Item buttons
    btnAddItem.addEventListener("click", btnAddItemMC);
    btnSaveItems.addEventListener("click", btnSaveItemsMC);

    // Search
    txtSearchName.addEventListener("keyup", btnSearchMC);

    // Privileges
    privilagesPO  = httpRequest("../privilage?module=PURCHASEORDER", "GET");
    privilagesPOI = httpRequest("../privilage?module=PURCHASEORDERITEM", "GET");

    valid   = "2px solid green";
    invalid = "2px solid red";
    initial = "2px solid #d6d6c2";
    updated = "2px solid #ff9900";
    active  = "#ff9900";

    loadDropdowns();
    loadView();
    loadForm();
    changeTab('form');
}

/* =========================
   Helpers
   ========================= */

// Local datetime: yyyy-MM-dd HH:mm:ss (browser local time)
function nowLocalDateTime() {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");

    // ✅ Jackson LocalDateTime default format
    return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}`;
}


function getLoggedUserObj() {
    // You used session.setObject('activeuser', loggedUser) in mainwindow
    // So we read it from session here.
    try {
        return session.getObject("activeuser"); // object with user_id, userName, etc.
    } catch (e) {
        return null;
    }
}

// Safe JSON parse for combo option values
function parseComboValue(val) {
    try { return JSON.parse(val); } catch (e) { return null; }
}

function setItemsSectionEnabled(enabled) {
    cmbInventoryItem.disabled = !enabled;
    txtQty.disabled = !enabled;
    txtUnitCost.disabled = !enabled;
    btnAddItem.disabled = !enabled;
    btnSaveItems.disabled = !enabled;
}

function setHeaderStyle(style) {
    cmbSupplier.style.border = style;
    cmbStatus.style.border = style;
}

function disableButtons(add, upd) {

    // Add PO
    if (add || !privilagesPO || !privilagesPO.add) {
        btnAdd.setAttribute("disabled", "disabled");
        $('#btnAdd').css('cursor', 'not-allowed');
    } else {
        btnAdd.removeAttribute("disabled");
        $('#btnAdd').css('cursor', 'pointer');
    }

    // Update PO
    if (upd || !privilagesPO || !privilagesPO.update) {
        btnUpdate.setAttribute("disabled", "disabled");
        $('#btnUpdate').css('cursor', 'not-allowed');
    } else {
        btnUpdate.removeAttribute("disabled");
        $('#btnUpdate').css('cursor', 'pointer');
    }
}

/* =========================
   Dropdowns
   ========================= */

function loadDropdowns() {

    // Suppliers
    suppliers = httpRequest("/supplier/list", "GET") || [];
    // This assumes your Supplier has supplier_name field
    fillCombo(cmbSupplier, "Select Supplier", suppliers, "supplier_name", "");

    // Inventory Items
    inventoryItems = httpRequest("/inventoryitem/list", "GET") || [];
    // ⚠️ Change "name" if your inventory item field is different:
    // e.g. "item_name" or "inventory_item_name"
    fillCombo(cmbInventoryItem, "Select Inventory Item", inventoryItems, "name", "");
}

/* =========================
   Table view (PO list)
   ========================= */

function loadView() {
    txtSearchName.value = "";
    activerowno = "";
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {
    page = page - 1;
    purchaseOrders = [];

    var data = httpRequest("/purchaseorder/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) purchaseOrders = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblPurchaseOrder', purchaseOrders, fillFormFromTable, btnDeletePO, viewItemPO);
    clearSelection(tblPurchaseOrder);

    if (activerowno !== "") selectRow(tblPurchaseOrder, activerowno, active);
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
   Form (Header + Items)
   ========================= */

function loadForm() {

    purchaseOrder = {};
    oldPurchaseOrder = null;
    poItemsUI = [];

    // default UI
    cmbSupplier.value = "";
    cmbStatus.value = "NEW";

    // set defaults to object
    purchaseOrder.supplier_id = null;
    purchaseOrder.status = "NEW";

    // Set PO date NOW (for display). If backend sets it, backend value will override after save.
    if (typeof txtPODate !== "undefined" && txtPODate) {
        txtPODate.value = nowLocalDateTime();
    }

    // Created by (display + object)
    var u = getLoggedUserObj();
    if (typeof txtCreatedBy !== "undefined" && txtCreatedBy) {
        txtCreatedBy.value = (u && u.userName) ? u.userName : "";
    }


    if (u && u.user_id) {
        purchaseOrder.created_by_user_id = { user_id: u.user_id };
    } else if (u && u.id) {

        purchaseOrder.created_by_user_id = { user_id: u.id };
    }


    purchaseOrder.po_date = nowLocalDateTime();

    // Items controls
    cmbInventoryItem.value = "";
    txtQty.value = "";
    txtUnitCost.value = "";

    refreshItemsTable();
    setHeaderStyle(initial);
    disableButtons(false, true);

    // Disable items until PO saved/selected
    setItemsSectionEnabled(false);
}

function cmbSupplierCH() {
    if (cmbSupplier.value !== "") {
        purchaseOrder.supplier_id = parseComboValue(cmbSupplier.value);
        cmbSupplier.style.border = valid;
    } else {
        purchaseOrder.supplier_id = null;
        cmbSupplier.style.border = invalid;
    }
}

function cmbStatusCH() {
    if (cmbStatus.value !== "") {
        purchaseOrder.status = cmbStatus.value;
        cmbStatus.style.border = valid;
    } else {
        purchaseOrder.status = null;
        cmbStatus.style.border = invalid;
    }
}

function getHeaderErrors() {
    var errors = "";
    if (purchaseOrder.supplier_id == null) errors += "\nSupplier not selected";
    if (purchaseOrder.status == null) errors += "\nStatus not selected";

    // if backend doesn't set these automatically, you MUST send them
    if (!purchaseOrder.created_by_user_id) errors += "\nCreated By user missing (session activeuser not loaded)";
    if (!purchaseOrder.po_date) errors += "\nPO Date missing";
    return errors;
}

/* =========================
   Create PO (Header)
   ========================= */

function btnAddPO() {

    var errors = getHeaderErrors();
    if (errors !== "") {
        swal({ title: "Validation Errors", text: errors, icon: "error", button: true });
        return;
    }

    swal({
        title: "Create Purchase Order?",
        text: "\nSupplier: " + purchaseOrder.supplier_id.supplier_name +
            "\nStatus: " + purchaseOrder.status,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/purchaseorder", "POST", purchaseOrder);

        if (response === "0" || response === 0) {
            swal({ icon: "success", title: "PO Created!", button: false, timer: 1200 });

            // Reload table
            loadSearchedTable();

            // Best: open the newly created PO from server.
            // If you have /purchaseorder/list ordered desc, use it:
            try {
                var latest = httpRequest("/purchaseorder/list", "GET");
                if (latest && latest.length > 0) {
                    fillPOFromServer(latest[0]); // assumes newest is first
                    return;
                }
            } catch (e) {}

            // Fallback: ask user to select from table
            changeTab('table');
            setItemsSectionEnabled(false);

        } else {
            swal({ title: "Save Failed", text: response, icon: "error", button: true });
        }
    });
}

function fillPOFromServer(po) {
    purchaseOrder = JSON.parse(JSON.stringify(po));
    oldPurchaseOrder = JSON.parse(JSON.stringify(po));

    // Set header UI
    cmbStatus.value = purchaseOrder.status || "NEW";

    // show PO date
    if (typeof txtPODate !== "undefined" && txtPODate) {
        txtPODate.value = purchaseOrder.po_date || "";
    }

    // show created user
    if (typeof txtCreatedBy !== "undefined" && txtCreatedBy) {
        txtCreatedBy.value = (purchaseOrder.created_by_user_id && purchaseOrder.created_by_user_id.userName)
            ? purchaseOrder.created_by_user_id.userName
            : (txtCreatedBy.value || "");
    }

    // supplier combo expects JSON string values, match by supplier_id
    setSupplierComboById(purchaseOrder.supplier_id && purchaseOrder.supplier_id.supplier_id);

    setHeaderStyle(valid);
    disableButtons(true, false);

    // Enable items now
    setItemsSectionEnabled(true);

    // Load existing items of this PO
    if (purchaseOrder.po_id != null) {
        loadItemsByPO(purchaseOrder.po_id);
    }

    changeTab('form');
}

function setSupplierComboById(supplierId) {
    if (!supplierId) return;
    for (var i = 0; i < cmbSupplier.options.length; i++) {
        if (cmbSupplier.options[i].value !== "") {
            var obj = parseComboValue(cmbSupplier.options[i].value);
            if (obj && obj.supplier_id == supplierId) {
                cmbSupplier.selectedIndex = i;
                purchaseOrder.supplier_id = obj;
                cmbSupplier.style.border = valid;
                return;
            }
        }
    }
}

/* =========================
   Update PO Header
   ========================= */

function btnUpdatePO() {

    var errors = getHeaderErrors();
    if (errors !== "") {
        swal({ title: "Errors", text: errors, icon: "error", button: true });
        return;
    }

    if (purchaseOrder.po_id == null) {
        swal({ title: "Create PO first", text: "You must create/select the PO header before update.", icon: "warning" });
        return;
    }

    swal({
        title: "Update Purchase Order Header?",
        text: "\nPO: " + purchaseOrder.po_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/purchaseorder", "PUT", purchaseOrder);
        if (response === "0" || response === 0) {
            swal({ icon: "success", title: "Updated!", button: false, timer: 1200 });
            loadSearchedTable();
        } else {
            swal({ title: "Update Failed", text: response, icon: "error", button: true });
        }
    });
}

/* =========================
   Delete PO (soft delete)
   ========================= */

function btnDeletePO(ob) {
    var po = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Cancel Purchase Order?",
        text: "\nPO: " + po.po_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/purchaseorder", "DELETE", po);
        if (response === "0" || response === 0) {
            swal({ icon: "success", title: "Cancelled!", button: false, timer: 1200 });
            loadSearchedTable();
            loadForm();
        } else {
            swal({ title: "Delete Failed", text: response, icon: "error", button: true });
        }
    });
}

/* =========================
   Table → Form (open PO)
   ========================= */

function fillFormFromTable(ob, rowno) {
    activerowno = rowno;
    clearSelection(tblPurchaseOrder);
    selectRow(tblPurchaseOrder, activerowno, active);
    fillPOFromServer(ob);
}

function viewItemPO(ob, rowno) {
    fillFormFromTable(ob, rowno);
}

/* =========================
   Clear
   ========================= */

function btnClearMC() {
    swal({ title: "Clear form?", icon: "warning", buttons: true, dangerMode: true })
        .then((ok) => { if (ok) loadForm(); });
}

/* =========================
   ITEMS (UI + Save to DB)
   ========================= */

function btnAddItemMC() {

    if (purchaseOrder.po_id == null) {
        swal({ title: "Create PO first", text: "Create/select PO header to get po_id.", icon: "warning" });
        return;
    }

    if (cmbInventoryItem.value === "") {
        swal({ title: "Select Inventory Item", icon: "warning" });
        return;
    }

    var qty = parseFloat(txtQty.value);
    var unit = parseFloat(txtUnitCost.value);

    if (isNaN(qty) || qty <= 0) {
        swal({ title: "Invalid Qty", text: "Qty must be > 0", icon: "error" });
        return;
    }
    if (isNaN(unit) || unit < 0) {
        swal({ title: "Invalid Unit Cost", text: "Unit cost must be >= 0", icon: "error" });
        return;
    }

    var itemObj = parseComboValue(cmbInventoryItem.value);
    if (!itemObj) {
        swal({ title: "Invalid Inventory Selection", icon: "error" });
        return;
    }

    // prevent duplicate
    var itemId = itemObj.inventory_item_id || itemObj.item_id || itemObj.id;
    var existing = poItemsUI.find(x => {
        var xid = (x.inventory_item_id && (x.inventory_item_id.inventory_item_id || x.inventory_item_id.item_id || x.inventory_item_id.id));
        return xid == itemId;
    });
    if (existing) {
        swal({ title: "Already added", text: "This inventory item is already in the list.", icon: "warning" });
        return;
    }

    poItemsUI.push({
        inventory_item_id: itemObj,
        qty: qty.toFixed(2),
        unit_cost: unit.toFixed(2)
    });

    cmbInventoryItem.value = "";
    txtQty.value = "";
    txtUnitCost.value = "";

    refreshItemsTable();
}

function refreshItemsTable() {
    var tbody = document.querySelector("#tblPoItems tbody");
    tbody.innerHTML = "";

    var total = 0;

    poItemsUI.forEach((row, idx) => {
        var lineTotal = parseFloat(row.qty) * parseFloat(row.unit_cost);
        total += lineTotal;

        // inventory display name fallback
        var inv = row.inventory_item_id || {};
        var invName = inv.name || inv.item_name || inv.inventory_item_name || ("Item#" + (inv.inventory_item_id || inv.id || ""));

        var tr = document.createElement("tr");
        tr.innerHTML =
            "<td>" + (idx + 1) + "</td>" +
            "<td>" + invName + "</td>" +
            "<td class='text-right'>" + row.qty + "</td>" +
            "<td class='text-right'>" + row.unit_cost + "</td>" +
            "<td class='text-right'>" + lineTotal.toFixed(2) + "</td>" +
            "<td class='text-center row-btn'>" +
            "<button type='button' class='btn btn-sm btn-danger' onclick='removeItem(" + idx + ")'><i class=\"fas fa-trash\"></i></button>" +
            "</td>";

        tbody.appendChild(tr);
    });

    lblTotal.innerText = total.toFixed(2);
}

function removeItem(idx) {
    poItemsUI.splice(idx, 1);
    refreshItemsTable();
}

function loadItemsByPO(poId) {
    // ✅ You must have this endpoint in backend:
    // GET /purchaseorderitem/bypo/{poId}
    var items = httpRequest("/purchaseorderitem/bypo/" + poId, "GET") || [];

    poItemsUI = items.map(it => ({
        inventory_item_id: it.inventory_item_id,
        qty: parseFloat(it.qty).toFixed(2),
        unit_cost: parseFloat(it.unit_cost).toFixed(2),
        po_item_id: it.po_item_id
    }));

    refreshItemsTable();
}

function btnSaveItemsMC() {

    if (!privilagesPOI || !privilagesPOI.add) {
        swal({ title: "No privilege", text: "You don't have privilege to add items.", icon: "error" });
        return;
    }

    if (purchaseOrder.po_id == null) {
        swal({ title: "Create PO first", icon: "warning" });
        return;
    }

    if (poItemsUI.length === 0) {
        swal({ title: "No items", text: "Add at least 1 item.", icon: "warning" });
        return;
    }

    swal({
        title: "Save Items?",
        text: "This will save all items for PO #" + purchaseOrder.po_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        for (var i = 0; i < poItemsUI.length; i++) {

            var row = poItemsUI[i];
            var inv = row.inventory_item_id || {};
            var invId = inv.inventory_item_id || inv.item_id || inv.id;

            // payload should match your PurchaseOrderItem entity
            var payload = {
                po_id: { po_id: purchaseOrder.po_id },
                inventory_item_id: { inventory_item_id: invId },
                qty: row.qty,
                unit_cost: row.unit_cost
            };

            // update vs insert
            if (row.po_item_id) {
                payload.po_item_id = row.po_item_id;
                var resU = httpRequest("/purchaseorderitem", "PUT", payload);
                if (resU !== "0" && resU !== 0) {
                    swal({ title: "Save failed", text: resU, icon: "error" });
                    return;
                }
            } else {
                var res = httpRequest("/purchaseorderitem", "POST", payload);
                if (res !== "0" && res !== 0) {
                    swal({ title: "Save failed", text: res, icon: "error" });
                    return;
                }
            }
        }

        swal({ icon: "success", title: "Items Saved!", button: false, timer: 1200 });
        loadItemsByPO(purchaseOrder.po_id);
    });
}

/* =========================
   Print PO Table
   ========================= */

function btnPrintTableMC() {
    var newwindow = window.open();
    var formattab = tblPurchaseOrder.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Purchase Orders : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );
    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}

