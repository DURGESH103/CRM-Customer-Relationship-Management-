import { Response } from 'express';
import Task from '../models/Task';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';

const getPagination = (query: Record<string, string>) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, parseInt(query.limit) || 20);
  return { skip: (page - 1) * limit, limit, page };
};

export const getTasks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { skip, limit, page } = getPagination(req.query as Record<string, string>);
    const { status, priority, assignedTo, dueDate } = req.query;
    const filter: Record<string, unknown> = { organization: req.user!.organization };
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (dueDate) filter.dueDate = { $lte: new Date(dueDate as string) };

    const [tasks, total] = await Promise.all([
      Task.find(filter).populate('assignedTo createdBy', 'name email avatar').sort({ dueDate: 1, priority: -1 }).skip(skip).limit(limit),
      Task.countDocuments(filter),
    ]);
    res.json({ success: true, data: tasks, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch tasks' });
  }
};

export const createTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const task = await Task.create({ ...req.body, organization: req.user!.organization, createdBy: req.user!._id });

    if (task.assignedTo.toString() !== req.user!._id.toString()) {
      await Notification.create({
        user: task.assignedTo,
        organization: req.user!.organization,
        type: 'lead_assigned',
        title: 'New task assigned',
        message: `New task: ${task.title}`,
        link: `/tasks/${task._id}`,
      });
    }

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create task', error: (err as Error).message });
  }
};

export const updateTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (req.body.status === 'completed') req.body.completedAt = new Date();
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, organization: req.user!.organization },
      req.body,
      { new: true }
    ).populate('assignedTo createdBy', 'name email avatar');
    if (!task) { res.status(404).json({ success: false, message: 'Task not found' }); return; }
    res.json({ success: true, data: task });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update task' });
  }
};

export const deleteTask = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const task = await Task.findOneAndDelete({ _id: req.params.id, organization: req.user!.organization });
    if (!task) { res.status(404).json({ success: false, message: 'Task not found' }); return; }
    res.json({ success: true, message: 'Task deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete task' });
  }
};
