import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { Mission } from '../models/Mission';
import { Activity } from '../models/Activity';

const router = Router();
router.use(protect);

// GET /api/dashboard/missions
router.get('/missions', async (req: any, res: Response) => {
  try {
    const missions = await Mission.find({ userId: req.user!._id }).sort({ createdAt: -1 });
    res.json({ missions });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/dashboard/missions
router.post('/missions', async (req: any, res: Response) => {
  try {
    const mission = await Mission.create({ ...req.body, userId: req.user!._id });
    res.status(201).json({ mission });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// PUT /api/dashboard/missions/:id/toggle
router.put('/missions/:id/toggle', async (req: any, res: Response) => {
  try {
    const mission = await Mission.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!mission) return res.status(404).json({ error: 'Mission not found' });
    mission.done = !mission.done;
    await mission.save();
    res.json({ mission });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET /api/dashboard/activity
router.get('/activity', async (req: any, res: Response) => {
  try {
    const activity = await Activity.find({ userId: req.user!._id }).sort({ createdAt: -1 }).limit(10);
    res.json({ activity });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/dashboard/activity
router.post('/activity', async (req: any, res: Response) => {
  try {
    const activity = await Activity.create({ ...req.body, userId: req.user!._id });
    res.status(201).json({ activity });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
