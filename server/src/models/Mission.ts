import mongoose, { Document, Schema } from 'mongoose';

export interface IMission extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  type: string;
  xp: number;
  done: boolean;
  createdAt: Date;
}

const missionSchema = new Schema<IMission>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  type: { type: String, required: true }, // e.g., 'video', 'practice', 'review'
  xp: { type: Number, default: 50 },
  done: { type: Boolean, default: false },
}, { timestamps: true });

export const Mission = mongoose.model<IMission>('Mission', missionSchema);
