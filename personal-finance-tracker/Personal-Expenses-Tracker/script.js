// =========================
// SPENDWISE
// PERSONAL EXPENSE TRACKER
// =========================


// =========================
// LOAD DATA
// =========================

let expenses =
    JSON.parse(localStorage.getItem("expenses")) || [];

let budget =
    Number(localStorage.getItem("budget")) || 0;


// Charts

let expenseChart = null;
let weeklyChart = null;


// =========================
// FORMAT MONEY
// =========================

function formatMoney(amount) {

    return Number(amount).toLocaleString("en-IN", {
        maximumFractionDigits: 2
    });

}


// =========================
// SET BUDGET
// =========================

function setBudget() {

    const input =
        document.getElementById("budgetInput");

    const value =
        Number(input.value);


    if (value <= 0) {

        alert("Please enter a valid budget.");

        return;
    }


    budget = value;


    localStorage.setItem(
        "budget",
        budget
    );


    input.value = "";


    updateDashboard();

    alert("Budget set successfully!");
}


// =========================
// ADD EXPENSE
// =========================

function addExpense() {

    const description =
        document.getElementById("description").value.trim();

    const amount =
        Number(document.getElementById("amount").value);

    const category =
        document.getElementById("category").value;

    const date =
        document.getElementById("date").value;


    // Validation

    if (
        description === "" ||
        amount <= 0 ||
        date === ""
    ) {

        alert("Please fill all expense details.");

        return;
    }


    const expense = {

        id: Date.now(),

        description: description,

        amount: amount,

        category: category,

        date: date

    };


    expenses.push(expense);


    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );


    // Clear form

    document.getElementById("description").value = "";

    document.getElementById("amount").value = "";

    document.getElementById("category").value = "Food";

    setTodayDate();


    // Update page

    updateDashboard();

    filterExpenses();


    alert("Expense added successfully!");
}


// =========================
// DELETE EXPENSE
// =========================

function deleteExpense(id) {

    const confirmDelete =
        confirm("Delete this expense?");


    if (!confirmDelete) {
        return;
    }


    expenses =
        expenses.filter(
            expense => expense.id !== id
        );


    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );


    updateDashboard();

    filterExpenses();
}


// =========================
// GET CURRENT MONTH EXPENSES
// =========================

function getCurrentMonthExpenses() {

    const today = new Date();


    return expenses.filter(expense => {

        const expenseDate =
            new Date(expense.date);


        return (
            expenseDate.getMonth() === today.getMonth() &&
            expenseDate.getFullYear() === today.getFullYear()
        );

    });

}


// =========================
// CALCULATE TOTAL
// =========================

function calculateTotal(expenseArray) {

    return expenseArray.reduce(
        (total, expense) =>
            total + Number(expense.amount),
        0
    );

}


// =========================
// DISPLAY EXPENSES
// =========================

function displayExpenses() {

    const list =
        document.getElementById("expenseList");


    if (expenses.length === 0) {

        list.innerHTML = `

            <div class="empty-state">

                <h3>No expenses yet</h3>

                <p>
                    Add your first expense above.
                </p>

            </div>

        `;

        return;
    }


    list.innerHTML = "";


    const sortedExpenses =
        [...expenses].sort(
            (a, b) =>
                new Date(b.date) -
                new Date(a.date)
        );


    sortedExpenses.forEach(expense => {

        const item =
            document.createElement("div");


        item.className =
            "expense-item";


        item.innerHTML = `

            <div>

                <strong>
                    ${expense.description}
                </strong>

                <p>
                    ${expense.category}
                    •
                    ${expense.date}
                </p>

            </div>


            <div>

                <strong>
                    ₹${formatMoney(expense.amount)}
                </strong>

                <button
                    class="delete-btn"
                    onclick="deleteExpense(${expense.id})"
                >
                    🗑️
                </button>

            </div>

        `;


        list.appendChild(item);

    });

}


// =========================
// FILTER EXPENSES
// =========================

