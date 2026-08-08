import { Router, Request, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { User } from '../models/User';

const router = Router();

router.use(protect);

// GET /api/users/leaderboard
router.get('/leaderboard', async (_req: any, res: Response) => {
  try {
    const users = await User.find()
      .select('name avatar level xp streak')
      .sort({ xp: -1 })
      .limit(50);
    res.json({ leaderboard: users });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/me
router.get('/me', async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user._id);
    res.json({ user });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

// PUT /api/users/me
router.put('/me', async (req: any, res: Response) => {
  try {
    const allowed = ['name', 'avatar', 'preferences'];
    const updates: any = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[k] = req.body[k]; });
    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ user });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

// DELETE /api/users/me
router.delete('/me', async (req: any, res: Response) => {
  try {
    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account deleted successfully' });
  } catch (e) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/users/me/stats
router.get('/me/stats', async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user._id).select('xp level streak longestStreak badges');
    res.json({ stats: user });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
