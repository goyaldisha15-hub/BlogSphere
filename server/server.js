
require('dotenv').config();

const http = require('http');
const path = require('path');
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const { Server } = require('socket.io');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const server = http.createServer(app);

// ---- CORS CONFIGURATION ----
const CLIENT_URL = process.env.CLIENT_URL
  ? process.env.CLIENT_URL.replace(/\/$/, '')
  : 'http://localhost:5173';

app.use(cors({
  origin: CLIENT_URL
}));

app.use(express.json());

app.use(
  '/covers',
  express.static(path.join(__dirname, 'public', 'covers'))
);

// ---- SOCKET.IO CONFIGURATION ----
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST']
  }
});

// Authentication for Socket.io
io.use((socket, next) => {
  try {
    const decoded = jwt.verify(
      socket.handshake.auth.token,
      process.env.JWT_ACCESS_SECRET
    );

    socket.userId = decoded.id;
    next();

  } catch (error) {
    next(new Error('Unauthorized'));
  }
});

// Each logged-in user joins their own room
io.on('connection', (socket) => {
  console.log('User connected:', socket.userId);

  socket.join(`user:${socket.userId}`);

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.userId);
  });
});

app.set('io', io);

// ---- HOME ROUTE ----
app.get('/', (req, res) => {
  res.json({
    message: 'BlogSphere API running'
  });
});

// ---- API ROUTES ----
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/posts', require('./routes/postRoutes'));
app.use('/api/comments', require('./routes/commentRoutes'));
app.use('/api/users', require('./routes/userRoutes'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// ---- 404 HANDLER ----
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// ---- ERROR HANDLER ----
app.use(errorHandler);

// ---- SERVER START ----
const PORT = process.env.PORT || 5000;

connectDB()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`BlogSphere server running on port ${PORT}`);
      console.log(`Allowed frontend: ${CLIENT_URL}`);
    });
  })
  .catch((error) => {
    console.error('Database connection failed:', error);
    process.exit(1);
  });
