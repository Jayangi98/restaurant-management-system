window.addEventListener("load", initialize);

var privilages;

var orderItem;
var oldOrderItem;
var orderItems = [];

var orders = [];
var menuItems = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnClear.addEventListener("click", btnClearMC);
    btnUpdate.addEventListener("click", btnUpdateMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    cmbPageSize.onchange = function () {
        activepage = 1;
        btnSearchMC();
    };

    privilages = httpRequest("../privilage?module=ORDERITEM", "GET");

    // Dropdown sources
    // Must return list with id+display fields
    orders = httpRequest("/orders/list", "GET");          // list() gives orders sorted by time desc
    menuItems = httpRequest("/menuitem/list", "GET");     // list() gives available menu items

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
    orderItems = [];

    var data = httpRequest("/orderitem/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) orderItems = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblOrderItem', orderItems, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblOrderItem);

    if (activerowno !== "") selectRow(tblOrderItem, activerowno, active);

    // highlight cancelled lines
    for (var i = 0; i < orderItems.length; i++) {
        if (orderItems[i].line_status === "CANCELLED") {
            tblOrderItem.children[1].children[i].style.color = "#f00";
            tblOrderItem.children[1].children[i].style.border = "2px solid red";
            tblOrderItem.children[1].children[i].lastChild.children[1].disabled = true;
            tblOrderItem.children[1].children[i].lastChild.children[1].style.cursor = "not-allowed";
        }
    }
}

function paginate(page) {

    var ok;
    if (oldOrderItem == null) ok = true;
    else {
        if (getErrors() === '' && getUpdates() === '') ok = true;
        else ok = window.confirm("Form has Errors or Updates. Discard changes?");
    }

    if (ok) {
        activepage = page;
        activerowno = "";
        loadForm();
        loadSearchedTable();
    }
}

function loadForm() {

    orderItem = {};
    oldOrderItem = null;


    orderItem.order_item_id = null;

    // Combo: Orders
    // show: order_id (simple)

    fillCombo(cmbOrder, "Select Order", orders, "order_id", "");

    // Combo: Menu Item
    // show: name
    fillCombo(cmbMenuItem, "Select Menu Item", menuItems, "name", "");

    // Line status enum list
    var statuses = [
        {name: "PREPARING"},
        {name: "SERVED"},
        {name: "COMPLETED"},
        {name: "CANCELLED"}
    ];
    fillCombo(cmbLineStatus, "Select Status", statuses, "name", "PREPARING");
    orderItem.line_status = "PREPARING";

    txtQty.value = "";
    txtUnitPrice.value = "";
    txtNotes.value = "";

    orderItem.qty = null;
    orderItem.unit_price = null;
    orderItem.notes = null;

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbOrder.style.border = style;
    cmbMenuItem.style.border = style;
    cmbLineStatus.style.border = style;
    txtQty.style.border = style;
    txtUnitPrice.style.border = style;
    txtNotes.style.border = style;
}

function disableButtons(add, upd, del) {

    if (add || !privilages.add) btnAdd.setAttribute("disabled", "disabled");
    else btnAdd.removeAttribute("disabled");

    if (upd || !privilages.update) btnUpdate.setAttribute("disabled", "disabled");
    else btnUpdate.removeAttribute("disabled");

    if (!privilages.delete) $(".buttondel").prop('disabled', true);
    else $(".buttondel").removeAttr("disabled");

    if (!privilages.update) $(".buttonup").prop('disabled', true);
    else $(".buttonup").removeAttr("disabled");
}

function orderChanged() {
    // Optional hook
}

function menuItemChanged() {
    try {
        var mi = JSON.parse(cmbMenuItem.value);
        // MenuItem has basePrice in backend; JSON may come as "basePrice" or "base_price"
        // Your entity field is basePrice => JSON normally basePrice
        if (mi && (mi.basePrice !== undefined && mi.basePrice !== null)) {
            txtUnitPrice.value = mi.basePrice;
            orderItem.unit_price = mi.basePrice;
            txtUnitPrice.style.border = valid;
        }
    } catch (e) { }
}

function getErrors() {
    var errors = "";

    if (!orderItem.order_id) errors += "\nOrder not selected";
    if (!orderItem.menu_item_id) errors += "\nMenu Item not selected";
    if (!orderItem.qty) errors += "\nQty required";
    if (!orderItem.unit_price) errors += "\nUnit price required";
    if (!orderItem.line_status) errors += "\nLine status required";

    return errors;
}

function btnAddMC() {

    if (getErrors() === "") {

        swal({
            title: "Add this order item?",
            text:
                "\nOrder : " + orderItem.order_id.order_id +
                "\nMenu Item : " + orderItem.menu_item_id.name +
                "\nQty : " + orderItem.qty +
                "\nUnit Price : " + orderItem.unit_price +
                "\nStatus : " + orderItem.line_status +
                "\nNotes : " + (orderItem.notes || ""),
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => {
            if (ok) {
                var response = httpRequest("/orderitem", "POST", orderItem);
                if (response === "0") {
                    swal({ icon: 'success', title: 'Saved Successfully!', button: false, timer: 1200 });
                    activepage = 1;
                    loadSearchedTable();
                    loadForm();
                    changeTab('table');
                } else {
                    swal({ title: "Save Failed", text: "\n" + response, icon: "error", button: true });
                }
            }
        });

    } else {
        swal({ title: "Validation Errors", text: "\n" + getErrors(), icon: "error", button: true });
    }
}

function btnClearMC() {
    if (oldOrderItem == null) loadForm();
    else {
        swal({ title: "Discard changes?", icon: "warning", buttons: true, dangerMode: true })
            .then((ok) => { if (ok) loadForm(); });
    }
}

function fillForm(ob, rowno) {

    activerowno = rowno;

    if (oldOrderItem == null) filldata(ob);
    else {
        swal({ title: "Discard current form changes?", icon: "warning", buttons: true, dangerMode: true })
            .then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblOrderItem);
    selectRow(tblOrderItem, activerowno, active);

    orderItem = JSON.parse(JSON.stringify(ob));
    oldOrderItem = JSON.parse(JSON.stringify(ob));



    // refill combos to exact value
    fillCombo(cmbOrder, "Select Order", orders, "order_id", orderItem.order_id.order_id);
    fillCombo(cmbMenuItem, "Select Menu Item", menuItems, "name", orderItem.menu_item_id.name);

    var statuses = [
        {name: "PREPARING"},
        {name: "SERVED"},
        {name: "COMPLETED"},
        {name: "CANCELLED"}
    ];
    fillCombo(cmbLineStatus, "Select Status", statuses, "name", orderItem.line_status);

    txtQty.value = orderItem.qty;
    txtUnitPrice.value = orderItem.unit_price;
    txtNotes.value = orderItem.notes || "";

    disableButtons(true, false, false);
    setStyle(valid);

    if (orderItem.line_status === "CANCELLED") {
        btnUpdate.setAttribute("disabled", "disabled");
        btnUpdate.style.cursor = "not-allowed";
    }

    changeTab('form');
}

function getUpdates() {

    var updates = "";
    if (orderItem && oldOrderItem) {

        if (orderItem.order_id.order_id !== oldOrderItem.order_id.order_id) updates += "\nOrder changed";
        if (orderItem.menu_item_id.itemId !== oldOrderItem.menu_item_id.itemId) updates += "\nMenu item changed";
        if (orderItem.qty !== oldOrderItem.qty) updates += "\nQty changed";
        if (String(orderItem.unit_price) !== String(oldOrderItem.unit_price)) updates += "\nUnit price changed";
        if (orderItem.line_status !== oldOrderItem.line_status) updates += "\nLine status changed";
        if ((orderItem.notes || "") !== (oldOrderItem.notes || "")) updates += "\nNotes changed";
    }
    return updates;
}

function btnUpdateMC() {

    var errors = getErrors();
    if (errors !== "") {
        swal({ title: "Errors in form", text: "\n" + errors, icon: "error", button: true });
        return;
    }

    var updates = getUpdates();
    if (updates === "") {
        swal({ title: "Nothing Updated!", icon: "warning", button: false, timer: 1200 });
        return;
    }

    swal({
        title: "Update this order item?",
        text: "\n" + updates,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/orderitem", "PUT", orderItem);
            if (response === "0") {
                swal({ icon: 'success', title: 'Updated Successfully!', button: false, timer: 1200 });
                loadSearchedTable();
                loadForm();
                changeTab('table');
            } else {
                swal({ title: "Update Failed", text: "\n" + response, icon: "error", button: true });
            }
        }
    });
}

function btnDeleteMC(ob) {

    orderItem = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Cancel this order line?",
        text: "\nLine ID : " + orderItem.order_item_id + "\nStatus will change to CANCELLED",
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/orderitem", "DELETE", orderItem);
            if (response === "0" || response === 0) {
                swal({ title: "Cancelled!", icon: "success", button: false, timer: 1200 });
                loadSearchedTable();
                loadForm();
            } else {
                swal({ title: "Cancel Failed", text: "\n" + response, icon: "error", button: true });
            }
        }
    });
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

function viewitem(ob, rowno) {
    fillForm(ob, rowno);
}

/* -------- Optional: view items by selected order -------- */
function loadBySelectedOrder() {
    try {
        var ord = JSON.parse(cmbOrder.value);
        if (!ord || !ord.order_id) {
            swal("Select an Order first", "", "warning");
            return;
        }

        var list = httpRequest("/orderitem/byorder/" + ord.order_id, "GET");
        if (!list) list = [];

        orderItems = list;
        // No pagination here (direct list)
        fillTable('tblOrderItem', orderItems, fillForm, btnDeleteMC, viewitem);
        clearSelection(tblOrderItem);
        changeTab('table');

    } catch (e) {
        swal("Select an Order first", "", "warning");
    }
}
