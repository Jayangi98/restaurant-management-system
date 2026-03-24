window.addEventListener("load", initialize);

var privilages;

var bill, oldbill;
var bills = [];
var orders = [];

var valid, invalid, initial, updated, active;
var activepage = 1;
var activerowno = "";

function initialize() {

    btnAdd.addEventListener("click", btnAddMC);
    btnUpdate.addEventListener("click", btnUpdateMC);
    btnDelete.addEventListener("click", btnDeleteMC);


    txtSearchName.addEventListener("keyup", btnSearchMC);

    privilages = httpRequest("../privilage?module=BILLING", "GET");

    valid = "2px solid green";
    invalid = "2px solid red";
    initial = "2px solid #d6d6c2";
    updated = "2px solid #ff9900";
    active = "#ff9900";

    loadOrders();
    loadView();
    loadForm();
    changeTab('form');
}

function loadOrders() {
    // Orders list endpoint you already have
    orders = httpRequest("/orders/list", "GET");
    if (!orders) orders = [];

    // show order_id in dropdown
    // if you want nicer label later (table no / customer name) tell me Orders fields
    fillCombo(cmbOrder, "Select Order", orders, "order_id", "");
}

function loadView() {
    txtSearchName.value = "";
    activerowno = "";
    activepage = 1;
    loadTable(1, cmbPageSize.value, "&searchtext=");
}

function loadTable(page, size, query) {
    page = page - 1;
    bills = [];

    var data = httpRequest("/bill/findAll?page=" + page + "&size=" + size + query, "GET");
    if (data && data.content !== undefined) bills = data.content;

    createPagination('pagination', data.totalPages, data.number + 1, paginate);
    fillTable('tblBill', bills, fillForm, btnDeleteFromRow, viewItem);
    clearSelection(tblBill);

    if (activerowno !== "") selectRow(tblBill, activerowno, active);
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
    bill = {};
    oldbill = null;


    txtCreatedAt.value=getCurrentDateTimeISO();
    txtCreatedAt.value = bill.created_at.replace("T", " ");
    txtCreatedAt.disabled = true;

    cmbOrder.value = "";
    txtSubTotal.value = "";
    txtDiscount.value = "0.00";
    txtTax.value = "0.00";
    txtService.value = "0.00";
    txtGrandTotal.value = "";

    setStyle(initial);
    disableButtons(false, true, true);
}

function getCurrentDateTimeISO() {
    const d = new Date();
    return d.toISOString().substring(0, 19);
}
function printReceipt() {

    if (!bill || !bill.bill_id) {
        swal("Select a bill", "Please select a bill to print receipt", "warning");
        return;
    }

    const win = window.open("", "_blank");

    const html = `
    <html>
    <head>
        <title>Bill Receipt</title>
        <style>
            body { font-family: monospace; }
            h2 { text-align: center; }
            table { width: 100%; border-collapse: collapse; }
            td { padding: 4px; }
            .right { text-align: right; }
            hr { border: 1px dashed #000; }
        </style>
    </head>
    <body>

        <h2>IndianVibz Restaurant</h2>
        <p>
            Bill No : ${bill.bill_id}<br>
            Order No: ${bill.order_id.order_id}<br>
            Date    : ${bill.created_at}
        </p>

        <hr>

        <table>
            <tr><td>Sub Total</td><td class="right">${bill.sub_total}</td></tr>
            <tr><td>Discount</td><td class="right">${bill.discount_amount}</td></tr>
            <tr><td>Tax</td><td class="right">${bill.tax_amount}</td></tr>
            <tr><td>Service</td><td class="right">${bill.service_charge}</td></tr>
            <tr><td><b>Grand Total</b></td><td class="right"><b>${bill.grand_total}</b></td></tr>
        </table>

        <hr>
        <p style="text-align:center">
            Thank you!<br>
            Visit Again 🙏
        </p>

        <script>
            window.print();
        </script>
    </body>
    </html>
    `;

    win.document.write(html);
    win.document.close();
}


function setStyle(style) {
    cmbOrder.style.border = style;
    txtSubTotal.style.border = style;
    txtDiscount.style.border = style;
    txtTax.style.border = style;
    txtService.style.border = style;
}

