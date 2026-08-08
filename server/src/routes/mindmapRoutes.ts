import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { MindMap } from '../models/MindMap';

const router = Router();
router.use(protect);

// GET /api/mindmaps/me — Get all user's mind maps
router.get('/me', async (req: any, res: Response) => {
  try {
    const mindmaps = await MindMap.find({ userId: req.user!._id })
      .sort({ updatedAt: -1 })
      .select('title topic nodeCount createdAt updatedAt');
    res.json({ mindmaps });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// GET /api/mindmaps/:id — Get a single mind map
router.get('/:id', async (req: any, res: Response) => {
  try {
    const mindmap = await MindMap.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!mindmap) return res.status(404).json({ error: 'Mind map not found' });
    res.json({ mindmap });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/mindmaps — Save a new mind map
router.post('/', async (req: any, res: Response) => {
  try {
    const { title, topic, nodes } = req.body;
    const mindmap = await MindMap.create({
      userId: req.user!._id,
      title: title || topic,
      topic,
      nodes: nodes || [],
      nodeCount: (nodes || []).length,
    });
    res.status(201).json({ mindmap });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// PUT /api/mindmaps/:id — Update a mind map
router.put('/:id', async (req: any, res: Response) => {
  try {
    const mindmap = await MindMap.findOneAndUpdate(
      { _id: req.params.id, userId: req.user!._id },
      { ...req.body, nodeCount: (req.body.nodes || []).length },
      { new: true }
    );
    if (!mindmap) return res.status(404).json({ error: 'Mind map not found' });
    res.json({ mindmap });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// DELETE /api/mindmaps/:id — Delete a mind map
router.delete('/:id', async (req: any, res: Response) => {
  try {
    await MindMap.findOneAndDelete({ _id: req.params.id, userId: req.user!._id });
    res.json({ message: 'Mind map deleted' });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
