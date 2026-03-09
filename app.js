const LOCAL_STORAGE_KEY = 'expenses'
let database = getData()


// STATE
let editIndex = null
let chartInstance = null

// DOM Elements make a DOM OBJECT AND INIT() FUNCTION
const userInputMainForm = document.getElementById('userInputMainForm')
const navBar = document.getElementById('navBar')
const expenseTableBody = document.getElementById('expenseTableBody')
const categoryInput = document.getElementById('category')
const descriptionInput = document.getElementById('description')
const amountInput = document.getElementById('amount')
const dateInput = document.getElementById('date')
const submitFormButton = document.getElementById('submitButton')
const filtersForm = document.getElementById("filtersForm")
const filtersTableBody = document.getElementById("filtersTableBody")
const userFilterSelect = document.getElementById("filterSelect")
const dayFilterSelect = document.getElementById("dayFilter")
const monthFilterSelect = document.getElementById("monthFilter")
const yearFilterSelect = document.getElementById("yearFilter")
const maxAmountFilter = document.getElementById("maxAmountFilter")
const chartMode = document.getElementById("chartMode")
const chartCanvas = document.getElementById("chartCanvas")
const csvButton = document.getElementById("csvButton")
const pdfButton = document.getElementById("pdfButton")


if (dateInput) {
    dateInput.max = new Date().toISOString().split("T")[0]
}

renderNavBar()
renderTable(expenseTableBody, database, true)



function getData() {
    return JSON.parse(localStorage.getItem(LOCAL_STORAGE_KEY)) || []
}
function saveData() {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(database))
}
function expensesPageController(event) {
    event.preventDefault()
    if (!validateExpenseForm()) { return }
    const expense = getUserInput()
    saveExpense(expense)
    saveData()
    renderTable(expenseTableBody, database, true)
    resetForm()
}
if (categoryInput && descriptionInput) {
    categoryInput.addEventListener('change', handleCategoryRequirement)
    handleCategoryRequirement()
}


function getUserInput() {
    const category = categoryInput.value
    const description = descriptionInput.value
    const amount = +amountInput.value
    const date = dateInput.value
    return {
        category,
        description,
        amount,
        date,
    }
}
function renderNavBar() {
    if (!navBar) {
        return
    }
    navBar.innerHTML =
        `<a href="home.html">Home</a>
    <a href="filters.html">Filters</a>
    <a href="charts.html">Charts</a>
    <a href="about.html">About</a>`
}
if (userInputMainForm) {
    userInputMainForm.addEventListener('submit', expensesPageController)
}
function renderTable(tableBody, expenses, showActions = true) {
    if (!tableBody) {
        return
    }
    if (expenses.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="4">No expenses found</td></tr>'
        return
    }
    const expenseTable = expenses.reduce((rowsHTMLSoFar, currentExpense, index) => {
        const currentRowHtml = `<tr>
                <td>${currentExpense.category}</td>
                <td>${currentExpense.description}</td>
                <td>${currentExpense.amount}</td>
                <td>${currentExpense.date}</td>
        ${showActions ?
                `<td><button onclick="editRow(${index})">Edit</button></td>
               <td><button onclick="deleteRowInForm(${index})">Delete</button></td>`
                : ""}
                </tr>`

        return rowsHTMLSoFar + currentRowHtml;
    }, '')
    tableBody.innerHTML = expenseTable
}



function resetForm() {
    if (!userInputMainForm) {
        return
    }
    userInputMainForm.reset()
    handleCategoryRequirement() //enforcing the category rule
    categoryInput.focus()
    if (submitFormButton) {
        submitFormButton.textContent = "Submit"
    }
}
function deleteRowInForm(i) {
    if (confirm("Are you sure you want to delete?")) {
        database.splice(i, 1)
        if (editIndex === i) {
            editIndex = null
            resetForm()
        }
        saveData()
        renderTable(expenseTableBody, database, true)
    }
}
function editRow(i) {
    editIndex = i
    const expense = database[i]
    categoryInput.value = expense.category
    descriptionInput.value = expense.description
    amountInput.value = expense.amount
    dateInput.value = expense.date
    handleCategoryRequirement() // enforcing the category rule
    if (submitFormButton) {
        submitFormButton.textContent = "Update"
    }
}
function addExpense(expense) {
    database.push(expense)
}
function updateExpense(expense) {
    database[editIndex] = expense
    editIndex = null
}

