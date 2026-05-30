import { Router } from 'express';
import { TaskController } from '../controllers/task.controller.js';
import { validate } from '../middleware/validate.middleware.js';
import { protect } from '../middleware/auth.middleware.js';
import { createTaskSchema, updateTaskSchema } from '../utils/validation.js';

const router = Router();
const controller = new TaskController();

router.use(protect);

router.post('/', validate(createTaskSchema), controller.create);
router.get('/', controller.getAll);
router.get('/:id', controller.getById);
router.patch('/:id', validate(updateTaskSchema), controller.update);
router.delete('/:id', controller.delete);

export default router;
