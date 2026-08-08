import mongoose, { Document, Schema } from 'mongoose';

export interface IAIChat extends Document {
  userId: mongoose.Types.ObjectId;
  sessionTitle: string;
  mode: 'tutor' | 'career' | 'quiz' | 'summary' | 'general';
  messages: Array<{
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
    tokens?: number;
  }>;
  context?: {
    courseId?: string;
    videoId?: string;
    noteId?: string;
    topic?: string;
  };
  totalTokens: number;
  createdAt: Date;
  updatedAt: Date;
}

const aiChatSchema = new Schema<IAIChat>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  sessionTitle: { type: String, default: 'New Chat' },
  mode: { type: String, enum: ['tutor', 'career', 'quiz', 'summary', 'general'], default: 'tutor' },
  messages: [{
    role: { type: String, enum: ['user', 'assistant'], required: true },
    content: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    tokens: Number,
  }],
  context: {
    courseId: String,
    videoId: String,
    noteId: String,
    topic: String,
  },
  totalTokens: { type: Number, default: 0 },
}, { timestamps: true });

export const AIChat = mongoose.model<IAIChat>('AIChat', aiChatSchema);
