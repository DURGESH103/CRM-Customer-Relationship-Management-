import mongoose, { Document, Schema } from 'mongoose';
import { PLANS, PLAN_LIMITS } from '../config/constants';

export interface IOrganization extends Document {
  name: string;
  slug: string;
  logo?: string;
  website?: string;
  industry?: string;
  size?: string;
  plan: typeof PLANS[number];
  planExpiresAt?: Date;
  isActive: boolean;
  settings: {
    currency: string;
    timezone: string;
    dateFormat: string;
    fiscalYearStart: number;
  };
  usage: {
    users: number;
    leads: number;
    storageGB: number;
  };
  billing: {
    customerId?: string;
    subscriptionId?: string;
  };
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const OrganizationSchema = new Schema<IOrganization>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true },
    logo: String,
    website: String,
    industry: String,
    size: { type: String, enum: ['1-10', '11-50', '51-200', '201-500', '500+'] },
    plan: { type: String, enum: PLANS, default: 'free' },
    planExpiresAt: Date,
    isActive: { type: Boolean, default: true },
    settings: {
      currency: { type: String, default: 'USD' },
      timezone: { type: String, default: 'UTC' },
      dateFormat: { type: String, default: 'MM/DD/YYYY' },
      fiscalYearStart: { type: Number, default: 1 },
    },
    usage: {
      users: { type: Number, default: 0 },
      leads: { type: Number, default: 0 },
      storageGB: { type: Number, default: 0 },
    },
    billing: {
      customerId: String,
      subscriptionId: String,
    },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

OrganizationSchema.index({ slug: 1 });

export default mongoose.model<IOrganization>('Organization', OrganizationSchema);
