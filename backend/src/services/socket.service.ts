import { Server as HttpServer } from 'http';
import { Server, Socket } from 'socket.io';
import { logger } from '../config/logger.js';

let io: Server | null = null;

export class SocketService {
  static init(server: HttpServer): Server {
    io = new Server(server, {
      cors: {
        origin: '*', // Dynamic CORS or '*' for simple scaling configurations
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
      },
    });

    io.on('connection', (socket: Socket) => {
      logger.info(`🔌 Client connected to WebSockets: ${socket.id}`);

      socket.on('join-project', (projectId: string) => {
        socket.join(projectId);
        logger.debug(`Client ${socket.id} joined project room: ${projectId}`);
      });

      socket.on('leave-project', (projectId: string) => {
        socket.leave(projectId);
        logger.debug(`Client ${socket.id} left project room: ${projectId}`);
      });

      socket.on('disconnect', () => {
        logger.info(`🔌 Client disconnected: ${socket.id}`);
      });
    });

    return io;
  }

  static emitTaskEvent(projectId: string, eventType: 'TASK_CREATED' | 'TASK_UPDATED' | 'TASK_DELETED', data: any) {
    if (io) {
      // Emit to everyone in the project room
      io.to(projectId).emit(eventType, data);
      // Also emit generally
      io.emit(eventType, { projectId, ...data });
      logger.debug(`WebSocket Event Emitted: ${eventType} in Project ${projectId}`);
    }
  }
}
