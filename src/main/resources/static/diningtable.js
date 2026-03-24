window.addEventListener("load", initialize);

// Globals
var privilages;

var diningTable;
var oldDiningTable;
var diningTables = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnClear.addEventListener("click", btnClearMC);
    btnUpdate.addEventListener("click", btnUpdateMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=DININGTABLE", "GET");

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

    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {

    page = page - 1;
    diningTables = [];

    var data = httpRequest("/diningtable/findAll?page=" + page + "&size=" + size + query, "GET");

    if (data && data.content !== undefined) diningTables = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblDiningTable', diningTables, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblDiningTable);

    if (activerowno !== "") selectRow(tblDiningTable, activerowno, active);

    // Mark OUT_OF_SERVICE rows in red, disable delete button
    for (var i = 0; i < diningTables.length; i++) {
        if (diningTables[i].status === "OUT_OF_SERVICE") {
            tblDiningTable.children[1].children[i].style.color = "#f00";
            tblDiningTable.children[1].children[i].style.border = "2px solid red";
            tblDiningTable.children[1].children[i].lastChild.children[1].disabled = true;
            tblDiningTable.children[1].children[i].lastChild.children[1].style.cursor = "not-allowed";
        }
    }
}

function paginate(page) {

    var ok;
    if (oldDiningTable == null) ok = true;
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

    diningTable = new Object();
    oldDiningTable = null;


    diningTable.table_id = null;

    txtTableNo.value = "";
    txtCapacity.value = "";

    // Status enum options (adjust to your DiningTableStatus values)
    var statuses = [
        {name: "FREE"},
        {name: "RESERVED"},
        {name: "OCCUPIED"},
        {name: "OUT_OF_SERVICE"}
    ];

    fillCombo(cmbStatus, "Select Status", statuses, "name", "FREE");
    diningTable.status = "FREE";

    setStyle(initial);
    cmbStatus.style.border = valid;

    disableButtons(false, true, true);
}

function setStyle(style) {

    txtTableNo.style.border = style;
    txtCapacity.style.border = style;
    cmbStatus.style.border = style;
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

    if (!privilages.update) $(".buttonup").prop('disabled', true).css('cursor', 'not-allowed');
    else $(".buttonup").removeAttr("disabled").css('cursor', 'pointer');

    if (!privilages.delete) $(".buttondel").prop('disabled', true).css('cursor', 'not-allowed');
    else $(".buttondel").removeAttr("disabled").css('cursor', 'pointer');
}

function getErrors() {

    var errors = "";
    addvalue = "";

    if (diningTable.table_no == null) errors += "\nTable No not entered";
    else addvalue = 1;

    if (diningTable.capacity == null) errors += "\nCapacity not entered";
    else addvalue = 1;

    if (diningTable.status == null || diningTable.status === "") errors += "\nStatus not selected";
    else addvalue = 1;

    return errors;
}

function btnAddMC() {

    if (getErrors() === "") {

        swal({
            title: "Are you sure to add this table...?",
            text:
                "\nTable No : " + diningTable.table_no +
                "\nCapacity : " + diningTable.capacity +
                "\nStatus : " + diningTable.status,
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => {
            if (ok) {
                var response = httpRequest("/diningtable", "POST", diningTable);
                if (response === "0") {
                    swal({ icon: 'success', title: 'Save Successfully..!', button: false, timer: 1200 });
                    activepage = 1;
                    loadSearchedTable();
                    loadForm();
                    changeTab('table');
                } else {
                    swal({ title: 'Save not Success', icon: "error", text: '\n ' + response, button: true });
                }
            }
        });

    } else {
        swal({ title: "You have following errors", text: "\n" + getErrors(), icon: "error", button: true });
    }
}

function btnClearMC() {

    if (oldDiningTable == null && addvalue === "") loadForm();
    else {
        swal({
            title: "Form has values/updates. Discard?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => { if (ok) loadForm(); });
    }
}

function fillForm(ob, rowno) {

    activerowno = rowno;

    if (oldDiningTable == null) filldata(ob);
    else {
        swal({
            title: "Form has values/updates. Discard?",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblDiningTable);
    selectRow(tblDiningTable, activerowno, active);

    diningTable = JSON.parse(JSON.stringify(ob));
    oldDiningTable = JSON.parse(JSON.stringify(ob));

    txtTableId.value = diningTable.table_id;
    txtTableNo.value = diningTable.table_no;
    txtCapacity.value = diningTable.capacity;

    var statuses = [
        {name: "FREE"},
        {name: "RESERVED"},
        {name: "OCCUPIED"},
        {name: "OUT_OF_SERVICE"}
    ];
    fillCombo(cmbStatus, "Select Status", statuses, "name", diningTable.status);

    disableButtons(true, false, false);
    setStyle(valid);

    if (diningTable.status === "OUT_OF_SERVICE") {
        btnUpdate.setAttribute("disabled", "disabled");
        btnUpdate.style.cursor = "not-allowed";
    }

    changeTab('form');
}

function getUpdates() {

    var updates = "";

    if (diningTable && oldDiningTable) {

        if ((diningTable.table_no || "") !== (oldDiningTable.table_no || "")) updates += "\nTable No changed";
        if ((diningTable.capacity + "") !== (oldDiningTable.capacity + "")) updates += "\nCapacity changed";
        if ((diningTable.status + "") !== (oldDiningTable.status + "")) updates += "\nStatus changed";
    }

    return updates;
}

function btnUpdateMC() {

    var errors = getErrors();

    if (errors === "") {

        var updates = getUpdates();

        if (updates === "") {
            swal({ title: 'Nothing Updated..!', icon: "warning", button: false, timer: 1200 });
        } else {
            swal({
                title: "Are you sure to update this table...?",
                text: "\n" + updates,
                icon: "warning",
                buttons: true,
                dangerMode: true,
            }).then((ok) => {
                if (ok) {
                    var response = httpRequest("/diningtable", "PUT", diningTable);
                    if (response === "0") {
                        swal({ icon: 'success', title: 'Update Successfully..!', button: false, timer: 1200 });
                        loadSearchedTable();
                        loadForm();
                        changeTab('table');
                    } else {
                        swal({ title: "Failed to Update", text: "\n" + response, icon: "error", button: true });
                    }
                }
            });
        }

    } else {
        swal({ title: 'You have errors', icon: "error", text: '\n ' + errors, button: true });
    }
}

function btnDeleteMC(ob) {

    diningTable = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Are you sure to remove this table (OUT_OF_SERVICE)?",
        text:
            "\nTable ID : " + diningTable.table_id +
            "\nTable No : " + diningTable.table_no,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/diningtable", "DELETE", diningTable);
            if (response === "0" || response === 0) {
                swal({ title: "Removed Successfully!", icon: "success", button: false, timer: 1200 });
                loadSearchedTable();
                loadForm();
            } else {
                swal({ title: "Delete Failed", text: "\n\n" + response, icon: "error", button: true });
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

function btnPrintTableMC() {

    var newwindow = window.open();
    var formattab = tblDiningTable.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th {text-align: left;} .modifybutton{display: none} .isort{display: none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top: 150px; '> <h1>Dining Tables : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body>" +
        "</html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}

function viewitem(ob, rowno) {
    fillForm(ob, rowno);
}
