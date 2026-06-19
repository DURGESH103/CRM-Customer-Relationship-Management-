import { Router } from 'express';
import * as ai from '../controllers/aiController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.post('/email', ai.generateEmailAI);
router.post('/meeting-summary', ai.summarizeMeetingAI);
router.post('/sentiment', ai.getSentimentAI);
router.post('/recommendations', ai.getRecommendationsAI);
export default router;
