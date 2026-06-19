import { create } from 'zustand';
import { Notification } from '@/types';

interface UIState {
  sidebarOpen: boolean;
  notifications: Notification[];
  unreadCount: number;
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setNotifications: (n: Notification[]) => void;
  setUnreadCount: (count: number) => void;
  markRead: (ids?: string[]) => void;
}

export const useUIStore = create<UIState>((set) => ({
  sidebarOpen: true,
  notifications: [],
  unreadCount: 0,
  toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
  setNotifications: (notifications) => set({ notifications }),
  setUnreadCount: (unreadCount) => set({ unreadCount }),
  markRead: (ids) =>
    set((s) => ({
      notifications: s.notifications.map((n) => (!ids || ids.includes(n._id) ? { ...n, isRead: true } : n)),
      unreadCount: ids ? Math.max(0, s.unreadCount - ids.length) : 0,
    })),
}));
