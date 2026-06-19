import { Router } from 'express';
import * as tasks from '../controllers/taskController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', tasks.getTasks);
router.post('/', tasks.createTask);
router.put('/:id', tasks.updateTask);
router.delete('/:id', tasks.deleteTask);
export default router;
