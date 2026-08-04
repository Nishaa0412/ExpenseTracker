// Store all transactions
let transactions = [];

// Add Transaction
function addTransaction() {
    const textInput = document.getElementById("text");
    const amountInput = document.getElementById("amount");

    const text = textInput.value.trim();
    const amount = Number(amountInput.value);

    // Validation
    if (text === "" || isNaN(amount) || amount === 0) {
        alert("Please enter a valid description and amount.");
        return;
    }

    // Create transaction object
    const transaction = {
        id: Date.now(),
        text: text,
        amount: amount
    };

    // Add to array
    transactions.push(transaction);

    // Update UI
    updateTransactionList();
    updateSummary();

    // Clear inputs
    textInput.value = "";
    amountInput.value = "";
}

// Display Transactions
function updateTransactionList() {
    const list = document.getElementById("transaction-list");

    // Clear existing list
    list.innerHTML = "";

    transactions.forEach(transaction => {
        const li = document.createElement("li");

        // Add CSS class
        li.className = transaction.amount > 0 ? "plus" : "minus";

        li.innerHTML = `
            <span>${transaction.text}</span>
            <span>
                ₹${Math.abs(transaction.amount)}
                <button class="delete-btn" onclick="deleteTransaction(${transaction.id})">
                    X
                </button>
            </span>
        `;

        list.appendChild(li);
    });
}

// Update Balance, Income, Expense
function updateSummary() {
    const income = transactions
        .filter(transaction => transaction.amount > 0)
        .reduce((total, transaction) => total + transaction.amount, 0);

    const expense = transactions
        .filter(transaction => transaction.amount < 0)
        .reduce((total, transaction) => total + transaction.amount, 0);

    const balance = income + expense;

    document.getElementById("income").innerText = `₹${income}`;
    document.getElementById("expense").innerText = `₹${Math.abs(expense)}`;
    document.getElementById("balance").innerText = `₹${balance}`;
}

// Delete Transaction
function deleteTransaction(id) {
    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    updateTransactionList();
    updateSummary();
}

// Initialize values on page load
updateSummary();