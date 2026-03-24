window.addEventListener("load", initialize);

var privilages;

var orders;
var oldOrders;
var ordersList = [];

var tables = [];
var customers = [];
var users = [];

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

    privilages = httpRequest("../privilage?module=ORDERS", "GET");

    // dropdown data
    tables = httpRequest("/diningtable/list", "GET");  // returns DiningTable(table_id, table_no)
    customers = httpRequest("/customer/list", "GET");  // returns Customer(customerId, customercode, full_name, phone)

    // ⚠️ this endpoint must exist; if not, tell me your user list endpoint
    // expected: [{user_id:1,userName:"admin"}...]
    users = httpRequest("/user/list", "GET");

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
    ordersList = [];

    var data = httpRequest("/orders/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) ordersList = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblOrders', ordersList, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblOrders);

    if (activerowno !== "") selectRow(tblOrders, activerowno, active);

    // mark CANCELLED orders in red
    for (var i = 0; i < ordersList.length; i++) {
        if (ordersList[i].status === "CANCELLED") {
            tblOrders.children[1].children[i].style.color = "#f00";
            tblOrders.children[1].children[i].style.border = "2px solid red";
            tblOrders.children[1].children[i].lastChild.children[1].disabled = true;
            tblOrders.children[1].children[i].lastChild.children[1].style.cursor = "not-allowed";
        }
    }
}

function paginate(page) {
    var ok;
    if (oldOrders == null) ok = true;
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

    orders = {};
    oldOrders = null;


    orders.order_id = null;

    // Fill combos
    fillCombo(cmbTable, "Select Table", tables, "table_no", "");
    fillCombo(cmbCustomer, "Select Customer", customers, "full_name", "");
    fillCombo(cmbTakenBy, "Select User", users, "userName", "");

    // Status enum values (adjust to your OrderStatus enum)
    var statuses = [
        {name: "PREPARING"},
        {name: "SERVED"},
        {name: "COMPLETED"},
        {name: "CANCELLED"}
    ];
    fillCombo(cmbStatus, "Select Status", statuses, "name", "PREPARING");
    orders.status = "PREPARING";

    txtOrderTime.value = new Date().toLocaleString();
    orders.order_time = null; // let backend set if null

    txtNotes.value = "";
    orders.notes = null;

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbTable.style.border = style;
    cmbCustomer.style.border = style;
    cmbTakenBy.style.border = style;
    cmbStatus.style.border = style;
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

function getErrors() {

    var errors = "";

    if (!orders.table_id) errors += "\nDining Table not selected";
    if (!orders.customer_id) errors += "\nCustomer not selected";
    if (!orders.taken_by_user_id) errors += "\nTaken By user not selected";
    if (!orders.status) errors += "\nStatus not selected";

    return errors;
}

function btnAddMC() {

    if (getErrors() === "") {

        swal({
            title: "Are you sure to add this order?",
            text:
                "\nTable : " + orders.table_id.table_no +
                "\nCustomer : " + orders.customer_id.full_name +
                "\nTaken By : " + orders.taken_by_user_id.userName +
                "\nStatus : " + orders.status +
                "\nNotes : " + (orders.notes || ""),
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => {
            if (ok) {
                var response = httpRequest("/orders", "POST", orders);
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

    if (oldOrders == null) loadForm();
    else {
        swal({
            title: "Discard changes?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => { if (ok) loadForm(); });
    }
}

function fillForm(ob, rowno) {

    activerowno = rowno;

    if (oldOrders == null) filldata(ob);
    else {
        swal({
            title: "Discard current form changes?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblOrders);
    selectRow(tblOrders, activerowno, active);

    orders = JSON.parse(JSON.stringify(ob));
    oldOrders = JSON.parse(JSON.stringify(ob));

    txtOrderId.value = orders.order_id;

    fillCombo(cmbTable, "Select Table", tables, "table_no", orders.table_id.table_no);
    fillCombo(cmbCustomer, "Select Customer", customers, "full_name", orders.customer_id.full_name);
    fillCombo(cmbTakenBy, "Select User", users, "userName", orders.taken_by_user_id.userName);

    var statuses = [
        {name: "PREPARING"},
        {name: "SERVED"},
        {name: "COMPLETED"},
        {name: "CANCELLED"}
    ];
    fillCombo(cmbStatus, "Select Status", statuses, "name", orders.status);

    txtOrderTime.value = orders.order_time || "";
    txtNotes.value = orders.notes || "";

    disableButtons(true, false, false);
    setStyle(valid);

    if (orders.status === "CANCELLED") {
        btnUpdate.setAttribute("disabled", "disabled");
        btnUpdate.style.cursor = "not-allowed";
    }

    changeTab('form');
}

function getUpdates() {

    var updates = "";

    if (orders && oldOrders) {

        if (orders.table_id.table_id !== oldOrders.table_id.table_id) updates += "\nDining Table changed";
        if (orders.customer_id.customerId !== oldOrders.customer_id.customerId) updates += "\nCustomer changed";
        if (orders.taken_by_user_id.user_id !== oldOrders.taken_by_user_id.user_id) updates += "\nTaken By user changed";
        if (orders.status !== oldOrders.status) updates += "\nStatus changed";
        if ((orders.notes || "") !== (oldOrders.notes || "")) updates += "\nNotes changed";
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
        title: "Update this order?",
        text: "\n" + updates,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/orders", "PUT", orders);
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

    orders = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Cancel this order?",
        text: "\nOrder ID : " + orders.order_id + "\nStatus will change to CANCELLED",
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/orders", "DELETE", orders);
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
