import mongoose, { Document, Schema } from 'mongoose';

export interface ILearningDNA extends Document {
  userId: mongoose.Types.ObjectId;
  dnaScore: number;
  learningStyle: 'visual' | 'auditory' | 'kinesthetic' | 'reading';
  learningSpeed: 'slow' | 'medium' | 'fast';
  preferredStudyTime: string;
  attentionSpan: number;
  strongTopics: string[];
  weakTopics: string[];
  quizAccuracy: number;
  consistencyScore: number;
  completionRate: number;
  skillRadar: {
    frontend: number;
    backend: number;
    ai: number;
    data: number;
    devops: number;
    design: number;
    mobile: number;
    security: number;
  };
  dailyGoalMinutes: number;
  weeklyGoalHours: number;
  interests: string[];
  careerGoal: string;
  currentLevel: string;
  history: Array<{
    date: Date;
    dnaScore: number;
    snapshot: Record<string, number>;
  }>;
  lastAnalyzed: Date;
  createdAt: Date;
  updatedAt: Date;
}

const learningDNASchema = new Schema<ILearningDNA>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  dnaScore: { type: Number, default: 0, min: 0, max: 100 },
  learningStyle: { type: String, enum: ['visual', 'auditory', 'kinesthetic', 'reading'], default: 'visual' },
  learningSpeed: { type: String, enum: ['slow', 'medium', 'fast'], default: 'medium' },
  preferredStudyTime: { type: String, default: 'evening' },
  attentionSpan: { type: Number, default: 25 }, // minutes
  strongTopics: [String],
  weakTopics: [String],
  quizAccuracy: { type: Number, default: 0 },
  consistencyScore: { type: Number, default: 0 },
  completionRate: { type: Number, default: 0 },
  skillRadar: {
    frontend: { type: Number, default: 0 },
    backend: { type: Number, default: 0 },
    ai: { type: Number, default: 0 },
    data: { type: Number, default: 0 },
    devops: { type: Number, default: 0 },
    design: { type: Number, default: 0 },
    mobile: { type: Number, default: 0 },
    security: { type: Number, default: 0 },
  },
  dailyGoalMinutes: { type: Number, default: 60 },
  weeklyGoalHours: { type: Number, default: 7 },
  interests: [String],
  careerGoal: { type: String, default: '' },
  currentLevel: { type: String, default: 'beginner' },
  history: [{
    date: { type: Date, default: Date.now },
    dnaScore: Number,
    snapshot: { type: Map, of: Number },
  }],
  lastAnalyzed: { type: Date, default: Date.now },
}, { timestamps: true });

export const LearningDNA = mongoose.model<ILearningDNA>('LearningDNA', learningDNASchema);
