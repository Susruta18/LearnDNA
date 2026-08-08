import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { Quiz } from '../models/Quiz';
import { User } from '../models/User';

const router = Router();
router.use(protect);

router.get('/me', async (req: any, res: Response) => {
  try {
    const quizzes = await Quiz.find({ userId: req.user!._id }).sort({ createdAt: -1 });
    res.json({ quizzes });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: any, res: Response) => {
  try {
    const quiz = await Quiz.create({ ...req.body, userId: req.user!._id });
    res.status(201).json({ quiz });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.get('/:id', async (req: any, res: Response) => {
  try {
    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    res.json({ quiz });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/:id/attempt', async (req: any, res: Response) => {
  try {
    const { answers, timeTaken } = req.body;
    const quiz = await Quiz.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    let score = 0;
    const totalPoints = quiz.questions.reduce((a: number, q: any) => a + q.points, 0);
    const evaluated = answers.map((ans: any, i: number) => {
      const q = quiz.questions[i];
      const correct = q?.correctAnswer === ans.answer;
      if (correct) score += q.points;
      return { ...ans, correct };
    });
    quiz.attempts.push({ score, totalPoints, timeTaken, answers: evaluated, date: new Date() });
    quiz.totalAttempts += 1;
    quiz.bestScore = Math.max(quiz.bestScore, score);
    quiz.averageScore = quiz.attempts.reduce((a: number, att: any) => a + att.score, 0) / quiz.attempts.length;
    await quiz.save();
    const xpEarned = Math.floor((score / totalPoints) * 100);
    await User.findByIdAndUpdate(req.user!._id, { $inc: { xp: xpEarned } });
    res.json({ score, totalPoints, percentage: Math.round((score / totalPoints) * 100), xpEarned });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
