import { Router } from 'express';
import * as activities from '../controllers/activityController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', activities.getActivities);
router.post('/', activities.createActivity);
export default router;
