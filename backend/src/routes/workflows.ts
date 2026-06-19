import { Router } from 'express';
import * as workflows from '../controllers/workflowController';
import { authenticate, authorize } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();
router.use(authenticate);
router.use(authorize(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.SALES_MANAGER));
router.get('/', workflows.getWorkflows);
router.post('/', workflows.createWorkflow);
router.put('/:id', workflows.updateWorkflow);
router.delete('/:id', workflows.deleteWorkflow);
export default router;
