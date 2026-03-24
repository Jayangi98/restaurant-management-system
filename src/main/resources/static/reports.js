window.addEventListener("load", initialize);

function initialize() {
    setDefaultDates();
    btnLoad.addEventListener("click", loadReport);
    loadReport();
}

function setDefaultDates() {
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');

    dteFrom.value = `${yyyy}-${mm}-01`;

    const last = new Date(yyyy, now.getMonth() + 1, 0);
    const dd = String(last.getDate()).padStart(2, '0');
    dteTo.value = `${yyyy}-${mm}-${dd}`;
}

function money(v) {
    const n = parseFloat(v);
    if (isNaN(n)) return "0.00";
    return n.toFixed(2);
}

/** created_at comes like:
 *  2026-01-29T13:59:16  OR  2026-01-29 13:59:16
 */
function parseCreatedAt(created_at) {
    if (!created_at) return null;
    // normalize to ISO
    const iso = created_at.includes("T") ? created_at : created_at.replace(" ", "T");
    const d = new Date(iso);
    return isNaN(d.getTime()) ? null : d;
}

function formatDateOnly(d) {
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
}

function formatDateTime(d) {
    // 2026-01-29 13:59:16
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const hh = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function loadReport() {
    const from = dteFrom.value;
    const to = dteTo.value;

    if (!from || !to) {
        swal({ title: "Select dates", icon: "warning" });
        return;
    }
    if (from > to) {
        swal({ title: "Invalid range", text: "From date must be <= To date", icon: "error" });
        return;
    }

    lblRange.innerText = `${from} to ${to}`;

    // ✅ Load ALL bills from your existing endpoint
    let allBills = [];
    try {
        allBills = httpRequest("/bill/list", "GET") || [];
    } catch (e) {
        console.error(e);
        swal({ title: "Report Error", text: "Cannot load /bill/list. Check backend.", icon: "error" });
        return;
    }

    // Convert date range to Date objects (inclusive)
    const fromD = new Date(from + "T00:00:00");
    const toD = new Date(to + "T23:59:59");

    // Filter bills by created_at within range
    const bills = allBills.filter(b => {
        const d = parseCreatedAt(b.created_at);
        if (!d) return false;
        return d >= fromD && d <= toD;
    });

    // ===== KPI =====
    const count = bills.length;
    let total = 0;
    bills.forEach(b => total += parseFloat(b.grand_total || 0));
    const avg = (count > 0) ? (total / count) : 0;

    kpiCount.innerText = count;
    kpiTotal.innerText = money(total);
    kpiAvg.innerText = money(avg);

    // ===== Daily Totals =====
    const dailyMap = {}; // day -> {count,total}
    bills.forEach(b => {
        const d = parseCreatedAt(b.created_at);
        const day = formatDateOnly(d);
        if (!dailyMap[day]) dailyMap[day] = { count: 0, total: 0 };
        dailyMap[day].count += 1;
        dailyMap[day].total += parseFloat(b.grand_total || 0);
    });

    // Sort days ascending
    const days = Object.keys(dailyMap).sort();

    const dbody = document.querySelector("#tblDaily tbody");
    dbody.innerHTML = "";
    days.forEach(day => {
        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${day}</td>` +
            `<td class="text-right">${dailyMap[day].count}</td>` +
            `<td class="text-right">${money(dailyMap[day].total)}</td>`;
        dbody.appendChild(tr);
    });

    // ===== Bills Table =====
    // Sort by created_at desc (latest first)
    bills.sort((a, b) => {
        const da = parseCreatedAt(a.created_at);
        const db = parseCreatedAt(b.created_at);
        return (db?.getTime() || 0) - (da?.getTime() || 0);
    });

    const bbody = document.querySelector("#tblBills tbody");
    bbody.innerHTML = "";

    bills.forEach(b => {
        const d = parseCreatedAt(b.created_at);
        const createdTxt = d ? formatDateTime(d) : (b.created_at || "");

        const orderId = (b.order_id && b.order_id.order_id) ? b.order_id.order_id : "";

        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${b.bill_id ?? ""}</td>` +
            `<td>${orderId}</td>` +
            `<td class="text-right">${money(b.sub_total)}</td>` +
            `<td class="text-right">${money(b.discount_amount)}</td>` +
            `<td class="text-right">${money(b.tax_amount)}</td>` +
            `<td class="text-right">${money(b.service_charge)}</td>` +
            `<td class="text-right"><b>${money(b.grand_total)}</b></td>` +
            `<td>${createdTxt}</td>`;
        bbody.appendChild(tr);
    });
}

function printReport() {
    window.print();
}
