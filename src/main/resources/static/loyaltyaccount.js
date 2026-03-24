window.addEventListener("load", initialize);

var privilages;

var loyaltyAccount;
var oldLoyaltyAccount;
var loyaltyAccounts = [];

var customers = []; // from /customer/list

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

    privilages = httpRequest("../privilage?module=LOYALTYACCOUNT", "GET");

    // Needed for customer dropdown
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
    loyaltyAccounts = [];

    var data = httpRequest("/loyaltyaccount/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) loyaltyAccounts = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblLoyaltyAccount', loyaltyAccounts, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblLoyaltyAccount);

    if (activerowno !== "") selectRow(tblLoyaltyAccount, activerowno, active);
}

function paginate(page) {

    var ok;
    if (oldLoyaltyAccount == null) ok = true;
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

    loyaltyAccount = {};
    oldLoyaltyAccount = null;

    // fill customer dropdown (show full_name)
    fillCombo(cmbCustomer, "Select Customer", customers, "full_name", "");

    txtPoints.value = "";
    txtCustomerCode.value = "";
    txtCustomerPhone.value = "";
    txtUpdatedAt.value = "";

    loyaltyAccount.customer_id = null;
    loyaltyAccount.points_balance = null;

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbCustomer.style.border = style;
    txtPoints.style.border = style;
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
            // loyalty account uses customer_id (int)
            loyaltyAccount.customer_id = c.customerId;

            txtCustomerCode.value = c.customercode || "";
            txtCustomerPhone.value = c.phone || "";

            cmbCustomer.style.border = (oldLoyaltyAccount && oldLoyaltyAccount.customer_id !== loyaltyAccount.customer_id) ? updated : valid;

            // IMPORTANT:
            // If you want to auto-load existing loyalty account for this customer:
            // We'll search local table cache OR call list endpoint
            autoLoadAccountForCustomer(c.customerId);
        }
    } catch (e) { }
}

function autoLoadAccountForCustomer(customerId) {
    // simplest: search already loaded table rows (loyaltyAccounts)
    // if not found, we still allow adding new
    var found = null;

    for (var i = 0; i < loyaltyAccounts.length; i++) {
        if (loyaltyAccounts[i].customer_id === customerId) {
            found = loyaltyAccounts[i];
            break;
        }
    }

    if (found) {
        // Load into form for update
        filldata(found);
    } else {
        // Clear values but keep selected customer id
        oldLoyaltyAccount = null;
        txtUpdatedAt.value = "";
        if (!txtPoints.value) txtPoints.value = "";
        disableButtons(false, true, true);
    }
}

function getErrors() {
    var errors = "";
    addvalue = "";

    if (loyaltyAccount.customer_id == null) errors += "\nCustomer not selected";
    else addvalue = 1;

    if (loyaltyAccount.points_balance == null) errors += "\nPoints balance required";
    else addvalue = 1;

    return errors;
}

function btnAddMC() {

    if (getErrors() === "") {

        swal({
            title: "Add Loyalty Account?",
            text:
                "\nCustomer ID : " + loyaltyAccount.customer_id +
                "\nPoints : " + loyaltyAccount.points_balance,
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => {
            if (ok) {
                var response = httpRequest("/loyaltyaccount", "POST", loyaltyAccount);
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

    if (oldLoyaltyAccount == null) filldata(ob);
    else {
        swal({ title: "Discard current form changes?", icon: "warning", buttons: true, dangerMode: true })
            .then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblLoyaltyAccount);
    selectRow(tblLoyaltyAccount, activerowno, active);

    loyaltyAccount = JSON.parse(JSON.stringify(ob));
    oldLoyaltyAccount = JSON.parse(JSON.stringify(ob));

    // customer dropdown select by name
    var cname = (loyaltyAccount.customer && loyaltyAccount.customer.full_name) ? loyaltyAccount.customer.full_name : "";
    fillCombo(cmbCustomer, "Select Customer", customers, "full_name", cname);

    txtPoints.value = loyaltyAccount.points_balance;

    txtCustomerCode.value = loyaltyAccount.customer ? (loyaltyAccount.customer.customercode || "") : "";
    txtCustomerPhone.value = loyaltyAccount.customer ? (loyaltyAccount.customer.phone || "") : "";
    txtUpdatedAt.value = loyaltyAccount.updated_at || "";

    disableButtons(true, false, false);
    setStyle(valid);
    changeTab('form');
}

function getUpdates() {

    var updates = "";
    if (loyaltyAccount && oldLoyaltyAccount) {
        if (loyaltyAccount.customer_id !== oldLoyaltyAccount.customer_id) updates += "\nCustomer changed";
        if (String(loyaltyAccount.points_balance) !== String(oldLoyaltyAccount.points_balance)) updates += "\nPoints changed";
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
        title: "Update Loyalty Account?",
        text: "\n" + updates,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/loyaltyaccount", "PUT", loyaltyAccount);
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

    loyaltyAccount = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Delete Loyalty Account?",
        text: "\nCustomer ID : " + loyaltyAccount.customer_id + "\nThis will remove loyalty record.",
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/loyaltyaccount", "DELETE", loyaltyAccount);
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
    if (oldLoyaltyAccount == null && addvalue === "") loadForm();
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
    var formattab = tblLoyaltyAccount.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th {text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top: 150px; '> <h1>Loyalty Accounts : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );
    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
