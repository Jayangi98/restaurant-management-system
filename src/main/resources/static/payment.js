window.addEventListener("load", initialize);

var privilages;

var payment, oldpayment;
var payments = [];

var bills = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnDelete.addEventListener("click", btnDeleteMC);
    btnClear.addEventListener("click", btnClearMC);

    btnLoadByBill.addEventListener("click", btnLoadByBillMC);
    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=PAYMENT", "GET");

    valid = "2px solid green";
    invalid = "2px solid red";
    initial = "2px solid #d6d6c2";
    updated = "2px solid #ff9900";
    active = "#ff9900";

    loadBills();
    loadView();
    loadForm();
    changeTab('form');
}

function loadBills() {
    // ✅ Change this if your Bill list endpoint is different
    // Bill object should at least have bill_id, and some display field (bill_no, total, etc.)
    bills = httpRequest("/bill/list", "GET");
    if (!bills) bills = [];

    // choose a label property (change if your Bill has different field)
    // e.g. "bill_no" or "bill_id"
    fillCombo(cmbBill, "Select Bill", bills, "bill_id", "");
}

function loadView() {
    txtSearchName.value = "";
    activerowno = "";
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {
    page = page - 1;
    payments = [];

    var data = httpRequest("/payment/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) payments = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblPayment', payments, fillForm, btnDeleteFromRow, viewItem);
    clearSelection(tblPayment);

    if (activerowno !== "") selectRow(tblPayment, activerowno, active);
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

    payment = {};
    oldpayment = null;


    txtPaidAt.value = "";
    txtPaidAt.value=getCurrentDateTimeISO();
    txtPaidAt.value = payment.paid_at.replace("T", " ");
    txtPaidAt.disabled = true;

    cmbBill.value = "";
    cmbMethod.value = "";
    txtAmount.value = "";
    txtReference.value = "";

    setStyle(initial);

    disableButtons(false, true, true);
}

function setStyle(style) {
    cmbBill.style.border = style;
    cmbMethod.style.border = style;
    txtAmount.style.border = style;
    txtReference.style.border = style;
}

function cmbBillCH() {
    if (cmbBill.value !== "") {
        var b = JSON.parse(cmbBill.value);
        payment.bill_id = b.bill_id; // Payment expects bill_id as Long
        cmbBill.style.border = valid;
    } else {
        payment.bill_id = null;
        cmbBill.style.border = invalid;
    }
}

function cmbMethodCH() {
    if (cmbMethod.value !== "") {
        payment.method = cmbMethod.value;
        cmbMethod.style.border = valid;
    } else {
        payment.method = null;
        cmbMethod.style.border = invalid;
    }
}

function txtAmountCH() {
    var v = parseFloat(txtAmount.value);
    if (!isNaN(v) && v > 0) {
        payment.amount = v.toFixed(2);
        txtAmount.style.border = valid;
    } else {
        payment.amount = null;
        txtAmount.style.border = invalid;
    }
}

function txtReferenceCH() {
    payment.reference_no = txtReference.value.trim();
    txtReference.style.border = valid;
}

function getErrors() {
    var errors = "";
    if (payment.bill_id == null) errors += "\nBill not selected";
    if (payment.method == null) errors += "\nPayment method not selected";
    if (payment.amount == null) errors += "\nAmount is invalid";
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
        title: "Add Payment?",
        text: "\nBill ID: " + payment.bill_id +
            "\nMethod: " + payment.method +
            "\nAmount: " + payment.amount,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        // paid_at is set in backend if null
        var response = httpRequest("/payment", "POST", payment);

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

    if (!oldpayment) {
        swal({title: "Select a record", text: "Choose a payment from table to update.", icon: "warning"});
        return;
    }

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    swal({
        title: "Update Payment?",
        text: "\nPayment ID: " + payment.payment_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/payment", "PUT", payment);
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

    if (!oldpayment) {
        swal({title: "Select a record", text: "Choose a payment from table to delete.", icon: "warning"});
        return;
    }

    swal({
        title: "Delete Payment?",
        text: "\nPayment ID: " + payment.payment_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/payment", "DELETE", payment);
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
    clearSelection(tblPayment);
    selectRow(tblPayment, activerowno, active);

    payment = JSON.parse(JSON.stringify(ob));
    oldpayment = JSON.parse(JSON.stringify(ob));

    txtPaymentId.value = payment.payment_id || "";
    txtPaidAt.value = payment.paid_at || "";

    // Bill dropdown expects JSON. We match by bill_id
    setBillCombo(payment.bill_id);

    cmbMethod.value = payment.method || "";
    txtAmount.value = payment.amount || "";
    txtReference.value = payment.reference_no || "";

    setStyle(valid);
    disableButtons(true, false, false);
    changeTab('form');
}

function setBillCombo(billId) {
    cmbBill.value = "";
    payment.bill_id = billId;

    for (var i = 0; i < cmbBill.options.length; i++) {
        if (cmbBill.options[i].value !== "") {
            var b = JSON.parse(cmbBill.options[i].value);
            if (b.bill_id == billId) {
                cmbBill.selectedIndex = i;
                cmbBill.style.border = valid;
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
   By Bill filter
   ========================= */

function btnLoadByBillMC() {
    if (cmbBill.value === "") {
        swal({title: "Select Bill", text: "Select a bill to view its payments.", icon: "warning"});
        return;
    }
    var b = JSON.parse(cmbBill.value);
    var billId = b.bill_id;

    var list = httpRequest("/payment/bybill/" + billId, "GET") || [];

    // show results in table quickly (without pagination)
    changeTab('table');
    clearSelection(tblPayment);
    fillTable('tblPayment', list, fillForm, btnDeleteFromRow, viewItem);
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
    var formattab = tblPayment.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Payments : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
