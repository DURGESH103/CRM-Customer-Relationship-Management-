import mongoose, { Document, Schema } from 'mongoose';

export interface ICustomer extends Document {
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
  address?: string;
  assignedTo?: mongoose.Types.ObjectId;
  tags: string[];
  notes: string;
  totalRevenue: number;
  lifetimeValue: number;
  churnRisk: 'low' | 'medium' | 'high';
  npsScore?: number;
  customFields: Record<string, unknown>;
  documents: Array<{ name: string; url: string; type: string; uploadedAt: Date }>;
  convertedFromLead?: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CustomerSchema = new Schema<ICustomer>(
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
    address: String,
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User' },
    tags: [String],
    notes: { type: String, default: '' },
    totalRevenue: { type: Number, default: 0 },
    lifetimeValue: { type: Number, default: 0 },
    churnRisk: { type: String, enum: ['low', 'medium', 'high'], default: 'low' },
    npsScore: Number,
    customFields: { type: Schema.Types.Mixed, default: {} },
    documents: [
      {
        name: String,
        url: String,
        type: String,
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    convertedFromLead: { type: Schema.Types.ObjectId, ref: 'Lead' },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

CustomerSchema.index({ organization: 1 });
CustomerSchema.index({ email: 1, organization: 1 });
CustomerSchema.index({ organization: 1, assignedTo: 1 });

export default mongoose.model<ICustomer>('Customer', CustomerSchema);
