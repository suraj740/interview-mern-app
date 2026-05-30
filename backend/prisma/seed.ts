import { PrismaClient, Role, TaskStatus, TaskPriority } from '@prisma/client';
import bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seeding...');

  // Clean the database
  await prisma.auditLog.deleteMany();
  await prisma.task.deleteMany();
  await prisma.project.deleteMany();
  await prisma.user.deleteMany();

  console.log('🧹 Database cleaned.');

  // Create Users
  const hashedPassword = await bcryptjs.hash('Password123!', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@taskflow.com',
      name: 'Sarah Connor (Admin)',
      username: 'admin',
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  const member = await prisma.user.create({
    data: {
      email: 'member@taskflow.com',
      name: 'John Doe (Member)',
      username: 'member',
      password: hashedPassword,
      role: Role.MEMBER,
    },
  });

  console.log('👥 Users seeded:', { admin: admin.email, member: member.email });

  // Create Projects
  const projectAlpha = await prisma.project.create({
    data: {
      name: 'Project Alpha (Next-Gen UI)',
      key: 'ALPHA',
      description: 'Designing and implementing the brand new high-performance, glassmorphic customer portal.',
      creatorId: admin.id,
    },
  });

  const projectBeta = await prisma.project.create({
    data: {
      name: 'Project Beta (API Scaling)',
      key: 'BETA',
      description: 'Migrating legacy endpoints to high-performance Fastify servers and setting up Redis cache layer.',
      creatorId: admin.id,
    },
  });

  console.log('📁 Projects seeded:', [projectAlpha.key, projectBeta.key]);

  // Create Tasks for Project Alpha
  const tasksAlpha = [
    {
      title: 'Design high-fidelity UI wireframes',
      description: 'Create the core wireframes for the user settings and dashboard pages.',
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      assigneeId: admin.id,
      creatorId: admin.id,
      projectId: projectAlpha.id,
    },
    {
      title: 'Integrate Tailwind v4 & custom animations',
      description: 'Set up the global Tailwind system and define smooth backdrop-filter transitions.',
      status: TaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      assigneeId: member.id,
      creatorId: admin.id,
      projectId: projectAlpha.id,
    },
    {
      title: 'Implement accessible modal overlays',
      description: 'Ensure dialog modals support keyboard escape and trap focus using React FocusTrap.',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      assigneeId: member.id,
      creatorId: admin.id,
      projectId: projectAlpha.id,
    },
  ];

  // Create Tasks for Project Beta
  const tasksBeta = [
    {
      title: 'Establish Prisma Index optimizations',
      description: 'Create database indexes on isArchived, status, priority, and date fields for massive scale performance.',
      status: TaskStatus.DONE,
      priority: TaskPriority.HIGH,
      assigneeId: admin.id,
      creatorId: admin.id,
      projectId: projectBeta.id,
    },
    {
      title: 'Add Redis cache layer for analytics API',
      description: 'Cache project-level stats for 5 minutes to reduce database read overhead.',
      status: TaskStatus.TODO,
      priority: TaskPriority.MEDIUM,
      assigneeId: null,
      creatorId: admin.id,
      projectId: projectBeta.id,
    },
  ];

  for (const t of [...tasksAlpha, ...tasksBeta]) {
    await prisma.task.create({
      data: t,
    });
  }

  // Add initial Audit Logs
  await prisma.auditLog.create({
    data: {
      action: 'SYSTEM_INITIALIZATION',
      details: 'Database seeded with core roles, 2 projects, and 5 tasks.',
      userId: admin.id,
    },
  });

  console.log('✅ Seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
