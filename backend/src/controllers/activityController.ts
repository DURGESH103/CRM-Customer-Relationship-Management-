import { Response } from 'express';
import Activity from '../models/Activity';
import { AuthRequest } from '../middleware/auth';

export const getActivities = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { relatedId, model, type, page = '1', limit = '20' } = req.query;
    const filter: Record<string, unknown> = { organization: req.user!.organization };
    if (relatedId) filter['relatedTo.id'] = relatedId;
    if (model) filter['relatedTo.model'] = model;
    if (type) filter.type = type;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const [activities, total] = await Promise.all([
      Activity.find(filter).populate('performedBy participants', 'name email avatar').sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit as string)),
      Activity.countDocuments(filter),
    ]);

    res.json({ success: true, data: activities, pagination: { page: parseInt(page as string), limit: parseInt(limit as string), total } });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch activities' });
  }
};

export const createActivity = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const activity = await Activity.create({ ...req.body, organization: req.user!.organization, performedBy: req.user!._id });
    const populated = await Activity.findById(activity._id).populate('performedBy', 'name email avatar');
    res.status(201).json({ success: true, data: populated });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create activity', error: (err as Error).message });
  }
};
