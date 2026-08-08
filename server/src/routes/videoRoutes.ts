import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
const router = Router();
router.use(protect);
router.post('/process', async (_req: any, res: Response) => { res.json({ message: 'Video processing endpoint' }); });
router.get('/:id/summary', async (_req: any, res: Response) => { res.json({ summary: 'Video summary will appear here after processing.' }); });
export default router;
