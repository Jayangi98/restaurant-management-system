window.addEventListener("load", initialize);

// Globals
var privilages;
var menucategories = [];
var menuitems = [];

var menuitem;
var oldmenuitem;

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnClear.addEventListener("click", btnClearMC);
    btnUpdate.addEventListener("click", btnUpdateMC);

    txtSearchName.addEventListener("keyup", btnSearchMC);

    // Privileges
    privilages = httpRequest("../privilage?module=MENUITEM", "GET");

    // Load combos
    // NOTE: change endpoint if your category list url is different
    menucategories = httpRequest("/menucategory/list", "GET");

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
    menuitems = [];

    var data = httpRequest("/menuitem/findAll?page=" + page + "&size=" + size + query, "GET");

    if (data && data.content !== undefined) menuitems = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblMenuItem', menuitems, fillForm, btnDeleteMC, viewitem);
    clearSelection(tblMenuItem);

    if (activerowno !== "") selectRow(tblMenuItem, activerowno, active);
}

function paginate(page) {

    var ok;
    if (oldmenuitem == null) {
        ok = true;
    } else {
        if (getErrors() === '' && getUpdates() === '') ok = true;
        else ok = window.confirm("Form has Some Errors or Update Values. Are you sure to discard changes?");
    }

    if (ok) {
        activepage = page;
        activerowno = "";
        loadForm();
        loadSearchedTable();
    }
}

function loadForm() {

    menuitem = new Object();
    oldmenuitem = null;

    // Category combo
    fillCombo(cmbCategory, "Select Category", menucategories, "name", "");

    // Availability combo (default true)
    cmbAvailability.value = "true";
    menuitem.isAvailable = true;
    cmbAvailability.style.border = valid;

    // Next code
    var next = httpRequest("/menuitem/nextnumber", "GET");
    txtItemCode.value = next.itemCode;
    menuitem.itemCode = txtItemCode.value;

    // Clear fields
    txtName.value = "";
    txtBasePrice.value = "";
    txtDescription.value = "";

    setStyle(initial);
    txtItemCode.style.border = valid;

    disableButtons(false, true, true);
}

function setStyle(style) {
    txtItemCode.style.border = style;
    txtName.style.border = style;
    cmbCategory.style.border = style;
    txtBasePrice.style.border = style;
    txtDescription.style.border = style;
    cmbAvailability.style.border = style;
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

    // If isAvailable == false mark red + disable delete button
    for (var i = 0; i < menuitems.length; i++) {
        if (menuitems[i].isAvailable === false) {
            tblMenuItem.children[1].children[i].style.color = "#f00";
            tblMenuItem.children[1].children[i].style.border = "2px solid red";

            // last column modify buttons => disable delete
            if (tblMenuItem.children[1].children[i].lastChild &&
                tblMenuItem.children[1].children[i].lastChild.children &&
                tblMenuItem.children[1].children[i].lastChild.children[1]) {
                tblMenuItem.children[1].children[i].lastChild.children[1].disabled = true;
                tblMenuItem.children[1].children[i].lastChild.children[1].style.cursor = "not-allowed";
            }
        }
    }
}

function getErrors() {

    var errors = "";
    addvalue = "";

    if (menuitem.itemCode == null) errors += "\nItem Code not generated";
    else addvalue = 1;

    if (menuitem.name == null) errors += "\nItem Name not entered";
    else addvalue = 1;

    if (menuitem.category == null) errors += "\nCategory not selected";
    else addvalue = 1;

    if (menuitem.basePrice == null) errors += "\nBase Price not entered / invalid";
    else addvalue = 1;

    if (menuitem.isAvailable == null) errors += "\nAvailability not selected";
    else addvalue = 1;

    return errors;
}

function btnAddMC() {
    if (getErrors() === "") {
        if (txtDescription.value === "") {
            swal({
                title: "Are you sure to continue...?",
                text: "Description is empty (optional).",
                icon: "warning",
                buttons: true,
                dangerMode: true,
            }).then((ok) => { if (ok) savedata(); });
        } else {
            savedata();
        }
    } else {
        swal({
            title: "You have following errors",
            text: "\n" + getErrors(),
            icon: "error",
            button: true,
        });
    }
}

function savedata() {

    swal({
        title: "Are you sure to add following menu item...?",
        text:
            "\nItem Code : " + menuitem.itemCode +
            "\nName : " + menuitem.name +
            "\nCategory : " + (menuitem.category ? menuitem.category.name : "") +
            "\nBase Price : " + menuitem.basePrice +
            "\nAvailable : " + (menuitem.isAvailable ? "Yes" : "No") +
            "\nDescription : " + (menuitem.description ? menuitem.description : ""),
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/menuitem", "POST", menuitem);
            if (response === "0") {
                swal({
                    position: 'center',
                    icon: 'success',
                    title: 'Save Successfully..!',
                    text: '\n',
                    button: false,
                    timer: 1200
                });
                activepage = 1;
                loadSearchedTable();
                loadForm();
                changeTab('table');
            } else {
                swal({
                    title: 'Save not Success... You have following errors',
                    icon: "error",
                    text: '\n ' + response,
                    button: true
                });
            }
        }
    });
}

