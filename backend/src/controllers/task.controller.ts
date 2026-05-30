import { Request, Response, NextFunction } from 'express';
import { TaskService } from '../services/task.service.js';
import { AppError } from '../utils/app-error.js';
import { TaskStatus, TaskPriority } from '@prisma/client';

const taskService = new TaskService();

export class TaskController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('Unauthorized access', 401);
      }

      const task = await taskService.createTask(req.body, userId);
      res.status(201).json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const {
        status,
        priority,
        projectId,
        assigneeId,
        search,
        sortBy,
        sortOrder,
        page,
        limit,
      } = req.query;

      const params = {
        status: status as TaskStatus | undefined,
        priority: priority as TaskPriority | undefined,
        projectId: projectId as string | undefined,
        assigneeId: assigneeId as string | undefined,
        search: search as string | undefined,
        sortBy: sortBy as string | undefined,
        sortOrder: sortOrder as 'asc' | 'desc' | undefined,
        page: page ? parseInt(page as string, 10) : 1,
        limit: limit ? parseInt(limit as string, 10) : 10,
      };

      const result = await taskService.getTasks(params);

      res.status(200).json({
        status: 'success',
        results: result.tasks.length,
        total: result.total,
        page: params.page,
        limit: params.limit,
        pages: Math.ceil(result.total / params.limit),
        data: { tasks: result.tasks },
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const task = await taskService.getTaskById(id);
      res.status(200).json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async update(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('Unauthorized access', 401);
      }

      const task = await taskService.updateTask(id, req.body, userId);
      res.status(200).json({
        status: 'success',
        data: { task },
      });
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const userId = req.user?.id;
      if (!userId) {
        throw new AppError('Unauthorized access', 401);
      }

      const result = await taskService.deleteTask(id, userId);
      res.status(200).json({
        status: 'success',
        ...result,
      });
    } catch (error) {
      next(error);
    }
  }
}
