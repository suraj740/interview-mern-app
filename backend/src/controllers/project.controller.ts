import { Request, Response, NextFunction } from 'express';
import { ProjectService } from '../services/project.service.js';
import { AppError } from '../utils/app-error.js';

const projectService = new ProjectService();

export class ProjectController {
  async create(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { name, description, key } = req.body;
      const userId = req.user?.id;
      
      if (!userId) {
        throw new AppError('Unauthorized access', 401);
      }

      const project = await projectService.createProject(name, description, key, userId);
      res.status(201).json({
        status: 'success',
        data: { project },
      });
    } catch (error) {
      next(error);
    }
  }

  async getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const projects = await projectService.getAllProjects();
      res.status(200).json({
        status: 'success',
        data: { projects },
      });
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const project = await projectService.getProjectById(id);
      res.status(200).json({
        status: 'success',
        data: { project },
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

      await projectService.deleteProject(id, userId);
      res.status(200).json({
        status: 'success',
        message: 'Project deleted successfully.',
      });
    } catch (error) {
      next(error);
    }
  }
}
