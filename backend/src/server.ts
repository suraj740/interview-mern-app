import { createServer } from 'http';
import app from './app.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { SocketService } from './services/socket.service.js';
import { prisma } from './config/db.js';

const server = createServer(app);

// Initialize Socket.io WebSockets
SocketService.init(server);

const PORT = env.PORT;

// Start Server
const startServer = async () => {
  try {
    server.listen(PORT, () => {
      logger.info(`🚀 Server running in ${env.NODE_ENV} mode on port ${PORT}`);
      logger.info(`📡 WebSocket Server binded to HTTP server.`);
    });
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

startServer();

// Graceful Shutdown on uncaught errors
process.on('uncaughtException', (err) => {
  logger.error('💥 UNCAUGHT EXCEPTION! Shutting down...', err);
  process.exit(1);
});

process.on('unhandledRejection', (err) => {
  logger.error('💥 UNHANDLED REJECTION! Shutting down...', err);
  server.close(() => {
    prisma.$disconnect();
    process.exit(1);
  });
});

process.on('SIGTERM', () => {
  logger.info('👋 SIGTERM received. Shutting down gracefully...');
  server.close(() => {
    prisma.$disconnect();
    logger.info('⚙️ Process terminated.');
  });
});
