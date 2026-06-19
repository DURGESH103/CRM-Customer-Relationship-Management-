import mongoose, { Document, Schema } from 'mongoose';
import { LEAD_STATUSES, SENTIMENT } from '../config/constants';

export interface ILead extends Document {
  organization: mongoose.Types.ObjectId;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  website?: string;
  industry?: string;
  country?: string;
  city?: string;
  source: string;
  status: typeof LEAD_STATUSES[number];
  score: number;
  scoreLabel: 'hot' | 'warm' | 'cold';
  sentiment: typeof SENTIMENT[number];
  assignedTo?: mongoose.Types.ObjectId;
  tags: string[];
  notes: string;
  dealValue?: number;
  expectedCloseDate?: Date;
  lastContactedAt?: Date;
  customFields: Record<string, unknown>;
  isConverted: boolean;
  convertedAt?: Date;
  convertedTo?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    email: { type: String, lowercase: true, trim: true },
    phone: String,
    company: String,
    jobTitle: String,
    website: String,
    industry: String,
    country: String,
    city: String,
    source: { type: String, enum: ['website', 'referral', 'social', 'email', 'cold_call', 'event', 'other'], default: 'other' },
    status: { type: String, enum: LEAD_STATUSES, default: 'new' },
    score: { type: Number, default: 0, min: 0, max: 100 },
    scoreLabel: { type: String, enum: ['hot', 'warm', 'cold'], default: 'cold' },
    sentiment: { type: String, enum: SENTIMENT, default: 'neutral' },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    tags: [String],
    notes: { type: String, default: '' },
    dealValue: Number,
    expectedCloseDate: Date,
    lastContactedAt: Date,
    customFields: { type: Schema.Types.Mixed, default: {} },
    isConverted: { type: Boolean, default: false },
    convertedAt: Date,
    convertedTo: { type: Schema.Types.ObjectId, ref: 'Customer' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

LeadSchema.index({ organization: 1, status: 1 });
LeadSchema.index({ organization: 1, assignedTo: 1 });
LeadSchema.index({ organization: 1, score: -1 });
LeadSchema.index({ email: 1, organization: 1 });

export default mongoose.model<ILead>('Lead', LeadSchema);
