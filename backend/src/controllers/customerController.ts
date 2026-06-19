import { Response } from 'express';
import Customer from '../models/Customer';
import Activity from '../models/Activity';
import { AuthRequest } from '../middleware/auth';

const getPagination = (query: Record<string, string>) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const limit = Math.min(100, parseInt(query.limit) || 20);
  return { skip: (page - 1) * limit, limit, page };
};

export const getCustomers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { skip, limit, page } = getPagination(req.query as Record<string, string>);
    const { search, assignedTo } = req.query;
    const filter: Record<string, unknown> = { organization: req.user!.organization };
    if (assignedTo) filter.assignedTo = assignedTo;
    if (search) filter.$or = [
      { firstName: { $regex: search, $options: 'i' } },
      { lastName: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { company: { $regex: search, $options: 'i' } },
    ];

    const [customers, total] = await Promise.all([
      Customer.find(filter).populate('assignedTo', 'name email avatar').sort({ createdAt: -1 }).skip(skip).limit(limit),
      Customer.countDocuments(filter),
    ]);
    res.json({ success: true, data: customers, pagination: { page, limit, total, pages: Math.ceil(total / limit) } });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch customers' });
  }
};

export const getCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findOne({ _id: req.params.id, organization: req.user!.organization })
      .populate('assignedTo', 'name email avatar')
      .populate('createdBy', 'name email');
    if (!customer) { res.status(404).json({ success: false, message: 'Customer not found' }); return; }
    res.json({ success: true, data: customer });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch customer' });
  }
};

export const createCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer = await Customer.create({ ...req.body, organization: req.user!.organization, createdBy: req.user!._id });
    res.status(201).json({ success: true, data: customer });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to create customer', error: (err as Error).message });
  }
};

export const updateCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findOneAndUpdate(
      { _id: req.params.id, organization: req.user!.organization },
      req.body,
      { new: true, runValidators: true }
    ).populate('assignedTo', 'name email avatar');
    if (!customer) { res.status(404).json({ success: false, message: 'Customer not found' }); return; }
    res.json({ success: true, data: customer });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update customer' });
  }
};

export const deleteCustomer = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const customer = await Customer.findOneAndDelete({ _id: req.params.id, organization: req.user!.organization });
    if (!customer) { res.status(404).json({ success: false, message: 'Customer not found' }); return; }
    res.json({ success: true, message: 'Customer deleted' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to delete customer' });
  }
};

export const getCustomerTimeline = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const activities = await Activity.find({ organization: req.user!.organization, 'relatedTo.id': req.params.id })
      .populate('performedBy', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(50);
    res.json({ success: true, data: activities });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch timeline' });
  }
};