function filterExpenses() {

    const searchElement =
        document.getElementById("searchExpense");

    const categoryElement =
        document.getElementById("categoryFilter");

    const dateElement =
        document.getElementById("dateFilter");


    if (
        !searchElement ||
        !categoryElement ||
        !dateElement
    ) {
        return;
    }


    const searchText =
        searchElement.value
            .toLowerCase()
            .trim();


    const selectedCategory =
        categoryElement.value;


    const selectedDate =
        dateElement.value;


    const today = new Date();


    const filteredExpenses =
        expenses.filter(expense => {


            // SEARCH

            const matchesSearch =
                expense.description
                    .toLowerCase()
                    .includes(searchText);


            // CATEGORY

            const matchesCategory =
                selectedCategory === "All" ||
                expense.category === selectedCategory;


            // DATE

            const expenseDate =
                new Date(expense.date);


            let matchesDate = true;


            if (selectedDate === "Today") {

                matchesDate =
                    expenseDate.toDateString() ===
                    today.toDateString();

            }


            else if (selectedDate === "Week") {

                const weekAgo =
                    new Date();

                weekAgo.setDate(
                    today.getDate() - 7
                );


                matchesDate =
                    expenseDate >= weekAgo;

            }


            else if (selectedDate === "Month") {

                matchesDate =

                    expenseDate.getMonth() ===
                    today.getMonth()

                    &&

                    expenseDate.getFullYear() ===
                    today.getFullYear();

            }


            return (
                matchesSearch &&
                matchesCategory &&
                matchesDate
            );

        });


    displayFilteredExpenses(
        filteredExpenses
    );

}


// =========================
// DISPLAY FILTERED EXPENSES
// =========================

function displayFilteredExpenses(
    filteredExpenses
) {

    const list =
        document.getElementById("expenseList");


    if (filteredExpenses.length === 0) {

        list.innerHTML = `

            <div class="empty-state">

                <h3>No expenses found</h3>

                <p>
                    Try changing your search or filters.
                </p>

            </div>

        `;

        return;
    }


    list.innerHTML = "";


    const sortedExpenses =
        [...filteredExpenses].sort(
            (a, b) =>
                new Date(b.date) -
                new Date(a.date)
        );


    sortedExpenses.forEach(expense => {

        const item =
            document.createElement("div");


        item.className =
            "expense-item";


        item.innerHTML = `

            <div>

                <strong>
                    ${expense.description}
                </strong>

                <p>
                    ${expense.category}
                    •
                    ${expense.date}
                </p>

            </div>


            <div>

                <strong>
                    ₹${formatMoney(expense.amount)}
                </strong>


                <button
                    class="delete-btn"
                    onclick="deleteExpense(${expense.id})"
                >
                    🗑️
                </button>

            </div>

        `;


        list.appendChild(item);

    });

}


// =========================
// UPDATE DASHBOARD
// =========================

function updateDashboard() {

    const currentMonthExpenses =
        getCurrentMonthExpenses();


    const total =
        calculateTotal(
            currentMonthExpenses
        );


    const remaining =
        budget - total;


    // Budget

    document.getElementById("budget")
        .textContent =
        `₹${formatMoney(budget)}`;


    // Total spent

    document.getElementById("totalSpent")
        .textContent =
        `₹${formatMoney(total)}`;


    // Remaining

    document.getElementById("remaining")
        .textContent =
        `₹${formatMoney(remaining)}`;


    // Other dashboard sections

    updateCategoryChart();

    updateBudgetProgress();

    updateWeeklyChart();

    updateInsights();

}


// =========================
// CATEGORY CHART
// =========================

