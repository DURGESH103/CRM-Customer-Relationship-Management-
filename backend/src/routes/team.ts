import { Router } from 'express';
import * as team from '../controllers/teamController';
import { authenticate, authorize } from '../middleware/auth';
import { ROLES } from '../config/constants';

const router = Router();
router.use(authenticate);
router.get('/', team.getTeamMembers);
router.post('/invite', authorize(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), team.inviteTeamMember);
router.put('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), team.updateTeamMember);
router.delete('/:id', authorize(ROLES.SUPER_ADMIN, ROLES.ORG_ADMIN), team.removeTeamMember);
export default router;
