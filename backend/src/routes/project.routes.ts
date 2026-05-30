import { Router } from 'express';
import { ProjectController } from '../controllers/project.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { protect, restrictTo } from '../middleware/auth.middleware.js';
import { createProjectSchema } from '../utils/validation.js';
import { Role } from '@prisma/client';

const router = Router();
const controller = new ProjectController();

// All projects routes are protected by default
router.use(protect);

router.post('/', restrictTo(Role.ADMIN), validate(createProjectSchema), controller.create);
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.delete('/:id', restrictTo(Role.ADMIN), controller.delete);

export default router;
