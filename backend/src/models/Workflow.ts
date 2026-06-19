import mongoose, { Document, Schema } from 'mongoose';

export interface IWorkflow extends Document {
  organization: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  isActive: boolean;
  trigger: {
    type: 'lead_score' | 'lead_status' | 'deal_stage' | 'task_due' | 'custom';
    conditions: Array<{ field: string; operator: string; value: unknown }>;
  };
  actions: Array<{
    type: 'assign_user' | 'create_task' | 'send_email' | 'update_field' | 'send_notification';
    config: Record<string, unknown>;
  }>;
  executionCount: number;
  lastExecutedAt?: Date;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const WorkflowSchema = new Schema<IWorkflow>(
  {
    organization: { type: Schema.Types.ObjectId, ref: 'Organization', required: true },
    name: { type: String, required: true },
    description: String,
    isActive: { type: Boolean, default: true },
    trigger: {
      type: { type: String, enum: ['lead_score', 'lead_status', 'deal_stage', 'task_due', 'custom'] },
      conditions: [{ field: String, operator: String, value: Schema.Types.Mixed }],
    },
    actions: [
      {
        type: { type: String, enum: ['assign_user', 'create_task', 'send_email', 'update_field', 'send_notification'] },
        config: Schema.Types.Mixed,
      },
    ],
    executionCount: { type: Number, default: 0 },
    lastExecutedAt: Date,
    createdBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model<IWorkflow>('Workflow', WorkflowSchema);
