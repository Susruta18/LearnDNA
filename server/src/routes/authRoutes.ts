import { Router, Request, Response } from 'express';
import { register, login, logout, getMe, googleCallback } from '../controllers/authController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', register as any);
router.post('/login', login as any);
router.post('/logout', logout as any);
router.get('/me', protect, getMe as any);

export default router;
