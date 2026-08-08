import mongoose, { Document, Schema } from 'mongoose';
import bcrypt from 'bcryptjs';

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  email: string;
  passwordHash: string;
  name: string;
  avatar?: string;
  role: 'student' | 'admin' | 'teacher';
  plan: 'free' | 'premium' | 'student' | 'enterprise';
  googleId?: string;
  isEmailVerified: boolean;
  lastLogin?: Date;
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
  lastStudiedDate?: Date;
  badges: string[];
  preferences: {
    theme: 'dark' | 'light';
    notifications: boolean;
    language: string;
    emailUpdates: boolean;
  };
  onboardingCompleted: boolean;
  resetPasswordToken?: string;
  resetPasswordExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

const userSchema = new Schema<IUser>({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  name: { type: String, required: true, trim: true },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['student', 'admin', 'teacher'], default: 'student' },
  plan: { type: String, enum: ['free', 'premium', 'student', 'enterprise'], default: 'free' },
  googleId: { type: String, sparse: true },
  isEmailVerified: { type: Boolean, default: false },
  lastLogin: { type: Date },
  xp: { type: Number, default: 0 },
  level: { type: Number, default: 1 },
  streak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 },
  lastStudiedDate: { type: Date },
  badges: [{ type: String }],
  preferences: {
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    notifications: { type: Boolean, default: true },
    language: { type: String, default: 'en' },
    emailUpdates: { type: Boolean, default: true },
  },
  onboardingCompleted: { type: Boolean, default: false },
  resetPasswordToken: { type: String, select: false },
  resetPasswordExpires: { type: Date, select: false },
}, { timestamps: true });

// Pre-save: hash password
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash') || !this.passwordHash) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

// Method: compare password
userSchema.methods.comparePassword = async function (candidatePassword: string): Promise<boolean> {
  return bcrypt.compare(candidatePassword, this.passwordHash);
};

// XP level calculation
userSchema.pre('save', function (next) {
  this.level = Math.floor(Math.sqrt(this.xp / 100)) + 1;
  next();
});

export const User = mongoose.model<IUser>('User', userSchema);
