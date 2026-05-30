import { Router } from 'express';
import authRoutes from './auth.routes.js';
import projectRoutes from './project.routes.js';
import taskRoutes from './task.routes.js';
import { UserRepository } from '../repositories/user.repository.js';
import { protect } from '../middleware/auth.middleware.js';

const router = Router();
const userRepository = new UserRepository();

router.use('/auth', authRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);

// Simple User query endpoint for assignees listings in UI forms
router.get('/users', protect, async (req, res, next) => {
  try {
    const users = await userRepository.getAll();
    res.status(200).json({
      status: 'success',
      data: { users },
    });
  } catch (error) {
    next(error);
  }
});

export default router;
