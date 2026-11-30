require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./app');
const { connectDB } = require('./config/db');
const { startDeveloperSync } = require('./services/developerSync');
const { initPeerSignaling } = require('./services/peerSocketService');

const { frontendOrigin } = require('./config/runtime');
const origin = frontendOrigin();
const PORT = Number(process.env.PORT ?? 5000);
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) throw new Error('Invalid PORT configuration.');

// Connect to MongoDB
connectDB()
  .then(() => {
    const server = http.createServer(app);

    // Initialize Socket.IO
    const io = new Server(server, {
      cors: {
        origin,
        methods: ['GET', 'POST'],
        credentials: true
      },
      allowRequest: (req, callback) => callback(null, !req.headers.origin || req.headers.origin === origin)
    });

    // Mount Peer WebRTC signaling and real-time event services
    initPeerSignaling(io);

    const syncTimer = startDeveloperSync();
    server.once('close', () => clearInterval(syncTimer));
    server.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 PrepNexx Backend with Socket.IO is running on port ${PORT}`);
    });

    process.on('unhandledRejection', (err) => {
      console.error(`Error: ${err.name}`);
      server.close(() => process.exit(1));
    });
  })
  .catch((err) => {
    console.error(`MongoDB connection error: ${err.name}`);
    process.exit(1);
  });
