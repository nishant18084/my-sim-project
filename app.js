const SERVER_URL = 'https://scaling-happiness-5vgx5j5q56gw2v67g-5000.app.github.dev';
const socket = io(SERVER_URL);

let currentUser = localStorage.getItem(STORAGE_KEYS.USER) || '';
let currentRoomId = 'public-room';

function init() {
    if (currentUser) {
        showChat();
    }
}

function handleLogin() {
    const input = document.getElementById('usernameInput');
    const name = input.value.trim();
    if (!name) return;

    currentUser = name;
    localStorage.setItem(STORAGE_KEYS.USER, currentUser);
    showChat();
}

function showChat() {
    document.getElementById('authBox').classList.add('hidden');
    document.getElementById('appContainer').classList.remove('hidden');
    document.getElementById('myProfile').textContent = currentUser;
    document.getElementById('myAvatar').textContent = currentUser[0];

    socket.emit('user-join', currentUser);
    renderContacts();
    switchRoom(currentRoomId);
}

function goBackToChats() {
    document.getElementById('sidebarPane').classList.remove('hidden');
}

async function loadMessages() {
    const pane = document.getElementById('messagePane');
    pane.innerHTML = '';

    try {
        const res = await fetch(`${SERVER_URL}/api/messages/${currentRoomId}`);
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
            json.data.forEach((m) => {
                renderBubble({
                    roomId: m.room,
                    user: m.sender,
                    text: m.text,
                    time: m.time
                });
            });
            pane.scrollTop = pane.scrollHeight;
            return;
        }
    } catch (err) {
        console.warn('Server fetch fallback to local:', err);
    }

    const messages = getRoomMessages(currentRoomId);
    messages.forEach(renderBubble);
    pane.scrollTop = pane.scrollHeight;
}

function sendMessage(e) {
    e.preventDefault();
    const input = document.getElementById('msgInput');
    const text = input.value.trim();
    if (!text || !currentUser) return;

    socket.emit('send-message', {
        room: currentRoomId,
        sender: currentUser,
        text: text
    });

    input.value = '';
}

function renderBubble(msg) {
    const pane = document.getElementById('messagePane');
    const isMe = msg.user === currentUser;

    const bubble = document.createElement('div');
    bubble.className = `chat-bubble p-2 px-3 rounded-lg max-w-[75%] text-sm relative break-words ${
        isMe ? 'bg-[#005c4b] self-end' : 'bg-[#202c33] self-start'
    }`;

    bubble.innerHTML = `
        ${!isMe ? `<div class="text-[11px] font-semibold text-[#00a884] mb-0.5 capitalize">${msg.user}</div>` : ''}
        <div>${msg.text}</div>
        <div class="text-[9px] text-[#8696a0] text-right mt-1">${msg.time}</div>
    `;

    pane.appendChild(bubble);
}

socket.on('receive-message', (data) => {
    if (data.room === currentRoomId) {
        renderBubble({
            roomId: data.room,
            user: data.sender,
            text: data.text,
            time: data.time
        });
        const pane = document.getElementById('messagePane');
        pane.scrollTop = pane.scrollHeight;
    }
});

const _origSwitchRoom = typeof switchRoom === 'function' ? switchRoom : null;
if (_origSwitchRoom) {
    window.switchRoom = function(roomId) {
        currentRoomId = roomId;
        socket.emit('join-room', roomId);
        _origSwitchRoom(roomId);
    };
} else {
    socket.emit('join-room', currentRoomId);
}

window.onload = init;
