import { TaskRepository, TaskQueryParams } from '../repositories/task.repository.js';
import { ProjectRepository } from '../repositories/project.repository.js';
import { AuditLogRepository } from '../repositories/audit-log.repository.js';
import { SocketService } from './socket.service.js';
import { AppError } from '../utils/app-error.js';
import { Prisma } from '@prisma/client';

const taskRepository = new TaskRepository();
const projectRepository = new ProjectRepository();
const auditLogRepository = new AuditLogRepository();

export class TaskService {
  async createTask(data: Prisma.TaskUncheckedCreateInput, userId: string) {
    const project = await projectRepository.findById(data.projectId);
    if (!project) {
      throw new AppError('Associated project not found.', 404);
    }

    const task = await taskRepository.create({
      ...data,
      creatorId: userId,
    });

    await auditLogRepository.create(
      'TASK_CREATED',
      `Task "${task.title}" was created in project "${project.name}".`,
      userId
    );

    // Emit WebSocket real-time update
    SocketService.emitTaskEvent(task.projectId, 'TASK_CREATED', task);

    return task;
  }

  async getTasks(params: TaskQueryParams) {
    return taskRepository.findAll(params);
  }

  async getTaskById(id: string) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new AppError('Task not found or archived.', 404);
    }
    return task;
  }

  async updateTask(id: string, data: Prisma.TaskUpdateInput, userId: string) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new AppError('Task not found.', 404);
    }

    const updatedTask = await taskRepository.update(id, data);

    await auditLogRepository.create(
      'TASK_UPDATED',
      `Task "${updatedTask.title}" was updated: ${JSON.stringify(data)}.`,
      userId
    );

    // Emit WebSocket real-time update
    SocketService.emitTaskEvent(updatedTask.projectId, 'TASK_UPDATED', updatedTask);

    return updatedTask;
  }

  async deleteTask(id: string, userId: string) {
    const task = await taskRepository.findById(id);
    if (!task) {
      throw new AppError('Task not found.', 404);
    }

    await taskRepository.softDelete(id);

    await auditLogRepository.create(
      'TASK_DELETED',
      `Task "${task.title}" was soft-deleted (archived).`,
      userId
    );

    // Emit WebSocket real-time delete update
    SocketService.emitTaskEvent(task.projectId, 'TASK_DELETED', { id });

    return { id, message: 'Task soft-deleted successfully' };
  }
}
