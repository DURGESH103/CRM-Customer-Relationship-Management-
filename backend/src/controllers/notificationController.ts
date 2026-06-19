import { Response } from 'express';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

export const getNotifications = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { unreadOnly } = req.query;
    const filter: Record<string, unknown> = { user: req.user!._id };
    if (unreadOnly === 'true') filter.isRead = false;

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter).sort({ createdAt: -1 }).limit(50),
      Notification.countDocuments({ user: req.user!._id, isRead: false }),
    ]);
    res.json({ success: true, data: notifications, unreadCount });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch notifications' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { ids } = req.body;
    if (ids?.length) {
      await Notification.updateMany({ _id: { $in: ids }, user: req.user!._id }, { isRead: true });
    } else {
      await Notification.updateMany({ user: req.user!._id }, { isRead: true });
    }
    res.json({ success: true, message: 'Notifications marked as read' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update notifications' });
  }
};