function saveExpense(expense) {
    if (editIndex === null) addExpense(expense)
    else updateExpense(expense)
}
function handleCategoryRequirement() {
    const isOther = categoryInput.value === "other"

    descriptionInput.required = isOther

    if (isOther) {
        descriptionInput.placeholder = "Please describe (required for Other)"
    } else {
        descriptionInput.placeholder = "Description (optional)"
    }
}
function validateExpenseForm() {
    if (dateInput.value > dateInput.max) {
        alert("Date must be today or in the past")
        dateInput.focus()
        return false
    }
    return true
}

// filter page code start
if (userFilterSelect) {
    userFilterSelect.addEventListener('change', handleFilterModeChange)
}
function showFilter(filter) {
    filter.hidden = false
    filter.required = true
    filter.focus()
}
function handleFilterModeChange() {
    const allFilters = [yearFilterSelect, monthFilterSelect, dayFilterSelect, maxAmountFilter]
    allFilters.forEach(filter => {
        filter.hidden = true
        filter.required = false
        filter.value = ""
    })
    switch (userFilterSelect.value) {
        case "year": showFilter(yearFilterSelect); break
        case "month": showFilter(monthFilterSelect); break
        case "day": showFilter(dayFilterSelect); break
        case "maxAmount": showFilter(maxAmountFilter); break
    }
    handleFilterPage()
}

function mapExpensesToYears(expenses) {
    return expenses.map(expense => expense.date.slice(0, 4))
}
function uniqueExpenseYears(expenses) {
    const expenseYears = mapExpensesToYears(expenses)
    return [... new Set(expenseYears)].sort()
}

function buildYearsSelection(expenses) {
    let yearsSelections = ""
    const uniqueYears = uniqueExpenseYears(expenses)
    uniqueYears.forEach(year => {
        yearsSelections += `<option value="${year}" >${year}</option>`
    })
    yearFilterSelect.innerHTML = yearsSelections
}
if (yearFilterSelect) {
    buildYearsSelection(database)
}
if (filtersForm) {
    filtersForm.addEventListener('submit', handleFilterPage)
}
function handleFilterPage(event) {
    event?.preventDefault()
    renderTable(filtersTableBody, getFilteredExpenses(), false)

}
if (filtersForm) {
    handleFilterPage()
}
function getFilteredExpenses() {
    switch (userFilterSelect.value) {
        case "year":
            return database.filter(expense => {
                return yearFilterSelect.value === expense.date.slice(0, 4)
            })
        case "month":
            return database.filter(expense => {
                return monthFilterSelect.value === expense.date.slice(0, 7)
            })
        case "day":
            return database.filter(expense => {
                return dayFilterSelect.value === expense.date
            })
        case "maxAmount":
            return database.filter(expense => {
                return +maxAmountFilter.value >= expense.amount
            })
        default:
            return database
    }
}


