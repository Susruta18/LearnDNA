import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
const router = Router();
router.use(protect);

router.get('/overview', async (req: any, res: Response) => {
  res.json({ message: 'Analytics overview - coming soon', userId: req.user!._id });
});

router.get('/streak', async (req: any, res: Response) => {
  res.json({ streak: req.user!.streak, longestStreak: req.user!.longestStreak });
});

export default router;
