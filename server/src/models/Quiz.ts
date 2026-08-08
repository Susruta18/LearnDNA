import mongoose, { Document, Schema } from 'mongoose';

export interface IQuiz extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  topic: string;
  sourceType: 'ai_generated' | 'video' | 'notes' | 'manual';
  sourceId?: string;
  questions: Array<{
    question: string;
    type: 'mcq' | 'true_false' | 'fill_blank' | 'short_answer';
    options: string[];
    correctAnswer: string;
    explanation: string;
    difficulty: 'easy' | 'medium' | 'hard';
    points: number;
  }>;
  attempts: Array<{
    score: number;
    totalPoints: number;
    timeTaken: number;
    answers: Array<{ questionIndex: number; answer: string; correct: boolean }>;
    date: Date;
  }>;
  bestScore: number;
  averageScore: number;
  totalAttempts: number;
  createdAt: Date;
}

const quizSchema = new Schema<IQuiz>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  topic: { type: String, required: true },
  sourceType: { type: String, enum: ['ai_generated', 'video', 'notes', 'manual'], default: 'ai_generated' },
  sourceId: String,
  questions: [{
    question: String,
    type: { type: String, enum: ['mcq', 'true_false', 'fill_blank', 'short_answer'] },
    options: [String],
    correctAnswer: String,
    explanation: String,
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    points: { type: Number, default: 10 },
  }],
  attempts: [{
    score: Number,
    totalPoints: Number,
    timeTaken: Number,
    answers: [{ questionIndex: Number, answer: String, correct: Boolean }],
    date: { type: Date, default: Date.now },
  }],
  bestScore: { type: Number, default: 0 },
  averageScore: { type: Number, default: 0 },
  totalAttempts: { type: Number, default: 0 },
}, { timestamps: true });

export const Quiz = mongoose.model<IQuiz>('Quiz', quizSchema);