// Charts page
if (chartCanvas) {
    chartMode.addEventListener("change", renderChart)
    renderChart()
}
function renderChart() {
    if (chartInstance) {
        chartInstance.destroy()
    }
    const ctx = chartCanvas.getContext("2d")
    switch (chartMode.value) {
        case "pie": {
            const { labels, data } = buildTotals(database, expense => expense.category)
            chartInstance = new Chart(ctx, {
                type: "pie",
                data: {
                    labels,
                    datasets: [{
                        data,

                    }]
                }
            }
            )

            break
        }
        case "bar": {
            const { labels, data } = buildTotals(database, expense => expense.date.slice(0, 4))
            chartInstance = new Chart(ctx, {
                type: "bar",
                data: {
                    labels,
                    datasets: [{
                        label: "Total expenses",
                        data,
                    }]
                }
            }
            )
            break
        }
        default:
            console.log("unknown mode")
    }
}
function buildTotals(expenses, keyFn) {
    const totals = {}

    for (let expense of expenses) {
        const key = keyFn(expense)

        if (!totals[key]) {
            totals[key] = 0
        }

        totals[key] += expense.amount
    }
    return {
        labels: Object.keys(totals),
        data: Object.values(totals)
    }

}
function convertToCsv(data) {
    if (data.length === 0) {
        return
    }
    const keys = Object.keys(data[0])
    let csv = keys.join(',') + '\n'

    data.forEach(row => {
        const value = keys.map(key => {
            let value = row[key] == null ? '' : String(row[key])
            value = value.replace(/"/g, '""')
            if (value.search(/(,|"|\n)/g) >= 0) {
                value = `"${value}"`;
            }
            return value
        });
        csv += value.join(',') + '\n'
    });
    return csv
}

function createCsvBlob(data) {
    const csvString = convertToCsv(data)
    if (!csvString) {
        alert('No data to export')
        return
    }
    return new Blob([csvString], { type: 'text/csv;charset=utf-8;' })
}
function downloadCsv(data) {
    const csvBlob = createCsvBlob(data)
    if (!csvBlob) { return }
    const csvBlobUrl = URL.createObjectURL(csvBlob)
    const csvDownloadLink = document.createElement('a')
    csvDownloadLink.href = csvBlobUrl
    csvDownloadLink.download = 'expenses.csv'
    csvDownloadLink.click()
    URL.revokeObjectURL(csvBlobUrl)
}
if (csvButton) {
    csvButton.addEventListener('click', () => downloadCsv(database))
}
function downloadPdf(data) {
    if (!window.jspdf) {
        alert("PDF library not loaded on this page")
        return
    }
    const { jsPDF } = window.jspdf
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text("Expense Report",
        doc.internal.pageSize.getWidth() / 2,
        20,
        { align: 'center' }
    )
    const head = [['Category', 'Description', 'Amount', 'Date']]
    const body = data.map(expense => [
        expense.category,
        expense.description,
        expense.amount,
        expense.date,
    ])
    doc.autoTable({
        head: head,
        body: body,
        startY: 25,
    })
    const finalY = doc.lastAutoTable.finalY

    const now = new Date()
    const formattedDate = now.toLocaleString('en-GB')
    const totalExpenses = data.reduce((acc, expense) => acc + expense.amount, 0)
    doc.setFontSize(8)
    doc.text(
        `Generated: ${formattedDate}`,
        doc.internal.pageSize.getWidth() - 14,
        10,
        { align: 'right' },
    )
    doc.text(`Total Expenses:${totalExpenses.toFixed(2)}`,
        doc.internal.pageSize.getWidth() / 2,
        finalY + 10,
        { align: 'center' }
    )
    doc.addPage()
    const chartImg = chartCanvas.toDataURL('image/png', 1.0)
    doc.setFontSize(18)
    doc.text(chartMode.value === 'pie' ? "Expenses by category" : "Expenses by year",
        doc.internal.pageSize.getWidth() / 2,
        20,
        { align: 'center' }
    )
    doc.addImage(chartImg,
        'PNG',
        (doc.internal.pageSize.getWidth() - 150) / 2,
        25,
        150,
        150,)
    const pageCount = doc.getNumberOfPages()
    const pageHeight = doc.internal.pageSize.getHeight()
    for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i)

        doc.setFontSize(8)
        doc.text(
            `Page ${i} of ${pageCount}`,
            doc.internal.pageSize.getWidth() / 2,
            pageHeight - 10,
            { align: 'center' }
        )
    }
    doc.save("Expenses Report.pdf")
}

if (pdfButton) {
    pdfButton.addEventListener('click', () => downloadPdf(database))
}