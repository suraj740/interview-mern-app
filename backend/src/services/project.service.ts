import { ProjectRepository } from '../repositories/project.repository.js';
import { AuditLogRepository } from '../repositories/audit-log.repository.js';
import { AppError } from '../utils/app-error.js';
import { Prisma } from '@prisma/client';

const projectRepository = new ProjectRepository();
const auditLogRepository = new AuditLogRepository();

export class ProjectService {
  async createProject(name: string, description: string | undefined, key: string, userId: string) {
    const uppercaseKey = key.toUpperCase();
    const existingProject = await projectRepository.findByKey(uppercaseKey);
    if (existingProject) {
      throw new AppError(`Project with key ${uppercaseKey} already exists.`, 400);
    }

    const project = await projectRepository.create({
      name,
      description,
      key: uppercaseKey,
      creatorId: userId,
    });

    await auditLogRepository.create('PROJECT_CREATION', `Project ${name} (${uppercaseKey}) created.`, userId);

    return project;
  }

  async getAllProjects() {
    return projectRepository.findAll();
  }

  async getProjectById(id: string) {
    const project = await projectRepository.findById(id);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }
    return project;
  }

  async deleteProject(id: string, userId: string) {
    const project = await projectRepository.findById(id);
    if (!project) {
      throw new AppError('Project not found.', 404);
    }

    await projectRepository.delete(id);
    await auditLogRepository.create('PROJECT_DELETION', `Project ${project.name} was deleted.`, userId);
    return project;
  }
}
