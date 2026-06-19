import { Router } from 'express';
import * as deals from '../controllers/dealController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', deals.getDeals);
router.get('/forecast', deals.getForecast);
router.post('/', deals.createDeal);
router.get('/:id', deals.getDeal);
router.put('/:id', deals.updateDeal);
router.delete('/:id', deals.deleteDeal);
export default router;
