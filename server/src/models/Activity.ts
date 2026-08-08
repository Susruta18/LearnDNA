import mongoose, { Document, Schema } from 'mongoose';

export interface IActivity extends Document {
  userId: mongoose.Types.ObjectId;
  type: string;
  label: string;
  score?: string;
  duration?: string;
  cards?: string;
  createdAt: Date;
}

const activitySchema = new Schema<IActivity>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, required: true }, // e.g., 'quiz', 'video', 'flashcard'
  label: { type: String, required: true },
  score: { type: String },
  duration: { type: String },
  cards: { type: String },
}, { timestamps: true });

export const Activity = mongoose.model<IActivity>('Activity', activitySchema);
