// App State Management
let transactions = JSON.parse(localStorage.getItem('transactions')) || [];
let currentType = 'expense';
let expenseChart = null;

// Category Config Mapping (Icons & Colors)
const categoryConfig = {
    Food: { icon: 'fa-utensils', class: 'food', color: '#f59e0b' },
    Shopping: { icon: 'fa-bag-shopping', class: 'shopping', color: '#ec4899' },
    Utilities: { icon: 'fa-bolt', class: 'utilities', color: '#0ea5e9' },
    Entertainment: { icon: 'fa-film', class: 'entertainment', color: '#8b5cf6' },
    Travel: { icon: 'fa-car', class: 'travel', color: '#3b82f6' },
    Rent: { icon: 'fa-house', class: 'rent', color: '#f43f5e' },
    Salary: { icon: 'fa-money-bill-wave', class: 'salary', color: '#10b981' },
    Freelance: { icon: 'fa-laptop-code', class: 'freelance', color: '#14b8a6' },
    Others: { icon: 'fa-cubes', class: 'others', color: '#64748b' }
};

// Initialize App on Page Load
document.addEventListener('DOMContentLoaded', () => {
    // Set default date input to today
    const dateInput = document.getElementById('date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
    }

    // Initialize Chart.js configuration
    initChart();
    
    // Set active categories based on initial type
    filterFormCategories();

    // Initial Dashboard Render
    updateDashboard();
});

// Switch Form Mode: Expense vs Income
function setTransactionType(type) {
    currentType = type;
    
    // Update button visual active states
    document.getElementById('type-expense').classList.toggle('active', type === 'expense');
    document.getElementById('type-income').classList.toggle('active', type === 'income');
    
    // Filter Category options matching transaction type
    filterFormCategories();
}

// Show/Hide category options based on transaction type (Expense/Income)
function filterFormCategories() {
    const categorySelect = document.getElementById('category');
    const options = categorySelect.querySelectorAll('option');
    
    // Reset dropdown selection
    categorySelect.value = "";
    
    options.forEach(option => {
        const optionType = option.getAttribute('data-type');
        if (!optionType || optionType === currentType || option.value === 'Others') {
            option.style.display = 'block';
            option.disabled = false;
        } else {
            option.style.display = 'none';
            option.disabled = true;
        }
    });
}

// Chart.js Setup
function initChart() {
    const ctx = document.getElementById('expense-chart').getContext('2d');
    
    // Global Chart.js configuration overrides for Dark Theme
    Chart.defaults.color = '#94a3b8';
    Chart.defaults.font.family = "'Plus Jakarta Sans', sans-serif";
    
    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [],
                borderWidth: 2,
                borderColor: '#1e293b',
                hoverOffset: 6
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        boxWidth: 12,
                        padding: 15,
                        font: {
                            size: 11,
                            weight: '600'
                        }
                    }
                },
                tooltip: {
                    backgroundColor: '#0f172a',
                    titleColor: '#ffffff',
                    bodyColor: '#e2e8f0',
                    borderColor: 'rgba(255,255,255,0.08)',
                    borderWidth: 1,
                    padding: 10,
                    boxPadding: 6,
                    callbacks: {
                        label: function(context) {
                            return ` ₹${context.raw.toFixed(2)}`;
                        }
                    }
                }
            },
            cutout: '65%'
        }
    });
}

// Render dynamic charts based on current expenses
function updateChart() {
    if (!expenseChart) return;
    
    // Group expense transactions by category
    const expenseData = {};
    let totalExpenses = 0;
    
    transactions.forEach(t => {
        if (t.amount < 0) {
            const cat = t.category || 'Others';
            const positiveVal = Math.abs(t.amount);
            expenseData[cat] = (expenseData[cat] || 0) + positiveVal;
            totalExpenses += positiveVal;
        }
    });

    const labels = Object.keys(expenseData);
    const data = Object.values(expenseData);
    const colors = labels.map(label => categoryConfig[label]?.color || categoryConfig.Others.color);

    if (totalExpenses === 0) {
        // Render neutral placeholder if there are no expenses
        expenseChart.data.labels = ['No Expenses'];
        expenseChart.data.datasets[0].data = [1];
        expenseChart.data.datasets[0].backgroundColor = ['#1e293b'];
        expenseChart.data.datasets[0].borderColor = '#0f172a';
    } else {
        expenseChart.data.labels = labels;
        expenseChart.data.datasets[0].data = data;
        expenseChart.data.datasets[0].backgroundColor = colors;
        expenseChart.data.datasets[0].borderColor = '#1e293b';
    }
    
    expenseChart.update();
}

