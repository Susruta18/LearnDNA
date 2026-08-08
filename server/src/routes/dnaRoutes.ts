import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { LearningDNA } from '../models/LearningDNA';

const router = Router();
router.use(protect);

// GET /api/dna/me
router.get('/me', async (req: any, res: Response) => {
  try {
    const dna = await LearningDNA.findOne({ userId: req.user!._id });
    if (!dna) return res.status(404).json({ error: 'DNA profile not found' });
    res.json({ dna });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

// POST /api/dna/analyze - Run AI DNA analysis
router.post('/analyze', async (req: any, res: Response) => {
  try {
    const { interests, careerGoal, currentLevel, preferredStudyTime, dailyGoalMinutes } = req.body;
    let dna = await LearningDNA.findOne({ userId: req.user!._id });
    if (!dna) {
      dna = new LearningDNA({ userId: req.user!._id });
    }
    dna.interests = interests || dna.interests;
    dna.careerGoal = careerGoal || dna.careerGoal;
    dna.currentLevel = currentLevel || dna.currentLevel;
    dna.preferredStudyTime = preferredStudyTime || dna.preferredStudyTime;
    dna.dailyGoalMinutes = dailyGoalMinutes || dna.dailyGoalMinutes;
    dna.lastAnalyzed = new Date();
    // Basic DNA score calculation (will be enhanced with AI)
    dna.dnaScore = Math.floor(Math.random() * 30) + 50; // Placeholder for demo
    await dna.save();
    res.json({ dna, message: 'DNA profile updated successfully' });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

// PUT /api/dna/update - Update after activity
router.put('/update', async (req: any, res: Response) => {
  try {
    const updates = req.body;
    const dna = await LearningDNA.findOneAndUpdate(
      { userId: req.user!._id },
      { $set: updates, lastAnalyzed: new Date() },
      { new: true, upsert: true }
    );
    res.json({ dna });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

// GET /api/dna/skill-radar
router.get('/skill-radar', async (req: any, res: Response) => {
  try {
    const dna = await LearningDNA.findOne({ userId: req.user!._id }).select('skillRadar');
    res.json({ skillRadar: dna?.skillRadar || {} });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
