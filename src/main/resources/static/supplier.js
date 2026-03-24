window.addEventListener("load", initialize);

var privilages;

var supplier;
var oldsupplier;
var suppliers = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";
var addvalue = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnClear.addEventListener("click", btnClearMC);
    btnUpdate.addEventListener("click", btnUpdateMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=SUPPLIER", "GET");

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
    txtSearchName.style.background = "";

    activerowno = "";
    activepage = 1;

    var query = "&searchtext=";
    loadTable(1, cmbPageSize.value, query);
}

function loadTable(page, size, query) {
    page = page - 1;
    suppliers = [];

    var data = httpRequest("/supplier/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) suppliers = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblSupplier', suppliers, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblSupplier);

    if (activerowno !== "") selectRow(tblSupplier, activerowno, active);
}

function paginate(page) {
    var ok;

    if (oldsupplier == null) ok = true;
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

    supplier = {};
    oldsupplier = null;

    txtSupplierId.value = "";
    txtSupplierName.value = "";
    txtPhone.value = "";
    txtEmail.value = "";
    txtAddress.value = "";

    supplier.supplier_id = null;
    supplier.supplier_name = null;
    supplier.phone = null;
    supplier.email = null;
    supplier.address = null;

    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    txtSupplierName.style.border = style;
    txtPhone.style.border = style;
    txtEmail.style.border = style;
    txtAddress.style.border = style;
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

    if (!privilages.update) {
        $(".buttonup").prop('disabled', true).css('cursor', 'not-allowed');
    } else {
        $(".buttonup").removeAttr("disabled").css('cursor', 'pointer');
    }

    if (!privilages.delete) {
        $(".buttondel").prop('disabled', true).css('cursor', 'not-allowed');
    } else {
        $(".buttondel").removeAttr("disabled").css('cursor', 'pointer');
    }
}

function getErrors() {

    var errors = "";
    addvalue = "";

    if (supplier.supplier_name == null)
        errors += "\nSupplier Name not entered";
    else addvalue = 1;

    if (supplier.phone == null)
        errors += "\nPhone not entered (10 digits starting with 0)";
    else addvalue = 1;

    return errors;
}

function btnAddMC() {

    if (getErrors() === "") {

        swal({
            title: "Add Supplier?",
            text:
                "\nName : " + supplier.supplier_name +
                "\nPhone : " + supplier.phone +
                "\nEmail : " + (supplier.email == null ? "" : supplier.email) +
                "\nAddress : " + (supplier.address == null ? "" : supplier.address),
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => {
            if (ok) {
                var response = httpRequest("/supplier", "POST", supplier);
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

    if (oldsupplier == null) filldata(ob);
    else {
        swal({ title: "Discard form changes?", icon: "warning", buttons: true, dangerMode: true })
            .then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblSupplier);
    selectRow(tblSupplier, activerowno, active);

    supplier = JSON.parse(JSON.stringify(ob));
    oldsupplier = JSON.parse(JSON.stringify(ob));

    txtSupplierId.value = supplier.supplier_id;
    txtSupplierName.value = supplier.supplier_name;
    txtPhone.value = supplier.phone;
    txtEmail.value = supplier.email == null ? "" : supplier.email;
    txtAddress.value = supplier.address == null ? "" : supplier.address;

    disableButtons(true, false, false);
    setStyle(valid);
    changeTab('form');
}

function getUpdates() {

    var updates = "";

    if (supplier && oldsupplier) {
        if (supplier.supplier_name !== oldsupplier.supplier_name) updates += "\nName changed";
        if (supplier.phone !== oldsupplier.phone) updates += "\nPhone changed";
        if ((supplier.email || "") !== (oldsupplier.email || "")) updates += "\nEmail changed";
        if ((supplier.address || "") !== (oldsupplier.address || "")) updates += "\nAddress changed";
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
        title: "Update Supplier?",
        text: "\n" + updates,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/supplier", "PUT", supplier);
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

    supplier = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Delete Supplier?",
        text: "\nSupplier: " + supplier.supplier_name + "\nPhone: " + supplier.phone,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/supplier", "DELETE", supplier);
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
    if (oldsupplier == null && addvalue === "") loadForm();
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
    var formattab = tblSupplier.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Supplier List : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );
    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}