// Handle Form Submission Event
function handleAddTransaction() {
    const textInput = document.getElementById('text');
    const amountInput = document.getElementById('amount');
    const categorySelect = document.getElementById('category');
    const dateInput = document.getElementById('date');

    const text = textInput.value.trim();
    const amount = parseFloat(amountInput.value);
    const category = categorySelect.value;
    const date = dateInput.value;

    // Form inputs validation
    if (!category) {
        showToast("Please choose a category.", "error");
        return;
    }
    if (text === "") {
        showToast("Please write a transaction description.", "error");
        return;
    }
    if (isNaN(amount) || amount <= 0) {
        showToast("Please enter a valid positive amount.", "error");
        return;
    }
    if (!date) {
        showToast("Please select a date.", "error");
        return;
    }

    // Construct transaction item
    const sign = currentType === 'expense' ? -1 : 1;
    const transaction = {
        id: Date.now(),
        text: text,
        amount: amount * sign,
        type: currentType,
        category: category,
        date: date
    };

    // Push and sync state
    transactions.push(transaction);
    localStorage.setItem('transactions', JSON.stringify(transactions));

    // Reset Form Fields
    textInput.value = "";
    amountInput.value = "";
    categorySelect.value = "";
    dateInput.value = new Date().toISOString().split('T')[0];

    // Refresh UI & Show Toast
    updateDashboard();
    showToast(`Added: "${text}" successfully!`, "success");
}

// Refresh Calculations, Charts & Lists
function updateDashboard() {
    // 1. Calculate Summary Totals
    const incomeTotal = transactions
        .filter(t => t.amount > 0)
        .reduce((sum, t) => sum + t.amount, 0);

    const expenseTotal = transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0);

    const balanceTotal = incomeTotal + expenseTotal;

    // 2. Format and render currency details
    document.getElementById('balance').innerText = formatCurrency(balanceTotal);
    document.getElementById('income').innerText = formatCurrency(incomeTotal);
    document.getElementById('expense').innerText = formatCurrency(Math.abs(expenseTotal));
    
    // Balance visual styling based on negative state
    const balanceEl = document.getElementById('balance');
    if (balanceTotal < 0) {
        balanceEl.style.color = 'var(--danger-color)';
    } else {
        balanceEl.style.color = '';
    }

    // 3. Savings Rate progress calculation
    const savingsRateEl = document.getElementById('savings-rate');
    const savingsProgress = document.getElementById('savings-progress');
    if (incomeTotal > 0) {
        const savings = incomeTotal - Math.abs(expenseTotal);
        const rate = Math.max(0, Math.min(100, Math.round((savings / incomeTotal) * 100)));
        savingsRateEl.innerText = `${rate}%`;
        savingsProgress.style.width = `${rate}%`;
    } else {
        savingsRateEl.innerText = `0%`;
        savingsProgress.style.width = `0%`;
    }

    // 4. Highest Expense calculations
    const expenses = transactions.filter(t => t.amount < 0);
    const highestExpenseEl = document.getElementById('highest-expense');
    const highestExpenseDescEl = document.getElementById('highest-expense-desc');

    if (expenses.length > 0) {
        const maxExpense = expenses.reduce((max, t) => Math.abs(t.amount) > Math.abs(max.amount) ? t : max, expenses[0]);
        highestExpenseEl.innerText = formatCurrency(Math.abs(maxExpense.amount));
        highestExpenseDescEl.innerText = `${maxExpense.text} (${maxExpense.category})`;
    } else {
        highestExpenseEl.innerText = `₹0.00`;
        highestExpenseDescEl.innerText = `-`;
    }

    // 5. Update Charts
    updateChart();

    // 6. Refresh transaction items with active filters
    renderTransactionsList();
}

