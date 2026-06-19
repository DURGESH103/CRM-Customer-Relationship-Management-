import { Router } from 'express';
import * as customers from '../controllers/customerController';
import { authenticate } from '../middleware/auth';

const router = Router();
router.use(authenticate);
router.get('/', customers.getCustomers);
router.post('/', customers.createCustomer);
router.get('/:id', customers.getCustomer);
router.get('/:id/timeline', customers.getCustomerTimeline);
router.put('/:id', customers.updateCustomer);
router.delete('/:id', customers.deleteCustomer);
export default router;