function updateCategoryChart() {

    const currentMonthExpenses =
        getCurrentMonthExpenses();


    const categories = {

        Food: 0,

        Transport: 0,

        Shopping: 0,

        Bills: 0,

        Entertainment: 0,

        Education: 0,

        Health: 0,

        Other: 0

    };


    currentMonthExpenses.forEach(expense => {

        if (
            categories[expense.category]
            !== undefined
        ) {

            categories[expense.category] +=
                Number(expense.amount);

        }

    });


    const labels =
        Object.keys(categories);


    const data =
        Object.values(categories);


    const canvas =
        document.getElementById("expenseChart");


    if (!canvas) {
        return;
    }


    if (expenseChart) {

        expenseChart.destroy();

    }


    expenseChart =
        new Chart(canvas, {

            type: "doughnut",

            data: {

                labels: labels,

                datasets: [{

                    data: data

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                plugins: {

                    legend: {

                        position: "bottom"

                    }

                }

            }

        });

}


// =========================
// BUDGET PROGRESS
// =========================

function updateBudgetProgress() {

    const currentMonthExpenses =
        getCurrentMonthExpenses();


    const total =
        calculateTotal(
            currentMonthExpenses
        );


    const progressElement =
        document.getElementById(
            "budgetProgress"
        );


    const percentageElement =
        document.getElementById(
            "progressPercentage"
        );


    const statusElement =
        document.getElementById(
            "budgetStatus"
        );


    const messageElement =
        document.getElementById(
            "progressMessage"
        );


    document.getElementById(
        "progressSpent"
    ).textContent =
        `₹${formatMoney(total)} spent`;


    document.getElementById(
        "progressBudget"
    ).textContent =
        `₹${formatMoney(budget)} budget`;


    if (budget <= 0) {

        progressElement.style.width =
            "0%";

        percentageElement.textContent =
            "0%";

        statusElement.textContent =
            "No budget set";

        messageElement.textContent =
            "Set a monthly budget to start tracking.";

        return;
    }


    const percentage =
        (total / budget) * 100;


    const displayPercentage =
        Math.round(percentage);


    progressElement.style.width =
        Math.min(percentage, 100) + "%";


    percentageElement.textContent =
        displayPercentage + "%";


    if (percentage < 50) {

        statusElement.textContent =
            "On Track";

        messageElement.textContent =
            "Great! Your spending is under control.";

    }

    else if (percentage < 80) {

        statusElement.textContent =
            "Watch Spending";

        messageElement.textContent =
            "You are getting closer to your budget limit.";

    }

    else if (percentage <= 100) {

        statusElement.textContent =
            "Almost Full";

        messageElement.textContent =
            "Be careful with your remaining budget.";

    }

    else {

        statusElement.textContent =
            "Budget Exceeded";

        messageElement.textContent =
            "You have spent more than your monthly budget.";

    }

}


// =========================
// WEEKLY CHART
// =========================

function updateWeeklyChart() {

    const today =
        new Date();


    const labels = [];

    const data = [];


    for (
        let i = 6;
        i >= 0;
        i--
    ) {

        const date =
            new Date();


        date.setDate(
            today.getDate() - i
        );


        const dateString =
            date.toISOString()
                .split("T")[0];


        const dayTotal =
            expenses

                .filter(
                    expense =>
                        expense.date ===
                        dateString
                )

                .reduce(
                    (sum, expense) =>
                        sum +
                        Number(expense.amount),
                    0
                );


        labels.push(

            date.toLocaleDateString(
                "en-IN",
                {
                    weekday: "short"
                }
            )

        );


        data.push(dayTotal);

    }


    const canvas =
        document.getElementById(
            "weeklyChart"
        );


    if (!canvas) {
        return;
    }


    if (weeklyChart) {

        weeklyChart.destroy();

    }


    weeklyChart =
        new Chart(canvas, {

            type: "bar",

            data: {

                labels: labels,

                datasets: [{

                    label: "Daily Spending",

                    data: data

                }]

            },

            options: {

                responsive: true,

                maintainAspectRatio: false,

                scales: {

                    y: {

                        beginAtZero: true

                    }

                }

            }

        });

}


// =========================
// SMART INSIGHTS
// =========================

function updateInsights() {

    const currentMonthExpenses =
        getCurrentMonthExpenses();


    const total =
        calculateTotal(
            currentMonthExpenses
        );


    // Transaction count

    document.getElementById(
        "transactionCount"
    ).textContent =
        currentMonthExpenses.length;


    // Remaining

    document.getElementById(
        "insightRemaining"
    ).textContent =
        `₹${formatMoney(budget - total)}`;


    // Average daily spending

    const today =
        new Date();


    const daysPassed =
        today.getDate();


    const average =
        daysPassed > 0
            ? total / daysPassed
            : 0;


    document.getElementById(
        "averageDaily"
    ).textContent =
        `₹${formatMoney(average)}`;


    // Highest category

    const categoryTotals = {};


    currentMonthExpenses.forEach(
        expense => {

            if (
                !categoryTotals[
                    expense.category
                ]
            ) {

                categoryTotals[
                    expense.category
                ] = 0;

            }


            categoryTotals[
                expense.category
            ] += Number(
                expense.amount
            );

        }
    );


    let highestCategory = "-";

    let highestAmount = 0;


    Object.entries(
        categoryTotals
    ).forEach(
        ([category, amount]) => {

            if (
                amount >
                highestAmount
            ) {

                highestAmount =
                    amount;

                highestCategory =
                    category;

            }

        }
    );


    document.getElementById(
        "highestCategory"
    ).textContent =
        highestCategory;


    // Smart message

    let message =
        "Add some expenses to get personalized insights.";


    if (currentMonthExpenses.length > 0) {

        if (budget <= 0) {

            message =
                "Set a monthly budget to better control your spending.";

        }

        else if (total > budget) {

            message =
                "You have exceeded your budget. Consider reducing non-essential spending.";

        }

        else if (
            total / budget >= 0.8
        ) {

            message =
                "You are close to your budget limit. Keep an eye on your spending.";

        }

        else {

            message =
                "Nice! Your spending is currently within your budget.";

        }

    }


    document.getElementById(
        "smartMessage"
    ).textContent =
        message;

}


// =========================
// EXPORT CSV
// =========================

function exportCSV() {

    if (expenses.length === 0) {

        alert(
            "No expenses available to export."
        );

        return;
    }


    let csv =
        "Description,Amount,Category,Date\n";


    expenses.forEach(expense => {

        const description =
            `"${expense.description.replace(
                /"/g,
                '""'
            )}"`;


        csv +=
            `${description},${expense.amount},${expense.category},${expense.date}\n`;

    });


    const blob =
        new Blob(
            [csv],
            {
                type: "text/csv;charset=utf-8;"
            }
        );

 
    const url =
        URL.createObjectURL(blob);


    const link =
        document.createElement("a");


    link.href = url;

    link.download =
        "SpendWise_Expenses.csv";


    document.body.appendChild(link);

    link.click();

    document.body.removeChild(link);


    URL.revokeObjectURL(url);

}


// =========================
// CLEAR ALL DATA
// =========================

function clearAllData() {

    const confirmClear =
        confirm(
            "Are you sure you want to delete all expenses and budget?"
        );


    if (!confirmClear) {
        return;
    }


    expenses = [];

    budget = 0;


    localStorage.removeItem(
        "expenses"
    );

    localStorage.removeItem(
        "budget"
    );


    document.getElementById(
        "budgetInput"
    ).value = "";


    updateDashboard();

    filterExpenses();

    alert("All data has been cleared.");

}


// =========================
// SET TODAY'S DATE
// =========================

function setTodayDate() {

    const dateInput =
        document.getElementById("date");


    if (!dateInput) {
        return;
    }


    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            today.getDate()
        ).padStart(2, "0");


    dateInput.value =
        `${year}-${month}-${day}`;

}


// =========================
// PAGE LOAD
// =========================

window.addEventListener(
    "load",
    () => {

        setTodayDate();

        updateDashboard();

        filterExpenses();

    }
);