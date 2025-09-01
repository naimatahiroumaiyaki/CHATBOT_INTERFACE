// DOM Elements
const loginTab = document.getElementById('login-tab');
const registerTab = document.getElementById('register-tab');
const loginContent = document.getElementById('login-content');
const registerContent = document.getElementById('register-content');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');


// Tab Switching
if (loginTab && registerTab) {
    loginTab.addEventListener('click', () => {
        loginTab.classList.add('active');
        registerTab.classList.remove('active');
        loginContent.classList.add('active');
        registerContent.classList.remove('active');
    });
    
    registerTab.addEventListener('click', () => {
        registerTab.classList.add('active');
        loginTab.classList.remove('active');
        registerContent.classList.add('active');
        loginContent.classList.remove('active');
    });
}

// Form Submissions
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        
        loginUser(email, password);
    });
}

if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('reg-name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        const confirmPassword = document.getElementById('reg-confirm-password').value;
        
        if (password !== confirmPassword) {
            alert('Les mots de passe ne correspondent pas!');
            return;
        }
        
        registerUser(name, email, password);
    });
}

// Authentication Functions
async function loginUser(email, password) {
    try {
        const response = await fetch("http://localhost:8000/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password })
        });
        
        const data = await response.json();
        
        if (data.email) {
            localStorage.setItem("token", data.access_token);
            localStorage.setItem("user_id", data.id);
            
            // Redirect to chat page
            window.location.href = 'message.html';
        } else {
            alert("Échec de la connexion. Veuillez vérifier vos identifiants.");
        }
    } catch (error) {
        console.error("Login error:", error);
        alert("Erreur de connexion au serveur.");
    }
}

async function registerUser(name, email, password) {
    try {
        const response = await fetch("http://localhost:8000/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password })
        });
        
        if (response.ok) {
            alert("Compte créé avec succès");
            // Switch to login tab
            if (loginTab) loginTab.click();
        } else {
            alert("Échec de l'inscription. Veuillez réessayer.");
        }
    } catch (error) {
        console.error("Registration error:", error);
        alert("Erreur de connexion au serveur.");
    }
}

// Check if user is already logged in on index page
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.endsWith('index.html') || 
        window.location.pathname === '/') {
        const token = localStorage.getItem("token");
        
        if (token) {
            // Verify token validity
            try {
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(
                    atob(base64)
                    .split('')
                    .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
                    .join('')
                );
                
                const payload = JSON.parse(jsonPayload);
                const now = Math.floor(Date.now() / 1000);
                
                if (payload.exp && payload.exp < now) {
                    // Token expired
                    localStorage.removeItem("token");
                    localStorage.removeItem("user_id");
                } else {
                    // Valid token, redirect to chat
                    window.location.href = 'message.html';
                }
            } catch (error) {
                console.error("Token validation error:", error);
                localStorage.removeItem("token");
                localStorage.removeItem("user_id");
            }
        }
    }




});