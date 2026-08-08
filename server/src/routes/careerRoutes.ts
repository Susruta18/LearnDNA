import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
const router = Router();
router.use(protect);
router.post('/resume/analyze', async (_req: any, res: Response) => { res.json({ message: 'Resume analysis endpoint' }); });
router.post('/skill-gap', async (_req: any, res: Response) => { res.json({ message: 'Skill gap analysis endpoint' }); });
router.post('/interview/mock', async (_req: any, res: Response) => { res.json({ message: 'Mock interview endpoint' }); });
export default router;