function btnClearMC() {

    if (oldmenuitem == null && addvalue === "") {
        loadForm();
    } else {
        swal({
            title: "Form has values/updates. Are you sure to discard?",
            text: "\n",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => { if (ok) loadForm(); });
    }
}

function fillForm(ob, rowno) {

    activerowno = rowno;

    if (oldmenuitem == null) {
        filldata(ob);
    } else {
        swal({
            title: "Form has values/updates. Are you sure to discard?",
            text: "\n",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((ok) => { if (ok) filldata(ob); });
    }
}

function filldata(ob) {

    clearSelection(tblMenuItem);
    selectRow(tblMenuItem, activerowno, active);

    menuitem = JSON.parse(JSON.stringify(ob));
    oldmenuitem = JSON.parse(JSON.stringify(ob));

    txtItemCode.value = menuitem.itemCode;
    txtName.value = menuitem.name;
    txtBasePrice.value = menuitem.basePrice;
    txtDescription.value = menuitem.description;

    // Category object
    fillCombo(cmbCategory, "Select Category", menucategories, "name", menuitem.category.name);

    // Availability
    cmbAvailability.value = (menuitem.isAvailable === true) ? "true" : "false";

    disableButtons(true, false, false);
    setStyle(valid);
    txtItemCode.style.border = valid;

    changeTab('form');
}

function getUpdates() {

    var updates = "";

    if (menuitem != null && oldmenuitem != null) {

        if (menuitem.name !== oldmenuitem.name) updates += "\nName changed";
        if (menuitem.basePrice !== oldmenuitem.basePrice) updates += "\nBase Price changed";
        if ((menuitem.description || "") !== (oldmenuitem.description || "")) updates += "\nDescription changed";
        if (menuitem.isAvailable !== oldmenuitem.isAvailable) updates += "\nAvailability changed";

        // Category compare by id or name
        if (menuitem.category && oldmenuitem.category) {
            if (menuitem.category.categoryId !== oldmenuitem.category.categoryId) updates += "\nCategory changed";
        }
    }

    return updates;
}

function btnUpdateMC() {

    var errors = getErrors();

    if (errors === "") {
        var updates = getUpdates();

        if (updates === "") {
            swal({
                title: 'Nothing Updated..!',
                icon: "warning",
                text: '\n',
                button: false,
                timer: 1200
            });
        } else {
            swal({
                title: "Are you sure to update following menu item details...?",
                text: "\n" + updates,
                icon: "warning",
                buttons: true,
                dangerMode: true,
            }).then((ok) => {
                if (ok) {
                    var response = httpRequest("/menuitem", "PUT", menuitem);
                    if (response === "0") {
                        swal({
                            position: 'center',
                            icon: 'success',
                            title: 'Update Successfully..!',
                            text: '\n',
                            button: false,
                            timer: 1200
                        });
                        loadSearchedTable();
                        loadForm();
                        changeTab('table');
                    } else {
                        swal({
                            title: "Failed to Update",
                            text: "\n" + response,
                            icon: "error",
                            button: true
                        });
                    }
                }
            });
        }
    } else {
        swal({
            title: 'You have following errors in your form',
            icon: "error",
            text: '\n ' + errors,
            button: true
        });
    }
}

function btnDeleteMC(ob) {

    menuitem = JSON.parse(JSON.stringify(ob));

    swal({
        title: "Are you sure to delete following menu item...?",
        text: "\n Item Code : " + menuitem.itemCode +
            "\n Item Name : " + menuitem.name,
        icon: "warning",
        buttons: true,
        dangerMode: true,
    }).then((ok) => {
        if (ok) {
            var response = httpRequest("/menuitem", "DELETE", menuitem);
            if (response === "0" || response === 0) {
                swal({
                    title: "Deleted Successfully....!",
                    text: "\n\n Availability set to Not Available",
                    icon: "success",
                    button: false,
                    timer: 1200,
                });
                loadSearchedTable();
                loadForm();
            } else {
                swal({
                    title: "You have following errors....!",
                    text: "\n\n" + response,
                    icon: "error",
                    button: true,
                });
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
    var formattab = tblMenuItem.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th {text-align: left;} .modifybutton{display: none} .isort{display: none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top: 150px; '> <h1>Menu Items : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body>" +
        "</html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}

function viewitem(ob, rowno) {
    // Optional: You can create a separate print view like employee if needed.
    // For now we keep it simple: just fill form.
    fillForm(ob, rowno);
}