// Render list container applying active search/filters query
function renderTransactionsList() {
    const list = document.getElementById('transaction-list');
    const emptyState = document.getElementById('empty-state');
    
    const searchQuery = document.getElementById('search-input').value.toLowerCase().trim();
    const typeFilter = document.getElementById('filter-type').value;
    const categoryFilter = document.getElementById('filter-category').value;

    // Filter local collection
    const filtered = transactions.filter(t => {
        const matchesSearch = t.text.toLowerCase().includes(searchQuery);
        const matchesType = typeFilter === 'all' || t.type === typeFilter;
        const matchesCategory = categoryFilter === 'all' || t.category === categoryFilter;
        return matchesSearch && matchesType && matchesCategory;
    });

    // Sort transactions: newest dates first
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    // Reset HTML List Content
    list.innerHTML = "";
    document.getElementById('transaction-count').innerText = `${filtered.length} Transaction${filtered.length !== 1 ? 's' : ''}`;

    if (filtered.length === 0) {
        emptyState.style.display = 'flex';
    } else {
        emptyState.style.display = 'none';
        
        filtered.forEach(t => {
            const li = document.createElement('li');
            li.className = t.amount > 0 ? 'plus' : 'minus';
            li.setAttribute('data-id', t.id);

            const config = categoryConfig[t.category] || categoryConfig.Others;
            const formattedDate = formatDateString(t.date);

            li.innerHTML = `
                <div class="tx-info">
                    <div class="tx-icon-box ${config.class}">
                        <i class="fa-solid ${config.icon}"></i>
                    </div>
                    <div class="tx-meta">
                        <span class="tx-desc">${t.text}</span>
                        <div class="tx-details">
                            <span>${t.category}</span>
                            <div class="tx-details-divider"></div>
                            <span>${formattedDate}</span>
                        </div>
                    </div>
                </div>
                <div class="tx-action">
                    <span class="tx-amount">${t.amount > 0 ? '+' : '-'} ₹${Math.abs(t.amount).toFixed(2)}</span>
                    <button class="delete-btn" onclick="handleDeleteTransaction(${t.id})" title="Delete Transaction">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </div>
            `;
            list.appendChild(li);
        });
    }
}

// Trigger input/select filter changes
function handleFiltersChange() {
    renderTransactionsList();
}

// Remove item with list fadeout animations
function handleDeleteTransaction(id) {
    const listEl = document.querySelector(`li[data-id="${id}"]`);
    
    if (listEl) {
        // Inject animation removing status
        listEl.classList.add('removing');
        
        // Wait for CSS slide animation to complete, then sync model state
        setTimeout(() => {
            const targetTx = transactions.find(t => t.id === id);
            const desc = targetTx ? targetTx.text : "";
            
            transactions = transactions.filter(t => t.id !== id);
            localStorage.setItem('transactions', JSON.stringify(transactions));
            
            updateDashboard();
            showToast(`Deleted: "${desc}"`, "error");
        }, 300);
    }
}

// Currency format helper (India Standard: ₹XX,XX,XXX.XX)
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2
    }).format(amount);
}

// Nicely format transaction Date standard (e.g. Aug 10, 2026)
function formatDateString(dateStr) {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    
    return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
    });
}

// Custom animated Toast container messages
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    
    const icon = type === 'success' ? 'fa-circle-check' : 'fa-circle-exclamation';
    
    toast.innerHTML = `
        <i class="fa-solid ${icon} toast-icon"></i>
        <span>${message}</span>
    `;
    
    container.appendChild(toast);
    
    // Smoothly remove toast alert
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-in forwards';
        setTimeout(() => {
            toast.remove();
        }, 300);
    }, 3000);
}