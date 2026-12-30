const SERVER_URL = 'https://scaling-happiness-5vgx5j5q56gw2v67g-5000.app.github.dev';
const socket = io(SERVER_URL);

const chatBox = document.getElementById('chat-box');
const msgInput = document.getElementById('msg-input');
const sendBtn = document.getElementById('send-btn');
const onlineCount = document.getElementById('online-count');

const ROOM = 'general';

// User ka naam poochein (ya localStorage se lein)
let username = localStorage.getItem('wa_username');
if (!username) {
    username = prompt('Apna naam likhein:') || 'User_' + Math.floor(Math.random() * 1000);
    localStorage.setItem('wa_username', username);
}

// Message bubble screen par dikhane ka function
function addMessage(msg) {
    const isMe = msg.sender === username;
    const wrapper = document.createElement('div');
    wrapper.className = `flex flex-col ${isMe ? 'items-end' : 'items-start'}`;

    const bubble = document.createElement('div');
    bubble.className = `max-w-[75%] px-3 py-2 rounded-lg shadow text-sm break-words ${
        isMe ? 'bg-[#dcf8c6] text-gray-900' : 'bg-white text-gray-900'
    }`;

    bubble.innerHTML = `
        ${!isMe ? `<div class="text-xs font-bold text-emerald-700 mb-0.5">${msg.sender}</div>` : ''}
        <div>${msg.text}</div>
        <div class="text-[10px] text-gray-500 text-right mt-1">${msg.time || ''}</div>
    `;

    wrapper.appendChild(bubble);
    chatBox.appendChild(wrapper);
    chatBox.scrollTop = chatBox.scrollHeight;
}

// Purane messages server se load karein
async function loadMessages() {
    try {
        const res = await fetch(`${SERVER_URL}/api/messages/${ROOM}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
            chatBox.innerHTML = '';
            json.data.forEach(addMessage);
        }
    } catch (err) {
        console.log('Messages load nahi ho sake:', err);
    }
}

// Message bhejne ka function
function sendMessage() {
    const text = msgInput.value.trim();
    if (!text) return;

    socket.emit('send-message', {
        room: ROOM,
        sender: username,
        text: text
    });

    msgInput.value = '';
    msgInput.focus();
}

// Events
sendBtn.addEventListener('click', sendMessage);
msgInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') sendMessage();
});

// Socket.io connection & events
socket.on('connect', () => {
    socket.emit('user-join', username);
    socket.emit('join-room', ROOM);
    loadMessages();
});

socket.on('online-users', (users) => {
    if (onlineCount) {
        onlineCount.textContent = Array.isArray(users) ? users.length : 0;
    }
});

socket.on('receive-message', (data) => {
    if (!data.room || data.room === ROOM) {
        addMessage(data);
    }
});
