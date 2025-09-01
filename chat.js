// DOM Elements
const userInput = document.getElementById('user-input');
const sendBtn = document.getElementById('sendMsg');
const chatBox = document.getElementById('chat-box');
const logoutBtn = document.getElementById('logout')






// Send message function
async function sendMessage() {
    const message = userInput.value.trim();
    if (!message) return;
    
    displayMessage(message, "user");
    userInput.value = "";
    
    // Show loader
    document.getElementById("loader").style.display = "block";
    
    const token = localStorage.getItem("token");
    
    try {
        const response = await fetch("http://localhost:8000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token
            },
            body: JSON.stringify({ message })
        });
        
        const data = await response.json();

        // Hide loader
        document.getElementById("loader").style.display = "none";

        displayMessage(data.reply, "bot");
    } catch (error) {
        console.error("Error:", error);
        document.getElementById("loader").style.display = "none";
        displayMessage("Erreur de connexion au serveur.", "bot");
    }
}




// Display message in chat
function linkify(text) {
    const urlPattern = /(https?:\/\/[^\s]+)/g;
    return text.replace(urlPattern, '<a href="$1" target="_blank">$1</a>');
}



function displayMessage(text, sender) {
    const msg = document.createElement("div");
    msg.className = sender === "user" ? "message user-msg" : "message bot-msg";
    msg.innerHTML = linkify(text);
    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}



if (sendBtn) {
    sendBtn.addEventListener('click', sendMessage);
}

if (userInput) {
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            sendMessage();
        }
    });
}


document.addEventListener('DOMContentLoaded', () => {
    if (window.location.pathname.endsWith('message.html')) {
        const token = localStorage.getItem("token");
        
        if (!token) {
            window.location.href = 'index.html';
            return;
        }
        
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
                window.location.href = 'index.html';
            }
        } catch (error) {
            console.error("Token validation error:", error);
            localStorage.removeItem("token");
            localStorage.removeItem("user_id");
            window.location.href = 'index.html';
        }
    }


async function logout(token) {
   if (token)
   localStorage.removeItem("token");
   localStorage.removeItem("user_id");
   return;
}
logoutBtn.addEventListener('click', ()=>{
    const token = localStorage.getItem('token')
    console.log(token);
    
    logout(token); 
    location.reload();

})

    
});

