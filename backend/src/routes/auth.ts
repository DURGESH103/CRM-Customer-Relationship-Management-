import { Router } from 'express';
import * as auth from '../controllers/authController';
import { authenticate } from '../middleware/auth';

const router = Router();

router.post('/register', auth.register);
router.post('/login', auth.login);
router.post('/refresh-token', auth.refreshToken);
router.post('/logout', authenticate, auth.logout);
router.post('/forgot-password', auth.forgotPassword);
router.post('/reset-password', auth.resetPassword);
router.post('/verify-email', auth.verifyEmail);
router.get('/me', authenticate, auth.getMe);
router.put('/me', authenticate, auth.updateProfile);
router.post('/2fa/setup', authenticate, auth.setup2FA);
router.post('/2fa/verify', authenticate, auth.verify2FA);

export default router;