/*function cmbOrderCH() {
    if (cmbOrder.value !== "") {
        bill.order_id = JSON.parse(cmbOrder.value); // ManyToOne expects object
        cmbOrder.style.border = valid;
    } else {
        bill.order_id = null;
        cmbOrder.style.border = invalid;
    }
}*/
function cmbOrderCH() {
    if (cmbOrder.value === "") {
        bill.order_id = null;
        cmbOrder.style.border = invalid;
        return;
    }

    bill.order_id = JSON.parse(cmbOrder.value);
    cmbOrder.style.border = valid;





    loadAndCalculateBill(bill.order_id.order_id);
}

function loadAndCalculateBill(orderId){
    // you must have an endpoint like: /orderitem/byorder/{id}
    // or /orders/get/{id} that returns items
    const items = httpRequest("/orderitem/byorder/" + orderId, "GET") || [];

    let subTotal = 0;
    items.forEach(it=>{
        const qty = parseFloat(it.qty || 0);
        const price = parseFloat(it.menuitem_id?.price || it.unit_price || 0);
        subTotal += qty * price;
    });

    txtSubTotal.value = subTotal.toFixed(2);

    // default values (you can change rules)
    txtDiscount.value = "0.00";
    txtTax.value = (subTotal * 0.00).toFixed(2);       // example tax 0%
    txtService.value = (subTotal * 0.00).toFixed(2);   // example service 0%

    recalcTotals(); // this will update grand total + bill object
}

function parseMoney(v) {
    var n = parseFloat(v);
    if (isNaN(n)) return null;
    return n;
}

function recalcTotals() {
    var sub = parseMoney(txtSubTotal.value);
    var dis = parseMoney(txtDiscount.value);
    var tax = parseMoney(txtTax.value);
    var ser = parseMoney(txtService.value);

    // validations
    if (sub !== null && sub >= 0) { bill.sub_total = sub.toFixed(2); txtSubTotal.style.border = valid; }
    else { bill.sub_total = null; txtSubTotal.style.border = invalid; }

    if (dis !== null && dis >= 0) { bill.discount_amount = dis.toFixed(2); txtDiscount.style.border = valid; }
    else { bill.discount_amount = null; txtDiscount.style.border = invalid; }

    if (tax !== null && tax >= 0) { bill.tax_amount = tax.toFixed(2); txtTax.style.border = valid; }
    else { bill.tax_amount = null; txtTax.style.border = invalid; }

    if (ser !== null && ser >= 0) { bill.service_charge = ser.toFixed(2); txtService.style.border = valid; }
    else { bill.service_charge = null; txtService.style.border = invalid; }

    // compute grand total only if all are valid
    if (sub !== null && dis !== null && tax !== null && ser !== null) {
        var grand = (sub - dis) + tax + ser;
        if (grand < 0) grand = 0;
        bill.grand_total = grand.toFixed(2);
        txtGrandTotal.value = bill.grand_total;
    } else {
        bill.grand_total = null;
        txtGrandTotal.value = "";
    }
}

