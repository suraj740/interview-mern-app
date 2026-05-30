import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import apiRouter from './routes/index.js';
import { errorHandler } from './middleware/error.middleware.js';
import { env } from './config/env.js';
import { logger } from './config/logger.js';
import { prisma } from './config/db.js';

const app = express();

// 1. Core Security Middlewares
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// 2. Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// 3. Rate Limiting to prevent bruteforce & DDoS
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 1000, // Limit each IP to 1000 requests per window
  message: 'Too many requests from this IP, please try again after 15 minutes',
  standardHeaders: true,
  legacyHeaders: false,
});
if (env.NODE_ENV !== 'test') {
  app.use('/api/', limiter);
}

// 4. Global Logging Middleware
app.use((req, res, next) => {
  logger.debug(`📥 Request: ${req.method} ${req.originalUrl}`);
  next();
});

// 4.5. Swagger API Documentation Setup
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'TaskFlow Pro API',
      version: '1.0.0',
      description: 'Production-ready scalable REST API and WebSocket sync layer for TaskFlow Pro',
    },
    servers: [
      {
        url: 'http://localhost:5005/api/v1',
        description: 'Development Server',
      },
    ],
  },
  // Look at source ts files in development and compiled js files in production
  apis: ['./src/routes/*.ts', './dist/routes/*.js', './src/app.ts', './dist/app.js'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Serve Swagger UI on both /api-docs and /apis/api-docs for complete flexibility
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/apis/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));


// 5. Health Check Endpoint
app.get('/health', async (req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      status: 'OK',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        server: 'healthy',
      },
    });
  } catch (err: any) {
    res.status(503).json({
      status: 'DOWN',
      timestamp: new Date().toISOString(),
      services: {
        database: 'disconnected',
        server: 'unhealthy',
      },
      error: env.NODE_ENV === 'development' ? err.message : undefined,
    });
  }
});

// 6. API Route Entry
app.use('/api/v1', apiRouter);

// 7. Fallback route handler (404)
app.use('*', (req, res) => {
  res.status(404).json({
    status: 'fail',
    message: `Route ${req.originalUrl} not found on this server.`,
  });
});

// 8. Global Centralized Error Handler
app.use(errorHandler);

export default app;
