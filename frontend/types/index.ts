export type UserRole = 'super_admin' | 'org_admin' | 'sales_manager' | 'sales_rep';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  organization: Organization;
  twoFactorEnabled: boolean;
  isEmailVerified: boolean;
  lastLogin?: string;
  createdAt: string;
}

export interface Organization {
  _id: string;
  name: string;
  slug: string;
  logo?: string;
  plan: 'free' | 'pro' | 'enterprise';
  settings: { currency: string; timezone: string; dateFormat: string };
}

export type LeadStatus = 'new' | 'contacted' | 'qualified' | 'proposal' | 'negotiation' | 'won' | 'lost';
export type LeadScoreLabel = 'hot' | 'warm' | 'cold';
export type Sentiment = 'positive' | 'neutral' | 'negative';

export interface Lead {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  industry?: string;
  source: string;
  status: LeadStatus;
  score: number;
  scoreLabel: LeadScoreLabel;
  sentiment: Sentiment;
  assignedTo?: User;
  tags: string[];
  notes: string;
  dealValue?: number;
  expectedCloseDate?: string;
  lastContactedAt?: string;
  isConverted: boolean;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

export interface Customer {
  _id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  company?: string;
  jobTitle?: string;
  industry?: string;
  assignedTo?: User;
  tags: string[];
  notes: string;
  totalRevenue: number;
  lifetimeValue: number;
  churnRisk: 'low' | 'medium' | 'high';
  npsScore?: number;
  documents: Array<{ name: string; url: string; type: string; uploadedAt: string }>;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

export type PipelineStage = 'prospect' | 'qualified' | 'proposal' | 'negotiation' | 'closed_won' | 'closed_lost';

export interface Deal {
  _id: string;
  title: string;
  value: number;
  currency: string;
  stage: PipelineStage;
  probability: number;
  expectedCloseDate?: string;
  lead?: Lead;
  customer?: Customer;
  assignedTo?: User;
  tags: string[];
  notes: string;
  lostReason?: string;
  createdBy: User;
  createdAt: string;
  updatedAt: string;
}

export type ActivityType = 'call' | 'email' | 'meeting' | 'note' | 'task' | 'status_change';

export interface Activity {
  _id: string;
  type: ActivityType;
  subject: string;
  description?: string;
  relatedTo: { model: string; id: string };
  performedBy: User;
  scheduledAt?: string;
  completedAt?: string;
  duration?: number;
  outcome?: string;
  createdAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface Task {
  _id: string;
  title: string;
  description?: string;
  priority: TaskPriority;
  status: TaskStatus;
  assignedTo: User;
  createdBy: User;
  dueDate?: string;
  completedAt?: string;
  reminderAt?: string;
  isRecurring: boolean;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  type: string;
  title: string;
  message: string;
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface DashboardStats {
  leads: { total: number; thisMonth: number };
  customers: { total: number; thisMonth: number };
  deals: { open: number; closedWon: number };
  revenue: { thisMonth: number };
  tasks: { open: number; overdue: number };
  recentActivities: Activity[];
  leadsByStatus: Array<{ _id: string; count: number }>;
  dealsByStage: Array<{ _id: string; count: number; value: number }>;
  revenueTrend: Array<{ _id: { year: number; month: number }; revenue: number; deals: number }>;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  pagination?: Pagination;
}
