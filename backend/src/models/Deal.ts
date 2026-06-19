import mongoose, { Document, Schema } from 'mongoose';
import { PIPELINE_STAGES } from '../config/constants';

export interface IDeal extends Document {
  organization: mongoose.Types.ObjectId;
  title: string;
  value: number;
  currency: string;
  stage: typeof PIPELINE_STAGES[number];
  probability: number;
  expectedCloseDate?: Date;
  actualCloseDate?: Date;
  lead?: mongoose.Types.ObjectId;
  customer?: mongoose.Types.ObjectId;
  assignedTo?: mongoose.Types.ObjectId;
  pipeline: string;
  tags: string[];
  notes: string;
  lostReason?: string;
  forecastCategory: 'pipeline' | 'best_case' | 'commit' | 'closed';
  customFields: Record<string, unknown>;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const DealSchema = new Schema<IDeal>(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    title: { type: String, required: true, trim: true },
    value: { type: Number, required: true, default: 0 },
    currency: { type: String, default: 'USD' },
    stage: { type: String, enum: PIPELINE_STAGES, default: 'prospect' },
    probability: { type: Number, min: 0, max: 100, default: 10 },
    expectedCloseDate: Date,
    actualCloseDate: Date,
    lead: { type: Schema.Types.ObjectId, ref: 'Lead' },
    customer: { type: Schema.Types.ObjectId, ref: 'Customer' },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    pipeline: { type: String, default: 'default' },
    tags: [String],
    notes: { type: String, default: '' },
    lostReason: String,
    forecastCategory: {
      type: String,
      enum: ['pipeline', 'best_case', 'commit', 'closed'],
      default: 'pipeline',
    },
    customFields: { type: Schema.Types.Mixed, default: {} },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

DealSchema.index({ organization: 1, stage: 1 });
DealSchema.index({ organization: 1, assignedTo: 1 });
DealSchema.index({ organization: 1, expectedCloseDate: 1 });

export default mongoose.model<IDeal>('Deal', DealSchema);
