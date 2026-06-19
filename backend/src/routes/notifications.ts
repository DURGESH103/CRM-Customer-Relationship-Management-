import { Router } from 'express';
import * as notifications from '../controllers/notificationController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', notifications.getNotifications);
router.put('/read', notifications.markAsRead);
export default router;
