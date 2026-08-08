import { Router, Response } from 'express';
import { protect } from '../middleware/authMiddleware';
import { User } from '../models/User';
import { createNotification } from '../services/notificationService';

const router = Router();
router.use(protect);

// All possible achievements
const ALL_ACHIEVEMENTS = [
  { id: 'first_login',      title: 'First Steps',       description: 'Logged in for the first time',           icon: '👋', xpReward: 50,  category: 'milestone' },
  { id: 'first_quiz',       title: 'Quiz Taker',         description: 'Completed your first quiz',              icon: '📝', xpReward: 100, category: 'learning'  },
  { id: 'first_flashcard',  title: 'Flashcard Fan',      description: 'Created your first flashcard deck',      icon: '📚', xpReward: 75,  category: 'learning'  },
  { id: 'streak_3',         title: '3-Day Streak',       description: 'Learned 3 days in a row',                icon: '🔥', xpReward: 150, category: 'streak'    },
  { id: 'streak_7',         title: 'Week Warrior',       description: 'Maintained a 7-day streak',              icon: '⚡', xpReward: 300, category: 'streak'    },
  { id: 'streak_30',        title: 'Monthly Master',     description: 'Maintained a 30-day streak',             icon: '🏆', xpReward: 1000, category: 'streak'   },
  { id: 'xp_1000',          title: 'XP Hunter',          description: 'Earned 1,000 XP total',                  icon: '⭐', xpReward: 100, category: 'xp'        },
  { id: 'xp_10000',         title: 'XP Legend',          description: 'Earned 10,000 XP total',                 icon: '💎', xpReward: 500, category: 'xp'        },
  { id: 'roadmap_done',     title: 'Roadmap Completer',  description: 'Finished your first learning roadmap',   icon: '🗺️', xpReward: 500, category: 'milestone' },
  { id: 'tutor_chat',       title: 'AI Conversationalist', description: 'Had 10 conversations with AI Tutor',  icon: '🤖', xpReward: 200, category: 'learning'  },
  { id: 'mindmap_made',     title: 'Mind Mapper',        description: 'Created your first mind map',            icon: '🧠', xpReward: 100, category: 'learning'  },
  { id: 'level_5',          title: 'Rising Star',        description: 'Reached Level 5',                        icon: '🌟', xpReward: 250, category: 'milestone' },
  { id: 'level_10',         title: 'Knowledge Seeker',   description: 'Reached Level 10',                       icon: '🎓', xpReward: 500, category: 'milestone' },
  { id: 'night_owl',        title: 'Night Owl',          description: 'Studied after midnight',                  icon: '🦉', xpReward: 75,  category: 'special'   },
  { id: 'early_bird',       title: 'Early Bird',         description: 'Studied before 6 AM',                    icon: '🌅', xpReward: 75,  category: 'special'   },
];

// GET /api/achievements — Get all achievements with unlocked status
router.get('/', async (req: any, res: Response) => {
  try {
    const user = await User.findById(req.user!._id).select('badges xp level streak');
    if (!user) return res.status(404).json({ error: 'User not found' });

    const unlockedIds: string[] = user.badges || [];

    // Auto-unlock based on current stats
    const autoUnlock: string[] = [];
    if ((user.xp || 0) >= 1000)  autoUnlock.push('xp_1000');
    if ((user.xp || 0) >= 10000) autoUnlock.push('xp_10000');
    if ((user.streak || 0) >= 3)  autoUnlock.push('streak_3');
    if ((user.streak || 0) >= 7)  autoUnlock.push('streak_7');
    if ((user.streak || 0) >= 30) autoUnlock.push('streak_30');
    if ((user.level || 1) >= 5)   autoUnlock.push('level_5');
    if ((user.level || 1) >= 10)  autoUnlock.push('level_10');

    // Merge and save new unlocks
    const allUnlocked = [...new Set([...unlockedIds, ...autoUnlock])];
    if (autoUnlock.some(id => !unlockedIds.includes(id))) {
      await User.findByIdAndUpdate(req.user!._id, { badges: allUnlocked });
      
      // Create notifications for newly auto-unlocked achievements
      const newlyUnlocked = autoUnlock.filter(id => !unlockedIds.includes(id));
      for (const id of newlyUnlocked) {
        const ach = ALL_ACHIEVEMENTS.find(a => a.id === id);
        if (ach) {
          await createNotification(req.user!._id.toString(), `Achievement Unlocked: ${ach.title} ${ach.icon}`, `You earned ${ach.xpReward} XP. ${ach.description}`, 'achievement');
        }
      }
    }

    const achievements = ALL_ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked: allUnlocked.includes(a.id),
      unlockedAt: allUnlocked.includes(a.id) ? new Date() : null,
    }));

    const totalXpFromAchievements = achievements
      .filter(a => a.unlocked)
      .reduce((sum, a) => sum + a.xpReward, 0);

    res.json({
      achievements,
      stats: {
        total: ALL_ACHIEVEMENTS.length,
        unlocked: allUnlocked.length,
        totalXpEarned: totalXpFromAchievements,
      }
    });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

// POST /api/achievements/unlock — Unlock a specific achievement
router.post('/unlock', async (req: any, res: Response) => {
  try {
    const { achievementId } = req.body;
    const achievement = ALL_ACHIEVEMENTS.find(a => a.id === achievementId);
    if (!achievement) return res.status(404).json({ error: 'Achievement not found' });

    const user = await User.findById(req.user!._id);
    if (!user) return res.status(404).json({ error: 'User not found' });

    const badges: string[] = user.badges || [];
    if (badges.includes(achievementId)) {
      return res.json({ message: 'Already unlocked', achievement });
    }

    await User.findByIdAndUpdate(req.user!._id, {
      $push: { badges: achievementId },
      $inc: { xp: achievement.xpReward },
    });

    await createNotification(req.user!._id.toString(), `Achievement Unlocked: ${achievement.title} ${achievement.icon}`, `You earned ${achievement.xpReward} XP. ${achievement.description}`, 'achievement');

    res.json({ message: 'Achievement unlocked!', achievement, xpAwarded: achievement.xpReward });
  } catch (e: any) { res.status(500).json({ error: e.message }); }
});

export default router;
