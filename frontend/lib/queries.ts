import api from '@/lib/api';
import { Lead, Customer, Deal, Task, Activity, DashboardStats, ApiResponse } from '@/types';

// Auth
export const authApi = {
  login: (data: { email: string; password: string; twoFactorCode?: string }) => api.post('/auth/login', data),
  register: (data: { name: string; email: string; password: string; organizationName: string }) => api.post('/auth/register', data),
  logout: (refreshToken: string) => api.post('/auth/logout', { refreshToken }),
  forgotPassword: (email: string) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token: string, password: string) => api.post('/auth/reset-password', { token, password }),
  verifyEmail: (token: string) => api.post('/auth/verify-email', { token }),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data: Partial<{ name: string; phone: string; avatar: string }>) => api.put('/auth/me', data),
  setup2FA: () => api.post('/auth/2fa/setup'),
  verify2FA: (token: string) => api.post('/auth/2fa/verify', { token }),
};

// Leads
export const leadsApi = {
  getAll: (params?: Record<string, unknown>) => api.get<ApiResponse<Lead[]>>('/leads', { params }),
  get: (id: string) => api.get<ApiResponse<Lead>>(`/leads/${id}`),
  create: (data: Partial<Lead>) => api.post<ApiResponse<Lead>>('/leads', data),
  update: (id: string, data: Partial<Lead>) => api.put<ApiResponse<Lead>>(`/leads/${id}`, data),
  delete: (id: string) => api.delete(`/leads/${id}`),
  import: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return api.post('/leads/import', form, { headers: { 'Content-Type': 'multipart/form-data' } });
  },
};

// Customers
export const customersApi = {
  getAll: (params?: Record<string, unknown>) => api.get<ApiResponse<Customer[]>>('/customers', { params }),
  get: (id: string) => api.get<ApiResponse<Customer>>(`/customers/${id}`),
  create: (data: Partial<Customer>) => api.post<ApiResponse<Customer>>('/customers', data),
  update: (id: string, data: Partial<Customer>) => api.put<ApiResponse<Customer>>(`/customers/${id}`, data),
  delete: (id: string) => api.delete(`/customers/${id}`),
  getTimeline: (id: string) => api.get<ApiResponse<Activity[]>>(`/customers/${id}/timeline`),
};

// Deals
export const dealsApi = {
  getAll: (params?: Record<string, unknown>) => api.get<ApiResponse<{ deals: Deal[]; kanban: Record<string, Deal[]>; pipelineValue: number }>>('/deals', { params }),
  get: (id: string) => api.get<ApiResponse<Deal>>(`/deals/${id}`),
  create: (data: Partial<Deal>) => api.post<ApiResponse<Deal>>('/deals', data),
  update: (id: string, data: Partial<Deal>) => api.put<ApiResponse<Deal>>(`/deals/${id}`, data),
  delete: (id: string) => api.delete(`/deals/${id}`),
  getForecast: (params?: Record<string, unknown>) => api.get('/deals/forecast', { params }),
};

// Tasks
export const tasksApi = {
  getAll: (params?: Record<string, unknown>) => api.get<ApiResponse<Task[]>>('/tasks', { params }),
  create: (data: Partial<Task>) => api.post<ApiResponse<Task>>('/tasks', data),
  update: (id: string, data: Partial<Task>) => api.put<ApiResponse<Task>>(`/tasks/${id}`, data),
  delete: (id: string) => api.delete(`/tasks/${id}`),
};

// Activities
export const activitiesApi = {
  getAll: (params?: Record<string, unknown>) => api.get<ApiResponse<Activity[]>>('/activities', { params }),
  create: (data: Partial<Activity>) => api.post<ApiResponse<Activity>>('/activities', data),
};

// Analytics
export const analyticsApi = {
  getDashboard: () => api.get<ApiResponse<DashboardStats>>('/analytics/dashboard'),
  getSalesReport: (params?: Record<string, unknown>) => api.get('/analytics/sales-report', { params }),
};

// AI
export const aiApi = {
  generateEmail: (type: string, context: Record<string, string>) => api.post('/ai/email', { type, context }),
  summarizeMeeting: (transcript: string) => api.post('/ai/meeting-summary', { transcript }),
  getSentiment: (text: string) => api.post('/ai/sentiment', { text }),
  getRecommendations: (leadData: Record<string, unknown>) => api.post('/ai/recommendations', { leadData }),
};

// Team
export const teamApi = {
  getAll: () => api.get('/team'),
  invite: (data: { name: string; email: string; role: string }) => api.post('/team/invite', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/team/${id}`, data),
  remove: (id: string) => api.delete(`/team/${id}`),
};

// Notifications
export const notificationsApi = {
  getAll: (params?: Record<string, unknown>) => api.get('/notifications', { params }),
  markRead: (ids?: string[]) => api.put('/notifications/read', { ids }),
};

// Workflows
export const workflowsApi = {
  getAll: () => api.get('/workflows'),
  create: (data: Record<string, unknown>) => api.post('/workflows', data),
  update: (id: string, data: Record<string, unknown>) => api.put(`/workflows/${id}`, data),
  delete: (id: string) => api.delete(`/workflows/${id}`),
};
