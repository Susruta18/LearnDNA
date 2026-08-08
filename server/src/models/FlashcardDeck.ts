import mongoose, { Document, Schema } from 'mongoose';

export interface IFlashcardDeck extends Document {
  userId: mongoose.Types.ObjectId;
  deckName: string;
  topic: string;
  description?: string;
  cards: Array<{
    front: string;
    back: string;
    easeFactor: number;
    interval: number;
    repetitions: number;
    dueDate: Date;
    reviewCount: number;
    mastered: boolean;
  }>;
  totalCards: number;
  masteredCount: number;
  dueToday: number;
  lastStudied?: Date;
  sourceType: 'ai_generated' | 'manual' | 'notes';
  createdAt: Date;
}

const flashcardSchema = new Schema<IFlashcardDeck>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  deckName: { type: String, required: true },
  topic: { type: String, required: true },
  description: String,
  cards: [{
    front: String,
    back: String,
    easeFactor: { type: Number, default: 2.5 },
    interval: { type: Number, default: 1 },
    repetitions: { type: Number, default: 0 },
    dueDate: { type: Date, default: Date.now },
    reviewCount: { type: Number, default: 0 },
    mastered: { type: Boolean, default: false },
  }],
  totalCards: { type: Number, default: 0 },
  masteredCount: { type: Number, default: 0 },
  dueToday: { type: Number, default: 0 },
  lastStudied: Date,
  sourceType: { type: String, enum: ['ai_generated', 'manual', 'notes'], default: 'ai_generated' },
}, { timestamps: true });

export const FlashcardDeck = mongoose.model<IFlashcardDeck>('FlashcardDeck', flashcardSchema);
