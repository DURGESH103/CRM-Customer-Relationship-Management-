import mongoose, { Document, Schema } from 'mongoose';
import { ACTIVITY_TYPES } from '../config/constants';

export interface IActivity extends Document {
  organization: mongoose.Types.ObjectId;
  type: typeof ACTIVITY_TYPES[number];
  subject: string;
  description?: string;
  relatedTo: { model: 'Lead' | 'Customer' | 'Deal'; id: mongoose.Types.ObjectId };
  performedBy: mongoose.Types.ObjectId;
  participants?: mongoose.Types.ObjectId[];
  scheduledAt?: Date;
  completedAt?: Date;
  duration?: number;
  outcome?: string;
  metadata?: Record<string, unknown>;
  createdAt: Date;
  updatedAt: Date;
}

const ActivitySchema = new Schema<IActivity>(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    type: { type: String, enum: ACTIVITY_TYPES, required: true },
    subject: { type: String, required: true },
    description: String,
    relatedTo: {
      model: { type: String, enum: ['Lead', 'Customer', 'Deal'], required: true },
      id: { type: Schema.Types.ObjectId, required: true, refPath: 'relatedTo.model' },
    },
    performedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    participants: [{ type: Schema.Types.ObjectId, ref: 'User' }],
    scheduledAt: Date,
    completedAt: Date,
    duration: Number,
    outcome: String,
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);

ActivitySchema.index({ organization: 1, 'relatedTo.id': 1 });
ActivitySchema.index({ organization: 1, performedBy: 1 });
ActivitySchema.index({ organization: 1, type: 1, createdAt: -1 });

export default mongoose.model<IActivity>('Activity', ActivitySchema);
