import mongoose, { Document, Schema } from 'mongoose';

export interface IRoadmap extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  careerGoal: string;
  skills: string[];
  weeks: Array<{
    week: number;
    theme: string;
    tasks: Array<{
      type: 'video' | 'article' | 'quiz' | 'project' | 'practice';
      title: string;
      resource?: string;
      estimatedTime: number;
      completed: boolean;
      completedAt?: Date;
      xpReward: number;
    }>;
  }>;
  totalWeeks: number;
  completionPercent: number;
  isActive: boolean;
  generatedBy: 'ai' | 'manual';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  createdAt: Date;
  updatedAt: Date;
}

const roadmapSchema = new Schema<IRoadmap>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  careerGoal: { type: String, required: true },
  skills: [String],
  weeks: [{
    week: Number,
    theme: String,
    tasks: [{
      type: { type: String, enum: ['video', 'article', 'quiz', 'project', 'practice'] },
      title: String,
      resource: String,
      estimatedTime: { type: Number, default: 30 },
      completed: { type: Boolean, default: false },
      completedAt: Date,
      xpReward: { type: Number, default: 50 },
    }],
  }],
  totalWeeks: { type: Number, default: 8 },
  completionPercent: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  generatedBy: { type: String, enum: ['ai', 'manual'], default: 'ai' },
  difficulty: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
}, { timestamps: true });

export const Roadmap = mongoose.model<IRoadmap>('Roadmap', roadmapSchema);
