import mongoose, { Document, Schema } from 'mongoose';

export interface INote extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  topic: string;
  aiSummary?: string;
  keyPoints: string[];
  source: 'manual' | 'ai_generated' | 'ocr' | 'video';
  sourceRef?: string;
  isPublic: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const noteSchema = new Schema<INote>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  content: { type: String, default: '' },
  tags: [String],
  topic: { type: String, default: '' },
  aiSummary: String,
  keyPoints: [String],
  source: { type: String, enum: ['manual', 'ai_generated', 'ocr', 'video'], default: 'manual' },
  sourceRef: String,
  isPublic: { type: Boolean, default: false },
}, { timestamps: true });

noteSchema.index({ userId: 1, createdAt: -1 });
noteSchema.index({ tags: 1 });

export const Note = mongoose.model<INote>('Note', noteSchema);
