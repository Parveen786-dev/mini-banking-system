// script.js - Mini Banking System Logic

// DOM Elements
const authSection = document.getElementById('auth-section');
const dashboardSection = document.getElementById('dashboard-section');
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authBtn = document.getElementById('auth-btn');
const authToggle = document.getElementById('auth-toggle');
const toggleLink = document.getElementById('toggle-link');
const authError = document.getElementById('auth-error');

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
const dashboardContent = document.getElementById('dashboard-content');
const transactionList = document.getElementById('transaction-list');

// State
let isLogin = true;
let currentUser = null;

// Initialize app
function init() {
    // Check if user is already logged in
    const loggedInUser = localStorage.getItem('currentUser');
    if (loggedInUser) {
        currentUser = loggedInUser;
        showDashboard();
    } else {
        showAuth();
    }

    // Event listeners
    toggleLink.addEventListener('click', toggleAuthMode);
    authForm.addEventListener('submit', handleAuth);
    depositBtn.addEventListener('click', handleDeposit);
    withdrawBtn.addEventListener('click', handleWithdraw);
    transferBtn.addEventListener('click', handleTransfer);
    navDashboard.addEventListener('click', showDashboardContent);
}

// Authentication functions
function toggleAuthMode(e) {
    e.preventDefault();
    isLogin = !isLogin;
    authTitle.textContent = isLogin ? 'Login' : 'Sign Up';
    authBtn.textContent = isLogin ? 'Login' : 'Sign Up';
    document.getElementById('password').setAttribute('autocomplete', isLogin ? 'current-password' : 'new-password');
    authToggle.innerHTML = isLogin
        ? "Don't have an account? <a href='#' id='toggle-link'>Sign Up</a>"
        : "Already have an account? <a href='#' id='toggle-link'>Login</a>";
    // Re-attach event listener to new toggle link
    document.getElementById('toggle-link').addEventListener('click', toggleAuthMode);
    clearAuthError();
}

function handleAuth(e) {
    e.preventDefault();
    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    if (isLogin) {
        login(username, password);
    } else {
        signUp(username, password);
    }
}

function signUp(username, password) {
    // Validation
    if (username.length < 4) {
        showAuthError('Username must be at least 4 characters long.');
        return;
    }
    if (password.length < 6) {
        showAuthError('Password must be at least 6 characters long.');
        return;
    }

    // Check if user already exists
    const users = getUsers();
    if (users[username]) {
        showAuthError('Username already exists.');
        return;
    }

    // Create new user
    users[username] = {
        password: password,
        balance: 0,
        transactions: []
    };
    saveUsers(users);

    // Auto login after sign up
    currentUser = username;
    localStorage.setItem('currentUser', username);
    showDashboard();
}

function login(username, password) {
    const users = getUsers();
    if (users[username] && users[username].password === password) {
        currentUser = username;
        localStorage.setItem('currentUser', username);
        showDashboard();
    } else {
        showAuthError('Invalid username or password.');
    }
}

function showAuthError(message) {
    authError.textContent = message;
}

function clearAuthError() {
    authError.textContent = '';
}

// Dashboard functions
function showDashboard() {
    authSection.classList.add('hidden');
    dashboardSection.classList.remove('hidden');
    updateBalance();
    showDashboardContent();
}

function showAuth() {
    dashboardSection.classList.add('hidden');
    authSection.classList.remove('hidden');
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
    if (!users[receiver]) {
        transferError.textContent = 'Receiver does not exist.';
        return;
    }
    if (users[currentUser].balance < amount) {
        transferError.textContent = 'Insufficient balance.';
        return;
    }

    // Perform transfer
    users[currentUser].balance -= amount;
    users[receiver].balance += amount;

    // Add transactions
    const date = new Date().toLocaleString();
    users[currentUser].transactions.push({
        date: date,
        type: 'Transfer Sent',
        amount: -amount,
        receiver: receiver
    });
    users[receiver].transactions.push({
        date: date,
        type: 'Transfer Received',
        amount: amount,
        sender: currentUser
    });

    saveUsers(users);
    updateBalance();
    receiverUsername.value = '';
    transferAmount.value = '';
    transferError.textContent = '';
    alert('Transfer successful!');
    displayTransactions();
}

function showDashboardContent() {
    dashboardContent.classList.remove('hidden');
    displayTransactions();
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

// Utility functions
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : {};
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Initialize the app
init();