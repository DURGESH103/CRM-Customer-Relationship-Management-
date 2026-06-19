import { Router } from 'express';
import * as leads from '../controllers/leadController';
import { authenticate } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authenticate);
router.get('/', leads.getLeads);
router.post('/', leads.createLead);
router.post('/import', upload.single('file'), leads.importLeads);
router.get('/:id', leads.getLead);
router.put('/:id', leads.updateLead);
router.delete('/:id', leads.deleteLead);

export default router;
