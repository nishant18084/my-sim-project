const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// MongoDB (Optional: Agar MongoDB link nahi diya hai to bhi memory mein chalega)
const MONGO_URI = process.env.MONGO_URI || '';
if (MONGO_URI) {
  mongoose.connect(MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch((err) => console.log('MongoDB Error (In-memory active):', err.message));
}

const messageSchema = new mongoose.Schema({
  room: { type: String, required: true },
  sender: { type: String, required: true },
  text: { type: String, required: true },
  time: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

const Message = mongoose.model('Message', messageSchema);
const memoryMessages = [];
const onlineUsers = {};

// API Routes
app.get('/', (req, res) => {
  res.json({ status: 'WhatsApp Server Running!' });
});

app.get('/api/messages/:room', async (req, res) => {
  const room = req.params.room;
  try {
    if (mongoose.connection.readyState === 1) {
      const messages = await Message.find({ room }).sort({ createdAt: 1 });
      return res.json({ success: true, data: messages });
    }
    const filtered = memoryMessages.filter((m) => m.room === room);
    return res.json({ success: true, data: filtered });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Real-Time Socket.io
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('user-join', (username) => {
    onlineUsers[socket.id] = username || 'Anonymous';
    io.emit('online-users', Object.values(onlineUsers));
  });

  socket.on('join-room', (room) => {
    socket.join(room);
  });

  socket.on('send-message', async (data) => {
    const msgData = {
      room: data.room || 'general',
      sender: data.sender || 'Anonymous',
      text: data.text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    memoryMessages.push(msgData);

    try {
      if (mongoose.connection.readyState === 1) {
        await new Message(msgData).save();
      }
    } catch (err) {
      console.error('DB Save Error:', err.message);
    }

    io.to(msgData.room).emit('receive-message', msgData);
  });

  socket.on('typing', ({ room, sender }) => {
    socket.to(room).emit('user-typing', { sender });
  });

  socket.on('stop-typing', ({ room }) => {
    socket.to(room).emit('user-stop-typing');
  });

  socket.on('disconnect', () => {
    delete onlineUsers[socket.id];
    io.emit('online-users', Object.values(onlineUsers));
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
