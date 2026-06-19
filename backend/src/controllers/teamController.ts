import { Response } from 'express';
import User from '../models/User';
import { AuthRequest } from '../middleware/auth';
import { ROLES } from '../config/constants';

export const getTeamMembers = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const members = await User.find({ organization: req.user!.organization, isActive: true })
      .select('-password -refreshTokens -twoFactorSecret')
      .sort({ name: 1 });
    res.json({ success: true, data: members });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to fetch team' });
  }
};

export const inviteTeamMember = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, email, role } = req.body;
    const existing = await User.findOne({ email });
    if (existing) { res.status(400).json({ success: false, message: 'Email already in use' }); return; }

    const tempPassword = Math.random().toString(36).slice(-10) + 'A1!';
    const user = await User.create({
      name, email, password: tempPassword,
      role: role || ROLES.SALES_REP,
      organization: req.user!.organization,
    });

    res.status(201).json({ success: true, message: 'Team member invited', data: { id: user._id, name, email } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to invite member', error: (err as Error).message });
  }
};

export const updateTeamMember = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { name, role, isActive } = req.body;
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, organization: req.user!.organization },
      { name, role, isActive },
      { new: true }
    ).select('-password -refreshTokens');
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    res.json({ success: true, data: user });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to update member' });
  }
};

export const removeTeamMember = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const user = await User.findOneAndUpdate(
      { _id: req.params.id, organization: req.user!.organization },
      { isActive: false },
      { new: true }
    );
    if (!user) { res.status(404).json({ success: false, message: 'User not found' }); return; }
    res.json({ success: true, message: 'Member deactivated' });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to remove member' });
  }
};
