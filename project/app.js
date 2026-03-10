const STORAGE_KEY = "expensesData"
let editIndex = -1

function showPage(pageId) {
    document.getElementById("homePage").style.display = "none"
    document.getElementById("filterPage").style.display = "none"
    document.getElementById("reportsPage").style.display = "none"
    document.getElementById("aboutPage").style.display = "none"

    document.getElementById(pageId).style.display = "block"

    if (pageId === "reportsPage") {
        drawCharts()
    }
}

function getData() {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []
}

function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
}

function syncDataToDOM() {
    const data = getData()
    const tbody = document.getElementById("homeTable")
    let htmlString = ""

    for (const [index, item] of data.entries()) {
        htmlString += `
            <tr>
                <td>${item.category}</td>
                <td>${item.description}</td>
                <td>${item.amount}</td>
                <td>${item.date}</td>
                <td>
                    <button onclick="editExpense(${index})">Edit</button>
                    <button onclick="deleteExpense(${index})">Delete</button>
                </td>
            </tr>
        `
    }

    tbody.innerHTML = htmlString
}

function deleteExpense(index) {
    const data = getData()
    const item = data[index]

    if (confirm(`Are you sure you want to delete this expense?`)) {
        data.splice(index, 1)
        saveData(data)
        syncDataToDOM()
    }
}

function editExpense(index) {
    const data = getData()
    const item = data[index]

    document.getElementById("category").value = item.category
    document.getElementById("description").value = item.description
    document.getElementById("amount").value = item.amount
    document.getElementById("date").value = item.date

    editIndex = index
}

function addExpense(event) {
    event.preventDefault()

    const category = document.getElementById("category").value
    const description = document.getElementById("description").value
    const amount = +document.getElementById("amount").value
    const date = document.getElementById("date").value

    if (!category || !amount || !date) {
        alert("Category, Amount and Date are required")
        return
    }

    if (category === "Other" && !description) {
        alert("Description required when category is Other")
        return
    }

    if (amount <= 0 || amount > 100000) {
        alert("Amount must be positive and not above 100000")
        return
    }

    if (new Date(date) > new Date()) {
        alert("Date cannot be in the future")
        return
    }

    const data = getData()

    if (editIndex === -1) {
        data.push({
            category,
            description,
            amount,
            date
        })
    } else {
        data[editIndex] = {
            category,
            description,
            amount,
            date
        }
        editIndex = -1
    }

    saveData(data)
    syncDataToDOM()

    document.getElementById("expenseForm").reset()
    document.getElementById("category").focus()
}

function applyFilters() {
    const year = document.getElementById("filterYear").value
    const month = document.getElementById("filterMonth").value
    const day = document.getElementById("filterDay").value
    const maxAmount = document.getElementById("maxAmount").value

    const data = getData()
    const tbody = document.getElementById("filterTable")

    let htmlString = ""

    for (const item of data) {
        const d = new Date(item.date)

        if (year && d.getFullYear() != year) continue
        if (month && (d.getMonth() + 1) != month) continue
        if (day && d.getDate() != day) continue
        if (maxAmount && item.amount > maxAmount) continue

        htmlString += `
            <tr>
                <td>${item.category}</td>
                <td>${item.description}</td>
                <td>${item.amount}</td>
                <td>${item.date}</td>
            </tr>
        `
    }

    tbody.innerHTML = htmlString
}

function drawCharts() {
    const data = getData()

    const categoryTotals = {}
    const monthTotals = {}

    for (const item of data) {
        if (!categoryTotals[item.category]) {
            categoryTotals[item.category] = 0
        }

        categoryTotals[item.category] += item.amount

        const monthKey = item.date.slice(0, 7)

        if (!monthTotals[monthKey]) {
            monthTotals[monthKey] = 0
        }

        monthTotals[monthKey] += item.amount
    }

    new Chart(document.getElementById("pieChart"), {
        type: "pie",
        data: {
            labels: Object.keys(categoryTotals),
            datasets: [{
                data: Object.values(categoryTotals)
            }]
        }
    })

    new Chart(document.getElementById("barChart"), {
        type: "bar",
        data: {
            labels: Object.keys(monthTotals),
            datasets: [{
                data: Object.values(monthTotals)
            }]
        }
    })
}

function downloadCSV() {
    const data = getData()
    let csvContent = "Category,Description,Amount,Date\n"

    for (const item of data) {
        csvContent += `${item.category},${item.description},${item.amount},${item.date}\n`
    }

    const blob = new Blob([csvContent], { type: "text/csv" })
    const link = document.createElement("a")
    link.href = URL.createObjectURL(blob)
    link.download = "expenses.csv"
    link.click()
}

function downloadPDF() {
    window.print()
}

syncDataToDOM()