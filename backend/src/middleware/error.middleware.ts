import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { AppError } from '../utils/app-error.js';
import { logger } from '../config/logger.js';
import { z } from 'zod';
import { Prisma } from '@prisma/client';

export const errorHandler: ErrorRequestHandler = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  let error = { ...err };
  error.message = err.message;
  error.stack = err.stack;

  // Log all errors
  logger.error(`${req.method} ${req.originalUrl} - Error: ${err.message}`, {
    stack: err.stack,
  });

  // Handle Zod schema validation errors
  if (err instanceof z.ZodError) {
    res.status(400).json({
      status: 'fail',
      message: 'Validation failed',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  // Handle Prisma Database constraint errors
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    // Unique constraint violation (e.g. duplicate email)
    if (err.code === 'P2002') {
      const fields = (err.meta?.target as string[]) || [];
      res.status(409).json({
        status: 'fail',
        message: `Duplicate field value: ${fields.join(', ')}. Please use another value.`,
      });
      return;
    }
    // Record not found
    if (err.code === 'P2025') {
      res.status(404).json({
        status: 'fail',
        message: 'Resource not found',
      });
      return;
    }
  }

  // Handle operational errors
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      status: err.statusCode >= 500 ? 'error' : 'fail',
      message: err.message,
    });
    return;
  }

  // Fallback for non-operational or unhandled system errors (e.g. database disconnect)
  const isProduction = process.env.NODE_ENV === 'production';
  res.status(500).json({
    status: 'error',
    message: isProduction ? 'An unexpected system error occurred.' : err.message,
    ...(isProduction ? {} : { stack: err.stack }),
  });
};
