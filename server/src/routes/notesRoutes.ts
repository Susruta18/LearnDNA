import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { Note } from '../models/Note';
const router = Router();
router.use(protect);

router.get('/me', async (req: any, res: Response) => {
  try { const notes = await Note.find({ userId: req.user!._id }).sort({ updatedAt: -1 }); res.json({ notes }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: any, res: Response) => {
  try { const note = await Note.create({ ...req.body, userId: req.user!._id }); res.status(201).json({ note }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.put('/:id', async (req: any, res: Response) => {
  try { const note = await Note.findOneAndUpdate({ _id: req.params.id, userId: req.user!._id }, req.body, { new: true }); res.json({ note }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.delete('/:id', async (req: any, res: Response) => {
  try { await Note.findOneAndDelete({ _id: req.params.id, userId: req.user!._id }); res.json({ message: 'Note deleted' }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
