import mongoose from 'mongoose';
import { env } from '../config/env';
import { User } from '../models/User';

const DUMMY_USERS = [
  {
    name: 'Alex Chen',
    email: 'demo_alex@learndna.com',
    passwordHash: 'dummy',
    xp: 14500,
    streak: 21,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Alex',
  },
  {
    name: 'Sarah Jenkins',
    email: 'demo_sarah@learndna.com',
    passwordHash: 'dummy',
    xp: 11200,
    streak: 14,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Sarah',
  },
  {
    name: 'CodeNinja',
    email: 'demo_ninja@learndna.com',
    passwordHash: 'dummy',
    xp: 8900,
    streak: 8,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Ninja',
  },
  {
    name: 'DevGuru',
    email: 'demo_guru@learndna.com',
    passwordHash: 'dummy',
    xp: 6400,
    streak: 5,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Guru',
  },
  {
    name: 'AI_Master',
    email: 'demo_master@learndna.com',
    passwordHash: 'dummy',
    xp: 4200,
    streak: 3,
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Master',
  }
];

async function seedLeaderboard() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(env.MONGODB_URI);
    console.log('Connected.');

    console.log('Removing old dummy users...');
    await User.deleteMany({ email: { $regex: /^demo_.*@learndna\.com$/ } });

    console.log('Inserting new dummy users for leaderboard...');
    for (const data of DUMMY_USERS) {
      const user = new User(data);
      // Let the pre-save hook calculate the level
      await user.save();
      console.log(`Inserted: ${user.name} (XP: ${user.xp})`);
    }

    console.log('Leaderboard seeding completed successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding leaderboard:', err);
    process.exit(1);
  }
}

seedLeaderboard();
