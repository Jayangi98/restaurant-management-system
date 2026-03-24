window.addEventListener("load", initialize);

var privilages;

var loyaltyTransaction;
var oldLoyaltyTransaction;
var loyaltyTransactions = [];

var customers = [];
var orders = []; // loaded when customer selected

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";
var addvalue = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnClear.addEventListener("click", btnClearMC);
    btnUpdate.addEventListener("click", btnUpdateMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    cmbPageSize.onchange = function () {
        activepage = 1;
        btnSearchMC();
    };

    privilages = httpRequest("../privilage?module=LOYALTYTRANSACTION", "GET");

    customers = httpRequest("/customer/list", "GET");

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
    loyaltyTransactions = [];

    var data = httpRequest("/loyaltytransaction/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) loyaltyTransactions = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblLoyaltyTransaction', loyaltyTransactions, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblLoyaltyTransaction);

    if (activerowno !== "") selectRow(tblLoyaltyTransaction, activerowno, active);
}

function paginate(page) {
    var ok;
    if (oldLoyaltyTransaction == null) ok = true;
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

    loyaltyTransaction = {};
    oldLoyaltyTransaction = null;

    fillCombo(cmbCustomer, "Select Customer", customers, "full_name", "");
    // orders dropdown: empty until customer selected
    cmbOrder.innerHTML = "<option value=''>Select Order (Optional)</option>";

    cmbTxnType.value = "";
    txtPoints.value = "";
    txtReason.value = "";
    txtCreatedAt.value = "";

    loyaltyTransaction.customer_id = null;
    loyaltyTransaction.order_id = null;
    loyaltyTransaction.txn_type = null;
    loyaltyTransaction.points = null;
    loyaltyTransaction.reason = null;

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbCustomer.style.border = style;
    cmbOrder.style.border = style;
    cmbTxnType.style.border = style;
    txtPoints.style.border = style;
    txtReason.style.border = style;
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

function customerChanged() {
    try {
        var c = JSON.parse(cmbCustomer.value);
        if (c) {
            loyaltyTransaction.customer_id = c.customerId;

            // mark style
            cmbCustomer.style.border = (oldLoyaltyTransaction && oldLoyaltyTransaction.customer_id !== loyaltyTransaction.customer_id) ? updated : valid;

            // load orders for that customer (you already have endpoint in OrdersRepository: listByCustomer)
            // but controller doesn't expose /bycustomer. So we will just load all orders list and filter? (heavy)
            // BEST: add endpoint /orders/bycustomer/{id}. If you already have, change below.

            loadOrdersForCustomer(c.customerId);

        }
    } catch (e) { }
}

function loadOrdersForCustomer(customerId) {

    // OPTION A (Recommended): If you have endpoint like /orders/bycustomer/{id}
    // Uncomment if exists:
    // orders = httpRequest("/orders/bycustomer/" + customerId, "GET");

    // OPTION B (Fallback): Use /orders/list and filter in frontend
    // (works but could be heavy)
    var allOrders = httpRequest("/orders/list", "GET");
    orders = [];
    if (allOrders && allOrders.length) {
        for (var i = 0; i < allOrders.length; i++) {
            if (allOrders[i].customer_id && allOrders[i].customer_id.customerId === customerId) {
                orders.push(allOrders[i]);
            }
        }
    }

    // fill cmbOrder with order_id values
    cmbOrder.innerHTML = "<option value=''>Select Order (Optional)</option>";

    for (var j = 0; j < orders.length; j++) {
        var oid = orders[j].order_id;
        var opt = document.createElement("option");
        opt.value = JSON.stringify({ order_id: oid });
        opt.text = "Order #" + oid + " (" + (orders[j].status || "") + ")";
        cmbOrder.appendChild(opt);
    }

    // if you want: auto set null
    loyaltyTransaction.order_id = null;
}

function getErrors() {
    var errors = "";
    addvalue = "";

    if (loyaltyTransaction.customer_id == null) errors += "\nCustomer not selected";
    else addvalue = 1;

    if (!cmbTxnType.value) errors += "\nTransaction type not selected";
    else addvalue = 1;

    if (loyaltyTransaction.points == null) errors += "\nPoints required";
    else addvalue = 1;

    return errors;
}

function btnAddMC() {

    // sync txn_type from combo (string)
    loyaltyTransaction.txn_type = cmbTxnType.value;

    // order optional
    try {
        if (cmbOrder.value) {
            var o = JSON.parse(cmbOrder.value);
            loyaltyTransaction.order_id = o.order_id;
        } else {
            loyaltyTransaction.order_id = null;
        }
    } catch (e) { loyaltyTransaction.order_id = null; }

    if (getErrors() === "") {

        swal({
            title: "Add Loyalty Transaction?",
            text:
                "\nCustomer ID : " + loyaltyTransaction.customer_id +
                "\nOrder ID : " + (loyaltyTransaction.order_id == null ? "N/A" : loyaltyTransaction.order_id) +
                "\nType : " + loyaltyTransaction.txn_type +
                "\nPoints : " + loyaltyTransaction.points +
                "\nReason : " + (loyaltyTransaction.reason == null ? "" : loyaltyTransaction.reason),
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => {
            if (ok) {
                var response = httpRequest("/loyaltytransaction", "POST", loyaltyTransaction);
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

function fillForm(ob, rowno) {

    activerowno = rowno;

    if (oldLoyaltyTransaction == null) filldata(ob);
    else {
        swal({ title: "Discard current form changes?", icon: "warning", buttons: true, dangerMode: true })
            .then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblLoyaltyTransaction);
    selectRow(tblLoyaltyTransaction, activerowno, active);

    loyaltyTransaction = JSON.parse(JSON.stringify(ob));
    oldLoyaltyTransaction = JSON.parse(JSON.stringify(ob));

    // customer dropdown select
    var cname = (loyaltyTransaction.customer && loyaltyTransaction.customer.full_name) ? loyaltyTransaction.customer.full_name : "";
    fillCombo(cmbCustomer, "Select Customer", customers, "full_name", cname);

    // load orders for this customer then select if order_id exists
    if (loyaltyTransaction.customer_id) {
        loadOrdersForCustomer(loyaltyTransaction.customer_id);
        if (loyaltyTransaction.order_id) {
            // try select by matching order_id
            for (var i = 0; i < cmbOrder.options.length; i++) {
                try {
                    var tmp = JSON.parse(cmbOrder.options[i].value);
                    if (tmp.order_id === loyaltyTransaction.order_id) {
                        cmbOrder.selectedIndex = i;
                        break;
                    }
                } catch (e) { }
            }
        } else {
            cmbOrder.selectedIndex = 0;
        }
    }

    cmbTxnType.value = loyaltyTransaction.txn_type || "";
    txtPoints.value = loyaltyTransaction.points || "";
    txtReason.value = loyaltyTransaction.reason || "";
    txtCreatedAt.value = loyaltyTransaction.created_at || "";

    disableButtons(true, false, false);
    setStyle(valid);
    changeTab('form');
}

function getUpdates() {

    var updates = "";
    if (loyaltyTransaction && oldLoyaltyTransaction) {
        if (String(loyaltyTransaction.customer_id) !== String(oldLoyaltyTransaction.customer_id)) updates += "\nCustomer changed";
        if (String(loyaltyTransaction.order_id) !== String(oldLoyaltyTransaction.order_id)) updates += "\nOrder changed";
        if (String(loyaltyTransaction.txn_type) !== String(oldLoyaltyTransaction.txn_type)) updates += "\nType changed";
        if (String(loyaltyTransaction.points) !== String(oldLoyaltyTransaction.points)) updates += "\nPoints changed";
        if (String(loyaltyTransaction.reason) !== String(oldLoyaltyTransaction.reason)) updates += "\nReason changed";
    }
    return updates;
}

function btnUpdateMC() {

    loyaltyTransaction.txn_type = cmbTxnType.value;

    try {
        if (cmbOrder.value) {
            var o = JSON.parse(cmbOrder.value);
            loyaltyTransaction.order_id = o.order_id;
        } else {
            loyaltyTransaction.order_id = null;
        }
    } catch (e) { loyaltyTransaction.order_id = null; }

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
        title: "Update Loyalty Transaction?",
        text: "\n" + updates,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/loyaltytransaction", "PUT", loyaltyTransaction);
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

    loyaltyTransaction = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Delete Loyalty Transaction?",
        text: "\nTxn ID : " + loyaltyTransaction.txn_id + "\nThis will delete this transaction.",
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/loyaltytransaction", "DELETE", loyaltyTransaction);
            if (response === "0" || response === 0) {
                swal({ title: "Deleted!", icon: "success", button: false, timer: 1200 });
                loadSearchedTable();
                loadForm();
            } else {
                swal({ title: "Delete Failed", text: "\n" + response, icon: "error", button: true });
            }
        }
    });
}

function btnClearMC() {
    if (oldLoyaltyTransaction == null && addvalue === "") loadForm();
    else {
        swal({ title: "Discard changes?", icon: "warning", buttons: true, dangerMode: true })
            .then((ok) => { if (ok) loadForm(); });
    }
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

function btnPrintTableMC() {
    var newwindow = window.open();
    var formattab = tblLoyaltyTransaction.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Loyalty Transactions : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );
    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
