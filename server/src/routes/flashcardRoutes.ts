import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { FlashcardDeck } from '../models/FlashcardDeck';
const router = Router();
router.use(protect);

router.get('/me', async (req: any, res: Response) => {
  try { const decks = await FlashcardDeck.find({ userId: req.user!._id }).sort({ lastStudied: -1 }); res.json({ decks }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.post('/', async (req: any, res: Response) => {
  try {
    const deck = await FlashcardDeck.create({ ...req.body, userId: req.user!._id, totalCards: req.body.cards?.length || 0 });
    res.status(201).json({ deck });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.get('/:id', async (req: any, res: Response) => {
  try { const deck = await FlashcardDeck.findOne({ _id: req.params.id, userId: req.user!._id }); res.json({ deck }); } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

router.put('/:id/review', async (req: any, res: Response) => {
  try {
    const { cardIndex, quality } = req.body;
    const deck = await FlashcardDeck.findOne({ _id: req.params.id, userId: req.user!._id });
    if (!deck) return res.status(404).json({ error: 'Deck not found' });
    const card = deck.cards[cardIndex];
    if (!card) return res.status(400).json({ error: 'Card not found' });
    // SM-2 algorithm
    if (quality >= 3) {
      if (card.repetitions === 0) card.interval = 1;
      else if (card.repetitions === 1) card.interval = 6;
      else card.interval = Math.round(card.interval * card.easeFactor);
      card.repetitions += 1;
    } else {
      card.repetitions = 0;
      card.interval = 1;
    }
    card.easeFactor = Math.max(1.3, card.easeFactor + 0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    card.dueDate = new Date(Date.now() + card.interval * 86400000);
    card.reviewCount += 1;
    card.mastered = card.interval >= 21;
    deck.masteredCount = deck.cards.filter((c: any) => c.mastered).length;
    deck.lastStudied = new Date();
    await deck.save();
    res.json({ card, deck });
  } catch (e) { res.status(500).json({ error: 'Server error' }); }
});

export default router;
