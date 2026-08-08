import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { Notification } from '../models/Notification';

const router = Router();
router.use(protect);

// GET /api/notifications
router.get('/', async (req: any, res: Response) => {
  try {
    const notifications = await Notification.find({ userId: req.user!._id })
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ notifications });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/notifications/read-all
router.put('/read-all', async (req: any, res: Response) => {
  try {
    await Notification.updateMany(
      { userId: req.user!._id, read: false },
      { $set: { read: true } }
    );
    res.json({ message: 'All notifications marked as read' });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

// PUT /api/notifications/:id/read
router.put('/:id/read', async (req: any, res: Response) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      { $set: { read: true } },
      { new: true }
    );
    res.json({ notification });
  } catch (e: any) {
    res.status(500).json({ error: e.message });
  }
});

export default router;
