import mongoose, { Schema, Document } from 'mongoose';

export interface IMindMapNode {
  id: string;
  label: string;
  parentId: string | null;
  level: number;
  color?: string;
  notes?: string;
}

export interface IMindMap extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  topic: string;
  nodes: IMindMapNode[];
  nodeCount: number;
  createdAt: Date;
  updatedAt: Date;
}

const MindMapNodeSchema = new Schema<IMindMapNode>({
  id:       { type: String, required: true },
  label:    { type: String, required: true },
  parentId: { type: String, default: null },
  level:    { type: Number, default: 0 },
  color:    { type: String, default: '#8B5CF6' },
  notes:    { type: String, default: '' },
}, { _id: false });

const MindMapSchema = new Schema<IMindMap>({
  userId:    { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title:     { type: String, required: true, trim: true },
  topic:     { type: String, required: true, trim: true },
  nodes:     [MindMapNodeSchema],
  nodeCount: { type: Number, default: 0 },
}, { timestamps: true });

export const MindMap = mongoose.model<IMindMap>('MindMap', MindMapSchema);
