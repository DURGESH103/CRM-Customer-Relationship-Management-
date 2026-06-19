import mongoose, { Document, Schema } from 'mongoose';
import { TASK_PRIORITIES } from '../config/constants';

export interface ITask extends Document {
  organization: mongoose.Types.ObjectId;
  title: string;
  description?: string;
  priority: typeof TASK_PRIORITIES[number];
  status: 'pending' | 'in_progress' | 'completed' | 'cancelled';
  assignedTo: mongoose.Types.ObjectId;
  createdBy: mongoose.Types.ObjectId;
  relatedTo?: { model: 'Lead' | 'Customer' | 'Deal'; id: mongoose.Types.ObjectId };
  dueDate?: Date;
  completedAt?: Date;
  reminderAt?: Date;
  isRecurring: boolean;
  recurrence?: { frequency: 'daily' | 'weekly' | 'monthly'; interval: number; endDate?: Date };
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const TaskSchema = new Schema<ITask>(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    title: { type: String, required: true, trim: true },
    description: String,
    priority: { type: String, enum: TASK_PRIORITIES, default: 'medium' },
    status: { type: String, enum: ['pending', 'in_progress', 'completed', 'cancelled'], default: 'pending' },
    assignedTo: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    relatedTo: {
      model: { type: String, enum: ['Lead', 'Customer', 'Deal'] },
      id: { type: Schema.Types.ObjectId },
    },
    dueDate: Date,
    completedAt: Date,
    reminderAt: Date,
    isRecurring: { type: Boolean, default: false },
    recurrence: {
      frequency: { type: String, enum: ['daily', 'weekly', 'monthly'] },
      interval: Number,
      endDate: Date,
    },
    tags: [String],
  },
  { timestamps: true }
);

TaskSchema.index({ organization: 1, assignedTo: 1, status: 1 });
TaskSchema.index({ organization: 1, dueDate: 1 });

export default mongoose.model<ITask>('Task', TaskSchema);