function getErrors() {
    var errors = "";
    if (bill.order_id == null) errors += "\nOrder not selected";
    if (bill.sub_total == null) errors += "\nSub total invalid";
    if (bill.discount_amount == null) errors += "\nDiscount invalid";
    if (bill.tax_amount == null) errors += "\nTax invalid";
    if (bill.service_charge == null) errors += "\nService charge invalid";
    if (bill.grand_total == null) errors += "\nGrand total invalid";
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

    recalcTotals();

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    swal({
        title: "Add Bill?",
        text: "\nOrder: " + bill.order_id.order_id +
            "\nGrand Total: " + bill.grand_total,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/bill", "POST", bill);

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

    if (!oldbill) {
        swal({title: "Select a record", text: "Choose a bill from table to update.", icon: "warning"});
        return;
    }

    recalcTotals();

    var errors = getErrors();
    if (errors !== "") {
        swal({title: "Validation Errors", text: errors, icon: "error", button: true});
        return;
    }

    swal({
        title: "Update Bill?",
        text: "\nBill ID: " + bill.bill_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/bill", "PUT", bill);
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

    if (!oldbill) {
        swal({title: "Select a record", text: "Choose a bill from table to delete.", icon: "warning"});
        return;
    }

    swal({
        title: "Delete Bill?",
        text: "\nBill ID: " + bill.bill_id,
        icon: "warning",
        buttons: true,
        dangerMode: true
    }).then((ok) => {
        if (!ok) return;

        var response = httpRequest("/bill", "DELETE", bill);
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
    clearSelection(tblBill);
    selectRow(tblBill, activerowno, active);

    bill = JSON.parse(JSON.stringify(ob));
    oldbill = JSON.parse(JSON.stringify(ob));


    txtCreatedAt.value = bill.created_at || "";

    // Order combo expects JSON object; match by order_id
    setOrderCombo(bill.order_id.order_id);

    txtSubTotal.value = bill.sub_total || "";
    txtDiscount.value = bill.discount_amount || "0.00";
    txtTax.value = bill.tax_amount || "0.00";
    txtService.value = bill.service_charge || "0.00";
    txtGrandTotal.value = bill.grand_total || "";

    setStyle(valid);
    disableButtons(true, false, false);
    changeTab('form');
}

function setOrderCombo(orderId) {
    cmbOrder.value = "";

    for (var i = 0; i < cmbOrder.options.length; i++) {
        if (cmbOrder.options[i].value !== "") {
            var o = JSON.parse(cmbOrder.options[i].value);
            if (o.order_id == orderId) {
                cmbOrder.selectedIndex = i;
                cmbOrder.style.border = valid;
                bill.order_id = o;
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
    var formattab = tblBill.outerHTML;

    newwindow.document.write("" +
        "<html>" +
        "<head><style type='text/css'>.google-visualization-table-th{ text-align:left;} .modifybutton{display:none} .isort{display:none}</style>" +
        "<link rel='stylesheet' href='../plugin/bootstrap/css/bootstrap.min.css'/></head>" +
        "<body><div style='margin-top:150px;'> <h1>Bills : </h1></div>" +
        "<div>" + formattab + "</div>" +
        "</body></html>"
    );

    setTimeout(function () { newwindow.print(); newwindow.close(); }, 100);
}

function printReceipt() {

    if (!bill || !bill.order_id || !bill.order_id.order_id) {
        swal("Select a Bill/Order", "Please select a bill (or order) first", "warning");
        return;
    }

    const orderId = bill.order_id.order_id;

    // ✅ fetch items for this order
    let items = httpRequest("/orderitem/byorder/" + orderId, "GET");
    if (!items) items = [];

    // build rows
    let itemRows = "";
    let calcSubTotal = 0;

    items.forEach(it => {
        // adjust field names to your model:
        const name = it.menuitem_id ? it.menuitem_id.name : (it.menuItem ? it.menuItem.name : "Item");
        const qty = it.qty || 0;
        const price = parseFloat(it.unit_price || it.price || 0);
        const lineTotal = qty * price;

        calcSubTotal += lineTotal;

        itemRows += `
          <tr>
            <td>${name}</td>
            <td class="right">${qty}</td>
            <td class="right">${price.toFixed(2)}</td>
            <td class="right">${lineTotal.toFixed(2)}</td>
          </tr>`;
    });

    // ✅ if you want auto-fill subtotal from items
    // bill.sub_total = calcSubTotal.toFixed(2);

    const win = window.open("", "_blank");

    const html = `
    <html>
    <head>
        <title>Bill Receipt</title>
        <style>
            body { font-family: monospace; }
            h2 { text-align: center; margin: 0; }
            table { width: 100%; border-collapse: collapse; }
            td, th { padding: 4px; font-size: 13px; }
            .right { text-align: right; }
            hr { border: 1px dashed #000; }
        </style>
    </head>
    <body>
        <h2>IndianVibz Restaurant</h2>
        <p>
            Bill No : ${bill.bill_id || ""}<br>
            Order No: ${orderId}<br>
            Date    : ${bill.created_at || ""}
        </p>

        <hr>

        <table>
            <thead>
                <tr>
                    <th style="text-align:left">Item</th>
                    <th class="right">Qty</th>
                    <th class="right">Price</th>
                    <th class="right">Total</th>
                </tr>
            </thead>
            <tbody>
                ${itemRows || `<tr><td colspan="4">No items found</td></tr>`}
            </tbody>
        </table>

        <hr>

        <table>
            <tr><td>Sub Total</td><td class="right">${bill.sub_total || calcSubTotal.toFixed(2)}</td></tr>
            <tr><td>Discount</td><td class="right">${bill.discount_amount || "0.00"}</td></tr>
            <tr><td>Tax</td><td class="right">${bill.tax_amount || "0.00"}</td></tr>
            <tr><td>Service</td><td class="right">${bill.service_charge || "0.00"}</td></tr>
            <tr><td><b>Grand Total</b></td><td class="right"><b>${bill.grand_total || ""}</b></td></tr>
        </table>

        <hr>
        <p style="text-align:center">
            Thank you! Visit Again 🙏
        </p>

        <script>window.print();</script>
    </body>
    </html>
    `;

    win.document.write(html);
    win.document.close();
}

