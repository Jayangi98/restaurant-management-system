window.addEventListener("load", initialize);

function initialize(){
    // default range = this month
    setDefaultDates();

    btnLoad.addEventListener("click", loadReport);

    // auto load
    loadReport();
}

function setDefaultDates(){
    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth()+1).padStart(2,'0');

    // first day of month
    dteFrom.value = `${yyyy}-${mm}-01`;

    // last day of month
    const last = new Date(yyyy, now.getMonth()+1, 0);
    const dd = String(last.getDate()).padStart(2,'0');
    dteTo.value = `${yyyy}-${mm}-${dd}`;
}

function money(v){
    if(v === null || v === undefined) return "0.00";
    return parseFloat(v).toFixed(2);
}

function loadReport(){
    const from = dteFrom.value;
    const to = dteTo.value;

    if(!from || !to){
        swal({title:"Select dates", icon:"warning"});
        return;
    }
    if(from > to){
        swal({title:"Invalid range", text:"From date must be <= To date", icon:"error"});
        return;
    }

    lblRange.innerText = `${from}  to  ${to}`;

    // 1) summary
    const sum = httpRequest(`/report/bill/summary?from=${from}&to=${to}`,"GET");
    if(sum){
        kpiCount.innerText = sum.count ?? 0;
        kpiTotal.innerText = money(sum.total);
        kpiAvg.innerText = money(sum.avg);
    }else{
        kpiCount.innerText = "0";
        kpiTotal.innerText = "0.00";
        kpiAvg.innerText = "0.00";
    }

    // 2) daily
    const daily = httpRequest(`/report/bill/daily?from=${from}&to=${to}`,"GET") || [];
    const dbody = document.querySelector("#tblDaily tbody");
    dbody.innerHTML = "";

    daily.forEach(r=>{
        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${r.day}</td>`+
            `<td class="text-right">${r.count}</td>`+
            `<td class="text-right">${money(r.total)}</td>`;
        dbody.appendChild(tr);
    });

    // 3) bills list
    const bills = httpRequest(`/report/bill/list?from=${from}&to=${to}`,"GET") || [];
    const bbody = document.querySelector("#tblBills tbody");
    bbody.innerHTML = "";

    bills.forEach(b=>{
        const tr = document.createElement("tr");
        tr.innerHTML =
            `<td>${b.bill_id ?? ""}</td>`+
            `<td>${(b.order_id && b.order_id.order_id) ? b.order_id.order_id : ""}</td>`+
            `<td class="text-right">${money(b.sub_total)}</td>`+
            `<td class="text-right">${money(b.discount_amount)}</td>`+
            `<td class="text-right">${money(b.tax_amount)}</td>`+
            `<td class="text-right">${money(b.service_charge)}</td>`+
            `<td class="text-right"><b>${money(b.grand_total)}</b></td>`+
            `<td>${b.created_at ?? ""}</td>`;
        bbody.appendChild(tr);
    });
}

function printReport(){
    window.print();
}
