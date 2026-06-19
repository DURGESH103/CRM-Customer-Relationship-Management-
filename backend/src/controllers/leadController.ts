import { Response } from 'express';
import Lead from '../models/Lead';
import Activity from '../models/Activity';
import { AuthRequest } from '../middleware/auth';
import { calculateLeadScore, analyzeSentiment } from '../services/aiService';
import fs from 'fs';
import readline from 'readline';

const getPagination = (query: Record<string, string>) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, parseInt(query.limit) || 20);
  return { skip: (page - 1) * limit, limit, page };
};

export const getLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { skip, limit, page } = getPagination(req.query as Record<string, string>);
    const { status, assignedTo, search, sortBy = 'createdAt', order = 'desc' } = req.query;

    const filter: Record<string, unknown> = { organization: req.user!.organization };
    if (status) filter.status = status;
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];

    const [leads, total] = await Promise.all([
      Lead.find(filter)
        .populate('assignedTo', 'name email avatar')
        .sort({ [sortBy as string]: order === 'asc' ? 1 : -1 })
        .skip(skip).limit(limit),
      Lead.countDocuments(filter),
    ]);

    res.json({ success: true, data: leads, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch leads' });
  }
};

export const getLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lead = await Lead.findOne({ _id: req.params.id, organization: req.user!.organization })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');
    if (!lead) { res.status(404).json({ success: false, message: 'Lead not found' }); return; }
    res.json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch lead' });
  }
};

export const createLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { score, label } = await calculateLeadScore(req.body);
    const lead = await Lead.create({
      ...req.body,
      score,
      scoreLabel: label,
      organization: req.user!.organization,
      createdBy: req.user!._id,
    });

    await Activity.create({
      organization: req.user!.organization,
      type: 'status_change',
      subject: `Lead created: ${lead.firstName} ${lead.lastName}`,
      relatedTo: { model: 'Lead', id: lead._id },
      performedBy: req.user!._id,
    });

    res.status(201).json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create lead', error: (err as Error).message });
  }
};

export const updateLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await Lead.findOne({ _id: req.params.id, organization: req.user!.organization });
    if (!existing) { res.status(404).json({ success: false, message: 'Lead not found' }); return; }

    if (req.body.notes && req.body.notes !== existing.notes) {
      req.body.sentiment = await analyzeSentiment(req.body.notes);
    }

    if (req.body.status && req.body.status !== existing.status) {
      await Activity.create({
        organization: req.user!.organization,
        type: 'status_change',
        subject: `Status changed: ${existing.status} → ${req.body.status}`,
        relatedTo: { model: 'Lead', id: existing._id },
        performedBy: req.user!._id,
      });
    }

    const { score, label } = await calculateLeadScore({ ...existing.toObject(), ...req.body });
    const lead = await Lead.findByIdAndUpdate(
      req.params.id,
      { ...req.body, score, scoreLabel: label },
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email avatar');

    res.json({ success: true, data: lead });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to update lead' });
  }
};

export const deleteLead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const lead = await Lead.findOneAndDelete({ _id: req.params.id, organization: req.user!.organization });
    if (!lead) { res.status(404).json({ success: false, message: 'Lead not found' }); return; }
    res.json({ success: true, message: 'Lead deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to delete lead' });
  }
};

export const importLeads = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    if (!req.file) { res.status(400).json({ success: false, message: 'CSV file required' }); return; }

    const leads: Record<string, string>[] = [];
    await new Promise<void>((resolve, reject) => {
      const rl = readline.createInterface({ input: fs.createReadStream(req.file!.path) });
      let headers: string[] = [];
      let first = true;
      rl.on('line', (line) => {
        const cols = line.split(',').map(c => c.trim().replace(/^"|"$/g, ''));
        if (first) { headers = cols; first = false; }
        else {
          const row: Record<string, string> = {};
          headers.forEach((h, i) => { row[h] = cols[i] || ''; });
          leads.push(row);
        }
      });
      rl.on('close', resolve);
      rl.on('error', reject);
    });

    const created = await Promise.all(
      leads.map(async (row) => {
        const { score, label } = await calculateLeadScore(row);
        return {
          ...row,
          score,
          scoreLabel: label,
          organization: req.user!.organization,
          createdBy: req.user!._id,
        };
      })
    );

    const result = await Lead.insertMany(created, { ordered: false });
    fs.unlinkSync(req.file.path);
    res.json({ success: true, message: `${result.length} leads imported`, data: { count: result.length } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Import failed', error: (err as Error).message });
  }
};
