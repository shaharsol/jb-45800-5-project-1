const getExpenses = () => JSON.parse(localStorage.getItem("expenses")) || [];

const saveToStorage = (expenses) => {
    localStorage.setItem("expenses", JSON.stringify(expenses));
};

const updateFilterInputs = () => {
    let type = document.getElementById("filterType").value;

    document.getElementById("yearInput").classList.add("hidden");
    document.getElementById("monthInput").classList.add("hidden");
    document.getElementById("dayInput").classList.add("hidden");
    document.getElementById("amountInput").classList.add("hidden");

    if(type === "year")
        document.getElementById("yearInput").classList.remove("hidden");

    if(type === "month")
        document.getElementById("monthInput").classList.remove("hidden");

    if(type === "day")
        document.getElementById("dayInput").classList.remove("hidden");

    if(type === "amount")
        document.getElementById("amountInput").classList.remove("hidden");
};

const toggleOther = () => {
    let category = document.getElementById("category");
    let otherContainer = document.getElementById("otherContainer");
    let textarea = document.getElementById("otherDescription");

    if(!category || !otherContainer || !textarea) return;

    if(category.value === "Other"){
        otherContainer.classList.remove("hidden");
        textarea.setAttribute("required", "true");
    } else {
        otherContainer.classList.add("hidden");
        textarea.removeAttribute("required");
        textarea.value = "";
    }
};

const saveExpense = (event) => {
    event.preventDefault();

    let expenses = getExpenses();

    let title = document.getElementById("title")?.value.trim();
    let amount = document.getElementById("amount")?.value;
    let date = document.getElementById("date")?.value;
    let category = document.getElementById("category")?.value;
    let editIndex = document.getElementById("editIndex")?.value;
    let otherDescription = document.getElementById("otherDescription")?.value.trim();

    if(!title || !amount || !date || !category) return;

    if(Number(amount) < 0 || Number(amount) > 100000){
        alert("Amount must be between 0 and 100000");
        return;
    }

    let today = new Date().toISOString().split("T")[0];
    if(date > today){
        alert("Future dates are not allowed");
        return;
    }

    if(category === "Other"){
        if(!otherDescription){
            alert("Please describe the 'Other' category");
            return;
        }
        category = "Other - " + otherDescription;
    }

    let expenseObject = {title, amount, date, category};

    if(editIndex === ""){
        expenses.push(expenseObject);
    } else {
        expenses[editIndex] = expenseObject;
        document.getElementById("editIndex").value = "";
    }

    saveToStorage(expenses);
    displayExpenses();
    document.getElementById("expenseForm").reset();
    toggleOther();
};

const displayExpenses = () => {
    let table = document.getElementById("expenseTable");
    if(!table) return;

    let expenses = getExpenses();
    table.innerHTML = "";

    expenses.forEach((exp,index)=>{
        table.innerHTML += `
        <tr class="border-b">
            <td class="p-2">${exp.title}</td>
            <td>${exp.amount}</td>
            <td>${exp.date}</td>
            <td>${exp.category}</td>
            <td>
                <button class="action-btn edit-btn" onclick="editExpense(${index})">Edit</button>
                <button class="action-btn delete-btn" onclick="deleteExpense(${index})">Delete</button>
            </td>
        </tr>`;
    });
};

const deleteExpense = (index) => {
    let expenses = getExpenses();
    expenses.splice(index,1);
    saveToStorage(expenses);
    displayExpenses();
};

const editExpense = (index) => {
    let exp = getExpenses()[index];

    document.getElementById("title").value = exp.title;
    document.getElementById("amount").value = exp.amount;
    document.getElementById("date").value = exp.date;

    if(exp.category.startsWith("Other - ")){
        document.getElementById("category").value = "Other";
        toggleOther();
        document.getElementById("otherDescription").value =
            exp.category.replace("Other - ","");
    } else {
        document.getElementById("category").value = exp.category;
        toggleOther();
    }

    document.getElementById("editIndex").value = index;
};

const applyFilter = () => {
    let type = document.getElementById("filterType").value;
    let expenses = getExpenses();
    let result = [];

    if(type === "year"){
        let year = document.getElementById("yearValue").value;
        if(!year) return;

        let fromDate = new Date(year, 0, 1); // Jan 1 of that year

        result = expenses.filter(e => new Date(e.date) >= fromDate);
    }

    else if(type === "month"){
        let month = document.getElementById("monthValue").value;
        let year = document.getElementById("monthYearValue").value;

        if(!month || !year) return;

        let fromDate = new Date(year, month - 1, 1);

        result = expenses.filter(e => new Date(e.date) >= fromDate);
    }

    else if(type === "day"){
        let fullDate = document.getElementById("dayValue").value;
        if(!fullDate) return;

        let fromDate = new Date(fullDate);

        result = expenses.filter(e => new Date(e.date) >= fromDate);
    }

    else if(type === "amount"){
        let amount = document.getElementById("amountValue").value;
        if(!amount) return;

        result = expenses.filter(e => Number(e.amount) > Number(amount));
    }

    let table = document.getElementById("filteredTable");
    table.innerHTML="";

    result.forEach(e=>{
        table.innerHTML+=`
        <tr>
            <td>${e.title}</td>
            <td>${e.amount}</td>
            <td>${e.date}</td>
            <td>${e.category}</td>
        </tr>`;
    });
};

const loadCharts = () => {
    if(typeof Chart === "undefined") return;

    let expenses = getExpenses();
    let categoryTotals = {};
    let dateTotals = {};

    expenses.forEach(e=>{
        categoryTotals[e.category] = (categoryTotals[e.category] || 0) + Number(e.amount);
        let monthYear = e.date.substring(5,7) + "/" + e.date.substring(0,4);
        dateTotals[monthYear] = (dateTotals[monthYear] || 0) + Number(e.amount);
    });

    if(document.getElementById("pieChart")){
        new Chart(document.getElementById("pieChart"),{
            type:'pie',
            data:{ labels:Object.keys(categoryTotals),
                   datasets:[{ data:Object.values(categoryTotals) }] }
        });
    }

    if(document.getElementById("barChart")){
        new Chart(document.getElementById("barChart"),{
            type:'bar',
            data:{ labels:Object.keys(dateTotals),
                   datasets:[{ label:"Total Expenses",
                               data:Object.values(dateTotals) }] }
        });
    }
};

const exportCSV = () => {
    let expenses = getExpenses();
    let csv = "Title,Amount,Date,Category\n";

    expenses.forEach(e=>{
        csv += `${e.title},${e.amount},${e.date},${e.category}\n`;
    });

    let blob = new Blob([csv], {type:"text/csv"});
    let link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "expenses.csv";
    link.click();
};

const exportPDF = () => {
    if(typeof window.jspdf === "undefined") return;

    const { jsPDF } = window.jspdf;
    let doc = new jsPDF();
    doc.text("Expense Report",10,10);

    let y=20;
    getExpenses().forEach(e=>{
        doc.text(`${e.title} - ${e.amount} - ${e.date} - ${e.category}`,10,y);
        y+=10;
    });

    doc.save("expenses.pdf");
};

document.addEventListener("DOMContentLoaded", () => {
    let form = document.getElementById("expenseForm");
    if(form){
        form.addEventListener("submit", saveExpense);

        let today = new Date().toISOString().split("T")[0];
        document.getElementById("date").setAttribute("max", today);

        document.getElementById("category")
            .addEventListener("change", toggleOther);

        displayExpenses();
    }

    loadCharts();
});