window.addEventListener("load", initialize);

var privilages;

var mc, oldmc;
var mcs = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";



function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnDelete.addEventListener("click", btnDeleteMC);
    btnClear.addEventListener("click", btnClearMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    // change module name if your privilage module key is different
    privilages = httpRequest("../privilage?module=MENUCATEGORY", "GET");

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
    mcs = [];

    var data = httpRequest("/menucategory/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) mcs = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblMenuCategory', mcs, fillForm, btnDeleteFromRow, viewMC);
    clearSelection(tblMenuCategory);

    if (activerowno !== "") selectRow(tblMenuCategory, activerowno, active);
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

    mc = {};
    oldmc = null;


    txtName.value = "";
    cmbIsActive.value = "true";
    txtCreatedAt.value=today.getFullYear()+"-"+month+"-"+date;
    mc.created_at=txtCreatedAt.value;
    txtCreatedAt.disabled = true;
    txtUpdatedAt.value=today.getFullYear()+"-"+month+"-"+date;
    mc.addeddate=txtUpdatedAt.value;
    txtUpdatedAt.disabled = true;



    setStyle(initial);
    disableButtons(false, true, true);
}

function setStyle(style) {
    txtName.style.border = style;
    cmbIsActive.style.border = style;
}

function getErrors() {

    var errors = "";

    if (txtName.value.trim() === "") {
        errors += "\nName is required";
        txtName.style.border = invalid;
    } else {
        txtName.style.border = valid;
        mc.name = txtName.value.trim();
    }

    mc.isActive = (cmbIsActive.value === "true");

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

function getCurrentDateTime() {
    const d = new Date();

    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');

    const hh = String(d.getHours()).padStart(2, '0');
    const min = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');

    return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}
function getCurrentDateTimeISO() {
    const d = new Date();
    const pad = (n) => (n < 10 ? "0" + n : n);

    return d.getFullYear() + "-" +
        pad(d.getMonth() + 1) + "-" +
        pad(d.getDate()) + "T" +
        pad(d.getHours()) + ":" +
        pad(d.getMinutes()) + ":" +
        pad(d.getSeconds());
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


    mc.created_at = getCurrentDateTimeISO();
    mc.updated_at = getCurrentDateTimeISO();

    swal({
        title: "Add Menu Category?",
        text: "\nName: " + mc.name +
            "\nActive: " + mc.isActive +
            "\nCreated At: " + mc.created_at,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/menucategory", "POST", mc);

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

    if (!oldmc) {
        swal({title: "Select a record", text: "Choose a category from table to update.", icon: "warning"});
        return;
    }

    // set updated time in textbox
    txtUpdatedAt.value = getCurrentDateTime();

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    mc.category_id = oldmc.category_id;
    mc.created_at = oldmc.created_at;
    mc.name   = txtName.value;
    mc.isActive = cmbIsActive.value;
    mc.updated_at = getCurrentDateTimeISO();


    swal({
        title: "Update Menu Category?",
        text: "\nCategory ID: " + mc.category_id +
            "\nName: " + mc.name +
            "\nUpdated At: " + mc.updated_at,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/menucategory", "PUT", mc);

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

    if (!oldmc) {
        swal({title: "Select a record", text: "Choose a category from table to deactivate.", icon: "warning"});
        return;
    }

    swal({
        title: "Deactivate Category?",
        text: "\nCategory ID: " + oldmc.category_id + "\nName: " + oldmc.name,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        // Soft delete: set isActive=false
        var delobj = JSON.parse(JSON.stringify(oldmc));
        delobj.isActive = false;

        var response = httpRequest("/menucategory", "DELETE", delobj);

        if (response === "0") {
            swal({icon: "success", title: "Deactivated!", button: false, timer: 1200});
            loadSearchedTable();
            loadForm();
        } else {
            swal({title: "Deactivate Failed", text: response, icon: "error", button: true});
        }
    });
}

/* =========================
   TABLE -> FORM
   ========================= */

function fillForm(ob, rowno) {

    activerowno = rowno;
    clearSelection(tblMenuCategory);
    selectRow(tblMenuCategory, activerowno, active);

    mc = JSON.parse(JSON.stringify(ob));
    oldmc = JSON.parse(JSON.stringify(ob));


    txtName.value = mc.name || "";
    cmbIsActive.value = (mc.isActive ? "true" : "false");
    txtCreatedAt.value = mc.created_at || "";
    txtUpdatedAt.value = mc.updated_at || "";

    setStyle(valid);
    disableButtons(true, false, false);
    changeTab('form');
}

function viewMC(ob, rowno) {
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
    var formattab = tblMenuCategory.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Menu Category</h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}
