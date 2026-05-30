import { z } from 'zod';
import { TaskStatus, TaskPriority } from '@prisma/client';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters long'),
    name: z.string().min(2, 'Name must be at least 2 characters long'),
    username: z.string().min(3, 'Username must be at least 3 characters long'),
  }),
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Invalid email address'),
    password: z.string().min(1, 'Password is required'),
  }),
});

export const createProjectSchema = z.object({
  body: z.object({
    name: z.string().min(3, 'Project name must be at least 3 characters'),
    description: z.string().optional(),
    key: z.string().min(2, 'Project key must be at least 2 characters').max(6, 'Project key must be 6 characters or less'),
  }),
});

export const createTaskSchema = z.object({
  body: z.object({
    title: z.string().min(3, 'Task title must be at least 3 characters'),
    description: z.string().optional(),
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(TaskPriority).optional(),
    dueDate: z.preprocess((val) => (typeof val === 'string' ? new Date(val) : val), z.date().optional()),
    projectId: z.string().uuid('Invalid Project ID'),
    assigneeId: z.string().uuid('Invalid Assignee ID').nullable().optional(),
  }),
});

export const updateTaskSchema = z.object({
  body: z.object({
    title: z.string().min(3).optional(),
    description: z.string().optional(),
    status: z.nativeEnum(TaskStatus).optional(),
    priority: z.nativeEnum(TaskPriority).optional(),
    dueDate: z.preprocess((val) => (typeof val === 'string' && val ? new Date(val) : val), z.date().nullable().optional()),
    assigneeId: z.string().uuid().nullable().optional(),
  }),
});
