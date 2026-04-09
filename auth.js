// auth.js - Authentication Logic

// DOM Elements
const authForm = document.getElementById('auth-form');
const authTitle = document.getElementById('auth-title');
const authBtn = document.getElementById('auth-btn');
const authToggle = document.getElementById('auth-toggle');
const toggleLink = document.getElementById('toggle-link');
const authError = document.getElementById('auth-error');

// State
let isLogin = true;

// Initialize auth
function initAuth() {
    // Check if already logged in
    const loggedInUser = localStorage.getItem('currentUser');
    if (loggedInUser) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Event listeners
    toggleLink.addEventListener('click', toggleAuthMode);
    authForm.addEventListener('submit', handleAuth);
}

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
    localStorage.setItem('currentUser', username);
    window.location.href = 'dashboard.html';
}

function login(username, password) {
    const users = getUsers();
    if (users[username] && users[username].password === password) {
        localStorage.setItem('currentUser', username);
        window.location.href = 'dashboard.html';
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

// Utility functions
function getUsers() {
    const users = localStorage.getItem('users');
    return users ? JSON.parse(users) : {};
}

function saveUsers(users) {
    localStorage.setItem('users', JSON.stringify(users));
}

// Initialize the auth page
initAuth();