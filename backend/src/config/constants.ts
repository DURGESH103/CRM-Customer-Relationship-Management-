export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ORG_ADMIN: 'org_admin',
  SALES_MANAGER: 'sales_manager',
  SALES_REP: 'sales_rep',
} as const;

export const LEAD_STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'negotiation', 'won', 'lost'] as const;
export const PIPELINE_STAGES = ['prospect', 'qualified', 'proposal', 'negotiation', 'closed_won', 'closed_lost'] as const;
export const ACTIVITY_TYPES = ['call', 'email', 'meeting', 'note', 'task', 'status_change'] as const;
export const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
export const SENTIMENT = ['positive', 'neutral', 'negative'] as const;
export const PLANS = ['free', 'pro', 'enterprise'] as const;

export const PLAN_LIMITS = {
  free: { users: 3, leads: 100, storage: 1 },
  pro: { users: 25, leads: 5000, storage: 50 },
  enterprise: { users: -1, leads: -1, storage: 500 },
};
