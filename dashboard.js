// dashboard.js - Dashboard Logic

// DOM Elements
const balanceElement = document.getElementById('balance');
const depositAmount = document.getElementById('deposit-amount');
const depositBtn = document.getElementById('deposit-btn');
const depositError = document.getElementById('deposit-error');
const withdrawAmount = document.getElementById('withdraw-amount');
const withdrawBtn = document.getElementById('withdraw-btn');
const withdrawError = document.getElementById('withdraw-error');
const receiverUsername = document.getElementById('receiver-username');
const transferAmount = document.getElementById('transfer-amount');
const transferBtn = document.getElementById('transfer-btn');
const transferError = document.getElementById('transfer-error');

const navDashboard = document.getElementById('nav-dashboard');
const navLogout = document.getElementById('nav-logout');
const dashboardContent = document.getElementById('dashboard-content');
const transactionList = document.getElementById('transaction-list');

// State
let currentUser = null;

// Initialize dashboard
function initDashboard() {
    // Check if logged in
    const loggedInUser = localStorage.getItem('currentUser');
    if (!loggedInUser) {
        window.location.href = 'index.html';
        return;
    }
    currentUser = loggedInUser;

    // Event listeners
    depositBtn.addEventListener('click', handleDeposit);
    withdrawBtn.addEventListener('click', handleWithdraw);
    transferBtn.addEventListener('click', handleTransfer);
    navDashboard.addEventListener('click', showDashboardContent);
    navLogout.addEventListener('click', handleLogout);

    // Initialize display
    updateBalance();
    displayTransactions();
}

function updateBalance() {
    const users = getUsers();
    balanceElement.textContent = `₹${users[currentUser].balance.toFixed(2)}`;
}

function handleDeposit() {
    const amount = parseFloat(depositAmount.value);
    if (isNaN(amount) || amount <= 0) {
        depositError.textContent = 'Please enter a valid positive amount.';
        return;
    }

    const users = getUsers();
    users[currentUser].balance += amount;
    users[currentUser].transactions.push({
        date: new Date().toLocaleString(),
        type: 'Deposit',
        amount: amount
    });
    saveUsers(users);
    updateBalance();
    depositAmount.value = '';
    depositError.textContent = '';
    alert('Deposit successful!');
    displayTransactions();
}

function handleWithdraw() {
    const amount = parseFloat(withdrawAmount.value);
    if (isNaN(amount) || amount <= 0) {
        withdrawError.textContent = 'Please enter a valid positive amount.';
        return;
    }

    const users = getUsers();
    if (users[currentUser].balance < amount) {
        withdrawError.textContent = 'Insufficient balance.';
        return;
    }

    users[currentUser].balance -= amount;
    users[currentUser].transactions.push({
        date: new Date().toLocaleString(),
        type: 'Withdraw',
        amount: -amount
    });
    saveUsers(users);
    updateBalance();
    withdrawAmount.value = '';
    withdrawError.textContent = '';
    alert('Withdrawal successful!');
    displayTransactions();
}

function handleTransfer() {
    const receiver = receiverUsername.value.trim();
    const amount = parseFloat(transferAmount.value);

    if (!receiver) {
        transferError.textContent = 'Please enter receiver username.';
        return;
    }
    if (isNaN(amount) || amount <= 0) {
        transferError.textContent = 'Please enter a valid positive amount.';
        return;
    }

    const users = getUsers();
    if (users[currentUser].balance < amount) {
        transferError.textContent = 'Insufficient balance.';
        return;
    }

    // Perform transfer
    users[currentUser].balance -= amount;

    // Add transactions
    const date = new Date().toLocaleString();
    users[currentUser].transactions.push({
        date: date,
        type: 'Transfer Sent',
        amount: -amount,
        receiver: receiver
    });

    // If receiver exists, add to their transactions
    if (users[receiver]) {
        users[receiver].balance += amount;
        users[receiver].transactions.push({
            date: date,
            type: 'Transfer Received',
            amount: amount,
            sender: currentUser
        });
    }

    saveUsers(users);
    updateBalance();
    receiverUsername.value = '';
    transferAmount.value = '';
    transferError.textContent = '';
    alert('Transfer successful!');
    displayTransactions();
}

function showDashboardContent() {
    // Already on dashboard
}

function displayTransactions() {
    const users = getUsers();
    const transactions = users[currentUser].transactions;
    transactionList.innerHTML = '';

    if (transactions.length === 0) {
        transactionList.innerHTML = '<p>No transactions yet.</p>';
        return;
    }

    transactions.slice().reverse().forEach(transaction => {
        const item = document.createElement('div');
        item.className = 'transaction-item';
        item.innerHTML = `
            <p><strong>${transaction.type}</strong></p>
            <p>Account: ${currentUser}</p>
            <p>Date: ${transaction.date}</p>
            <p>Amount: ₹${Math.abs(transaction.amount).toFixed(2)}</p>
            ${transaction.receiver ? `<p>To: ${transaction.receiver}</p>` : ''}
            ${transaction.sender ? `<p>From: ${transaction.sender}</p>` : ''}
        `;
        transactionList.appendChild(item);
    });
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Utility functions
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : {};
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Initialize the dashboard
initDashboard();