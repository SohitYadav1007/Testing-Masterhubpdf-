require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const morgan = require('morgan');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs-extra');

const app = express();
const server = http.createServer(app);

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

const io = new Server(server, {
  cors: { origin: [FRONTEND_URL, 'http://localhost:3000', 'http://localhost:3001'], methods: ['GET','POST'], credentials: true },
  pingTimeout: 60000,
});

// Ensure required directories exist
const dirs = ['uploads','outputs','data'].map(d => path.join(__dirname, d));
dirs.forEach(d => fs.ensureDirSync(d));

app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: [FRONTEND_URL, 'http://localhost:3000', 'http://localhost:3001'], credentials: true }));
app.use(morgan('[:date[iso]] :method :url :status :response-time ms'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200, standardHeaders: true, legacyHeaders: false });
app.use('/api/', limiter);

// Serve output files with CORS headers
app.use('/outputs', (req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  next();
}, express.static(path.join(__dirname, 'outputs')));

// Routes
app.use('/api/pdf', require('./routes/pdf'));
app.use('/api/image', require('./routes/image'));
app.use('/api/document', require('./routes/document'));
app.use('/api/tools', require('./routes/tools'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/chat', require('./routes/chat')(io));

app.get('/health', (req, res) => res.json({ status: 'ok', time: new Date().toISOString(), uptime: process.uptime() }));

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

// Auto-cleanup uploads + outputs older than 1 hour
setInterval(async () => {
  for (const dir of ['uploads','outputs']) {
    const p = path.join(__dirname, dir);
    try {
      const files = await fs.readdir(p);
      const now = Date.now();
      for (const f of files) {
        if (f.startsWith('.')) continue;
        const fp = path.join(p, f);
        const stat = await fs.stat(fp);
        if (now - stat.mtimeMs > 3600000) await fs.remove(fp);
      }
    } catch {}
  }
}, 3600000);

// Socket.io real-time chat
const chatRooms = new Map();

io.on('connection', (socket) => {
  socket.on('join_chat', (userId) => {
    socket.join(`user_${userId}`);
    socket.userId = userId;
  });
  socket.on('admin_join', () => {
    socket.join('admin_room');
    socket.isAdmin = true;
  });
  socket.on('user_message', ({ userId, message, userName }) => {
    const msg = { id: Date.now(), userId, userName, message, timestamp: new Date().toISOString(), fromAdmin: false };
    if (!chatRooms.has(userId)) chatRooms.set(userId, []);
    chatRooms.get(userId).push(msg);
    io.to('admin_room').emit('new_message', msg);
    socket.emit('message_sent', msg);
  });
  socket.on('admin_reply', ({ userId, message }) => {
    const msg = { id: Date.now(), userId, message, timestamp: new Date().toISOString(), fromAdmin: true };
    if (!chatRooms.has(userId)) chatRooms.set(userId, []);
    chatRooms.get(userId).push(msg);
    io.to(`user_${userId}`).emit('admin_message', msg);
  });
  socket.on('get_all_chats', () => {
    if (!socket.isAdmin) return;
    const all = {};
    chatRooms.forEach((msgs, uid) => { all[uid] = msgs; });
    socket.emit('all_chats', all);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`\n🚀 MasterhubPDF Backend running on http://0.0.0.0:${PORT}`);
  console.log(`   Frontend: ${FRONTEND_URL}`);
  console.log(`   Outputs: ${path.join(__dirname, 'outputs')}\n`);
});

module.exports = { app, server };
