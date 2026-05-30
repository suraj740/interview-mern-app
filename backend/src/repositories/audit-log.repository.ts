import { prisma } from '../config/db.js';
import { AuditLog } from '@prisma/client';

export class AuditLogRepository {
  async create(action: string, details: string, userId?: string): Promise<AuditLog> {
    return prisma.auditLog.create({
      data: {
        action,
        details,
        userId,
      },
    });
  }

  async findAll(limit: number = 50): Promise<AuditLog[]> {
    return prisma.auditLog.findMany({
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
  }
}
