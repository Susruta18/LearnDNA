import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { Roadmap } from '../models/Roadmap';
import { User } from '../models/User';

const router = Router();
router.use(protect);

router.get('/me', async (req: any, res: Response) => {
  try {
    const roadmaps = await Roadmap.find({ userId: req.user!._id, isActive: true }).sort({ createdAt: -1 });
    res.json({ roadmaps });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: any, res: Response) => {
  try {
    const { title, careerGoal, weeks, skills, difficulty } = req.body;
    const roadmap = await Roadmap.create({ userId: req.user!._id, title, careerGoal, weeks, skills, difficulty, totalWeeks: weeks?.length || 8 });
    res.status(201).json({ roadmap });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.get('/:id', async (req: any, res: Response) => {
  try {
    const roadmap = await Roadmap.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });
    res.json({ roadmap });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.put('/:id/task', async (req: any, res: Response) => {
  try {
    const { weekIndex, taskIndex, completed } = req.body;
    const roadmap = await Roadmap.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!roadmap) return res.status(404).json({ error: 'Roadmap not found' });
    if (roadmap.weeks[weekIndex]?.tasks[taskIndex]) {
      roadmap.weeks[weekIndex].tasks[taskIndex].completed = completed;
      roadmap.weeks[weekIndex].tasks[taskIndex].completedAt = completed ? new Date() : undefined;
      // Recalculate completion
      const total = roadmap.weeks.reduce((acc: number, w: any) => acc + w.tasks.length, 0);
      const done = roadmap.weeks.reduce((acc: number, w: any) => acc + w.tasks.filter((t: any) => t.completed).length, 0);
      roadmap.completionPercent = Math.round((done / total) * 100);
      await roadmap.save();
      // Award XP
      if (completed) {
        const xp = roadmap.weeks[weekIndex].tasks[taskIndex].xpReward || 50;
        await User.findByIdAndUpdate(req.user!._id, { $inc: { xp } });
      }
    }
    res.json({ roadmap });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
