import { Router, Response } from 'express';
import { protect, restrictTo } from '../middleware/authMiddleware';
import { User } from '../models/User';
const router = Router();
router.use(protect, restrictTo('admin'));

router.get('/users', async (_req: any, res: Response) => {
  try { const users = await User.find().sort({ createdAt: -1 }).limit(100); res.json({ users, count: users.length }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.get('/stats', async (_req: any, res: Response) => {
  try {
    const totalUsers = await User.countDocuments();
    const premiumUsers = await User.countDocuments({ plan: { $ne: 'free' } });
    res.json({ totalUsers, premiumUsers });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
