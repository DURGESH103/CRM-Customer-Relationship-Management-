import { Response } from 'express';
import Lead from '../models/Lead';
import Customer from '../models/Customer';
import Deal from '../models/Deal';
import Activity from '../models/Activity';
import Task from '../models/Task';
import { AuthRequest } from '../middleware/auth';

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.user!.organization;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    const [
      totalLeads, newLeadsThisMonth, totalCustomers, newCustomersThisMonth,
      totalDeals, closedWonDeals, totalRevenue, openTasks, overdueTasksCount,
      recentActivities, leadsByStatus, dealsByStage,
    ] = await Promise.all([
      Lead.countDocuments({ organization: orgId }),
      Lead.countDocuments({ organization: orgId, createdAt: { $gte: startOfMonth } }),
      Customer.countDocuments({ organization: orgId }),
      Customer.countDocuments({ organization: orgId, createdAt: { $gte: startOfMonth } }),
      Deal.countDocuments({ organization: orgId, stage: { $nin: ['closed_won', 'closed_lost'] } }),
      Deal.countDocuments({ organization: orgId, stage: 'closed_won', updatedAt: { $gte: startOfMonth } }),
      Deal.aggregate([
        { $match: { organization: orgId, stage: 'closed_won', actualCloseDate: { $gte: startOfMonth } } },
        { $group: { _id: null, total: { $sum: '$value' } } },
      ]),
      Task.countDocuments({ organization: orgId, status: { $in: ['pending', 'in_progress'] } }),
      Task.countDocuments({ organization: orgId, status: 'pending', dueDate: { $lt: now } }),
      Activity.find({ organization: orgId }).sort({ createdAt: -1 }).limit(10).populate('performedBy', 'name avatar'),
      Lead.aggregate([{ $match: { organization: orgId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
      Deal.aggregate([{ $match: { organization: orgId } }, { $group: { _id: '$stage', count: { $sum: 1 }, value: { $sum: '$value' } } }]),
    ]);

    // Revenue trend (last 6 months)
    const revenueTrend = await Deal.aggregate([
      { $match: { organization: orgId, stage: 'closed_won', actualCloseDate: { $gte: new Date(now.getFullYear(), now.getMonth() - 5, 1) } } },
      { $group: { _id: { year: { $year: '$actualCloseDate' }, month: { $month: '$actualCloseDate' } }, revenue: { $sum: '$value' }, deals: { $sum: 1 } } },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
    ]);

    res.json({
      success: true,
      data: {
        leads: { total: totalLeads, thisMonth: newLeadsThisMonth },
        customers: { total: totalCustomers, thisMonth: newCustomersThisMonth },
        deals: { open: totalDeals, closedWon: closedWonDeals },
        revenue: { thisMonth: totalRevenue[0]?.total || 0 },
        tasks: { open: openTasks, overdue: overdueTasksCount },
        recentActivities,
        leadsByStatus,
        dealsByStage,
        revenueTrend,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Failed to fetch analytics', error: (err as Error).message });
  }
};

export const getSalesReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const orgId = req.user!.organization;
    const { startDate, endDate } = req.query;
    const start = startDate ? new Date(startDate as string) : new Date(new Date().setDate(1));
    const end = endDate ? new Date(endDate as string) : new Date();

    const [closedDeals, conversionRate, avgDealSize, topReps] = await Promise.all([
      Deal.find({ organization: orgId, stage: 'closed_won', actualCloseDate: { $gte: start, $lte: end } })
        .populate('assignedTo', 'name avatar'),
      Lead.aggregate([
        { $match: { organization: orgId, createdAt: { $gte: start, $lte: end } } },
        { $group: { _id: null, total: { $sum: 1 }, converted: { $sum: { $cond: ['$isConverted', 1, 0] } } } },
      ]),
      Deal.aggregate([
        { $match: { organization: orgId, stage: 'closed_won', actualCloseDate: { $gte: start, $lte: end } } },
        { $group: { _id: null, avg: { $avg: '$value' } } },
      ]),
      Deal.aggregate([
        { $match: { organization: orgId, stage: 'closed_won', actualCloseDate: { $gte: start, $lte: end } } },
        { $group: { _id: '$assignedTo', revenue: { $sum: '$value' }, deals: { $sum: 1 } } },
        { $sort: { revenue: -1 } }, { $limit: 5 },
        { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
        { $unwind: '$user' },
        { $project: { revenue: 1, deals: 1, 'user.name': 1, 'user.avatar': 1 } },
      ]),
    ]);

    const totalRevenue = closedDeals.reduce((sum, d) => sum + d.value, 0);
    const conv = conversionRate[0];

    res.json({
      success: true,
      data: {
        totalRevenue,
        dealCount: closedDeals.length,
        conversionRate: conv ? ((conv.converted / conv.total) * 100).toFixed(1) : 0,
        avgDealSize: avgDealSize[0]?.avg?.toFixed(0) || 0,
        topReps,
        closedDeals,
      },
    });
  } catch {
    res.status(500).json({ success: false, message: 'Failed to generate report' });
  }
};
