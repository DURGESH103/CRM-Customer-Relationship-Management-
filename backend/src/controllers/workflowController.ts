import { Response } from 'express';
import Workflow from '../models/Workflow';
import { AuthRequest } from '../middleware/auth';

export const getWorkflows = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const workflows = await Workflow.find({ organization: req.user!.organization })
      .populate('createdBy', 'name email').sort({ createdAt: -1 });
    res.json({ success: true, data: workflows });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch workflows' });
  }
};

export const createWorkflow = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const workflow = await Workflow.create({ ...req.body, organization: req.user!.organization, createdBy: req.user!._id });
    res.status(201).json({ success: true, data: workflow });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create workflow', error: (err as Error).message });
  }
};

export const updateWorkflow = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const workflow = await Workflow.findOneAndUpdate(
      { _id: req.params.id, organization: req.user!.organization },
      req.body,
      { new: true }
    );
    if (!workflow) { res.status(404).json({ success: false, message: 'Workflow not found' }); return; }
    res.json({ success: true, data: workflow });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update workflow' });
  }
};

export const deleteWorkflow = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const workflow = await Workflow.findOneAndDelete({ _id: req.params.id, organization: req.user!.organization });
    if (!workflow) { res.status(404).json({ success: false, message: 'Workflow not found' }); return; }
    res.json({ success: true, message: 'Workflow deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete workflow' });
  }
};
