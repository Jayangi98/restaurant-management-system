window.addEventListener("load", initialize);

var customer;
var oldCustomer;
var customers = [];
var privilages;

var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnClear.addEventListener("click", btnClearMC);
    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=CUSTOMER", "GET");

    loadView();
    loadForm();
    changeTab('form');
}

function loadView() {
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadForm() {

    customer = {};
    oldCustomer = null;

    var next = httpRequest("/customer/nextnumber", "GET");
    txtCustomerCode.value = next.customercode;
    customer.customercode = next.customercode;

    txtFullName.value = "";
    txtPhone.value = "";
    txtEmail.value = "";

    disableButtons(false, true);
}

function loadTable(page, size, query) {

    page = page - 1;
    var data = httpRequest("/customer/findAll?page=" + page + "&size=" + size + query, "GET");

    customers = data.content;

    createPagination("pagination", data.totalPages, data.number + 1, paginate);
    fillTable("tblCustomer", customers, fillForm, btnDeleteMC);
}

function paginate(page) {
    activepage = page;
    loadSearchedTable();
}

function getErrors() {
    var errors = "";
    if (!customer.full_name) errors += "\nFull name required";
    if (!customer.phone) errors += "\nPhone required";
    return errors;
}

function btnAddMC() {

    if (getErrors() === "") {

        swal({
            title: "Add Customer?",
            text: customer.full_name,
            icon: "warning",
            buttons: true
        }).then(ok => {
            if (ok) {
                var res = httpRequest("/customer", "POST", customer);
                if (res === "0") {
                    swal("Saved!", "", "success");
                    loadSearchedTable();
                    loadForm();
                } else swal("Error", res, "error");
            }
        });

    } else swal("Validation Errors", getErrors(), "error");
}

function fillForm(ob, rowno) {

    activerowno = rowno;
    customer = JSON.parse(JSON.stringify(ob));
    oldCustomer = JSON.parse(JSON.stringify(ob));

    txtCustomerCode.value = customer.customercode;
    txtFullName.value = customer.full_name;
    txtPhone.value = customer.phone;
    txtEmail.value = customer.email || "";

    disableButtons(true, false);
    changeTab('form');
}

function btnUpdateMC() {

    swal({
        title: "Update Customer?",
        icon: "warning",
        buttons: true
    }).then(ok => {
        if (ok) {
            var res = httpRequest("/customer", "PUT", customer);
            if (res === "0") {
                swal("Updated!", "", "success");
                loadSearchedTable();
                loadForm();
            } else swal("Error", res, "error");
        }
    });
}

function btnDeleteMC(ob) {

    swal({
        title: "Deactivate Customer?",
        text: ob.full_name,
        icon: "warning",
        buttons: true
    }).then(ok => {
        if (ok) {
            var res = httpRequest("/customer", "DELETE", ob);
            if (res === "0") {
                swal("Deleted!", "", "success");
                loadSearchedTable();
                loadForm();
            } else swal("Error", res, "error");
        }
    });
}

function btnClearMC() {
    loadForm();
}

function loadSearchedTable() {
    var q = txtSearchName.value ? "&searchtext=" + txtSearchName.value : "&searchtext=";
    loadTable(activepage, cmbPageSize.value, q);
}

function btnSearchMC() {
    activepage = 1;
    loadSearchedTable();
}

function disableButtons(add, upd) {

    btnAdd.disabled = add || !privilages.add;
    btnUpdate.disabled = upd || !privilages.update;

    $(".buttondel").prop("disabled", !privilages.delete);
}
