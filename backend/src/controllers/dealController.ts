import { Response } from 'express';
import Deal from '../models/Deal';
import Activity from '../models/Activity';
import Notification from '../models/Notification';
import { AuthRequest } from '../middleware/auth';
import { PIPELINE_STAGES } from '../config/constants';

export const getDeals = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { stage, assignedTo, pipeline = 'default' } = req.query;
    const filter: Record<string, unknown> = { organization: req.user!.organization, pipeline };
    if (stage) filter.stage = stage;
    if (assignedTo) filter.assignedTo = assignedTo;

    const deals = await Deal.find(filter)
      .populate('assignedTo', 'name email avatar')
      .populate('lead', 'firstName lastName email')
      .populate('customer', 'firstName lastName email')
      .sort({ updatedAt: -1 });

    // Group by stage for kanban view
    const kanban = PIPELINE_STAGES.reduce((acc, s) => {
      acc[s] = deals.filter(d => d.stage === s);
      return acc;
    }, {} as Record<string, typeof deals>);

    const pipelineValue = deals.reduce((sum, d) => sum + (d.value || 0), 0);
    res.json({ success: true, data: { deals, kanban, pipelineValue } });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch deals' });
  }
};

export const getDeal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const deal = await Deal.findOne({ _id: req.params.id, organization: req.user!.organization })
      .populate('assignedTo', 'name email avatar')
      .populate('lead customer createdBy', 'firstName lastName email name');
    if (!deal) { res.status(404).json({ success: false, message: 'Deal not found' }); return; }
    res.json({ success: true, data: deal });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch deal' });
  }
};

export const createDeal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const deal = await Deal.create({ ...req.body, organization: req.user!.organization, createdBy: req.user!._id });
    await Activity.create({
      organization: req.user!.organization,
      type: 'status_change',
      subject: `Deal created: ${deal.title}`,
      relatedTo: { model: 'Deal', id: deal._id },
      performedBy: req.user!._id,
    });

    if (deal.assignedTo && deal.assignedTo.toString() !== req.user!._id.toString()) {
      await Notification.create({
        user: deal.assignedTo,
        organization: req.user!.organization,
        type: 'deal_updated',
        title: 'New deal assigned',
        message: `You have been assigned to deal: ${deal.title}`,
        link: `/deals/${deal._id}`,
      });
    }

    res.status(201).json({ success: true, data: deal });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create deal', error: (err as Error).message });
  }
};

export const updateDeal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await Deal.findOne({ _id: req.params.id, organization: req.user!.organization });
    if (!existing) { res.status(404).json({ success: false, message: 'Deal not found' }); return; }

    if (req.body.stage && req.body.stage !== existing.stage) {
      await Activity.create({
        organization: req.user!.organization,
        type: 'status_change',
        subject: `Stage moved: ${existing.stage} → ${req.body.stage}`,
        relatedTo: { model: 'Deal', id: existing._id },
        performedBy: req.user!._id,
      });
    }

    const deal = await Deal.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('assignedTo', 'name email avatar');
    res.json({ success: true, data: deal });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update deal' });
  }
};

export const deleteDeal = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const deal = await Deal.findOneAndDelete({ _id: req.params.id, organization: req.user!.organization });
    if (!deal) { res.status(404).json({ success: false, message: 'Deal not found' }); return; }
    res.json({ success: true, message: 'Deal deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete deal' });
  }
};

export const getForecast = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { month = new Date().getMonth() + 1, year = new Date().getFullYear() } = req.query;
    const startDate = new Date(Number(year), Number(month) - 1, 1);
    const endDate = new Date(Number(year), Number(month), 0);

    const deals = await Deal.find({
      organization: req.user!.organization,
      expectedCloseDate: { $gte: startDate, $lte: endDate },
      stage: { $nin: ['closed_lost'] },
    });

    const forecast = deals.reduce((acc, d) => {
      acc.total += d.value;
      acc.weighted += d.value * (d.probability / 100);
      return acc;
    }, { total: 0, weighted: 0 });

    res.json({ success: true, data: { ...forecast, dealCount: deals.length, deals } });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to generate forecast' });
  }
};
