import { prisma } from '../config/db.js';
import { Prisma, Task, TaskStatus, TaskPriority } from '@prisma/client';

export interface TaskQueryParams {
  status?: TaskStatus;
  priority?: TaskPriority;
  projectId?: string;
  assigneeId?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
  includeArchived?: boolean;
}

export class TaskRepository {
  async create(data: Prisma.TaskUncheckedCreateInput): Promise<Task> {
    return prisma.task.create({
      data,
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true, key: true } },
      },
    });
  }

  async findById(id: string): Promise<Task | null> {
    return prisma.task.findFirst({
      where: { id, isArchived: false },
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true, key: true } },
        creator: { select: { id: true, name: true, email: true } },
      },
    });
  }

  async update(id: string, data: Prisma.TaskUpdateInput): Promise<Task> {
    return prisma.task.update({
      where: { id },
      data,
      include: {
        assignee: { select: { id: true, name: true, email: true } },
        project: { select: { id: true, name: true, key: true } },
      },
    });
  }

  // Soft delete task
  async softDelete(id: string): Promise<Task> {
    return prisma.task.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  // Find all tasks with advanced pagination, filtering, search, and sorting
  async findAll(params: TaskQueryParams): Promise<{ tasks: Task[]; total: number }> {
    const {
      status,
      priority,
      projectId,
      assigneeId,
      search,
      sortBy = 'createdAt',
      sortOrder = 'desc',
      page = 1,
      limit = 10,
      includeArchived = false,
    } = params;

    const skip = (page - 1) * limit;

    // Compile filter conditions
    const where: Prisma.TaskWhereInput = {
      isArchived: includeArchived ? undefined : false,
    };

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = projectId;
    
    if (assigneeId) {
      where.assigneeId = assigneeId === 'null' ? null : assigneeId;
    }

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    // Execute queries in parallel for high scalability
    const [tasks, total] = await Promise.all([
      prisma.task.findMany({
        where,
        include: {
          assignee: { select: { id: true, name: true, email: true } },
          project: { select: { id: true, name: true, key: true } },
          creator: { select: { id: true, name: true, email: true } },
        },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      prisma.task.count({ where }),
    ]);

    return { tasks, total };
  }

  // Optional: Redis response caching logic hook can go in high-level services
}
