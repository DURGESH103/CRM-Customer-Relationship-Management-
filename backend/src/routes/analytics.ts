import { Router } from 'express';
import * as analytics from '../controllers/analyticsController';
import { authenticate, authorize } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();
router.use(authenticate);
router.get('/dashboard', analytics.getDashboardStats);
router.get('/sales-report', authorize(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN, ROLES.SALES_MANAGER), analytics.getSalesReport);
export default router;
