'use client';
import { useQuery } from '@tanstack/react-query';
import { Users, UserCheck, GitBranch, DollarSign, CheckSquare, TrendingUp, Activity } from 'lucide-react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/shared/StatCard';
import { CardSkeleton } from '@/components/shared/Skeletons';
import { analyticsApi } from '@/lib/queries';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const COLORS = ['#6366f1','#22c55e','#f59e0b','#ec4899','#14b8a6','#f97316'];
const tooltipStyle = { borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--foreground)' };

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => { const r = await analyticsApi.getDashboard(); return r.data.data; },
  });

  const revenueTrend = data?.revenueTrend?.map(r => ({
    name: MONTHS[(r._id.month - 1)],
    revenue: r.revenue,
    deals: r.deals,
  })) || [];

  const leadChartData = data?.leadsByStatus?.map(l => ({
    name: l._id.replace('_', ' '),
    value: l.count,
  })) || [];

  const stageData = data?.dealsByStage?.map(d => ({
    name: d._id.replace('_', ' '),
    value: d.count,
    amount: d.value,
  })) || [];

  const container = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.05 } } };
  const item = { hidden: { opacity: 0, y: 10 }, show: { opacity: 1, y: 0 } };

  return (
    <DashboardLayout title="Dashboard">
      <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
        {isLoading ? <CardSkeleton count={6} /> : (
          <motion.div variants={item} className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard title="Total Leads"      value={data?.leads.total || 0}               change={12} icon={Users}       />
            <StatCard title="New This Month"   value={data?.leads.thisMonth || 0}            icon={TrendingUp}  iconColor="text-emerald-500" />
            <StatCard title="Customers"        value={data?.customers.total || 0}            change={8}  icon={UserCheck}  iconColor="text-blue-500" />
            <StatCard title="Open Deals"       value={data?.deals.open || 0}                 icon={GitBranch}   iconColor="text-purple-500" />
            <StatCard title="Monthly Revenue"  value={formatCurrency(data?.revenue.thisMonth || 0)} change={15} icon={DollarSign} iconColor="text-emerald-500" />
            <StatCard title="Open Tasks"       value={data?.tasks.open || 0}                 icon={CheckSquare} iconColor={data?.tasks.overdue ? 'text-red-500' : 'text-yellow-500'} />
          </motion.div>
        )}

        <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="glass-card lg:col-span-2">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Revenue Trend</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <AreaChart data={revenueTrend}>
                  <defs>
                    <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%"  stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(Number(v)/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [formatCurrency(Number(v)), 'Revenue']} />
                  <Area type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} fill="url(#revGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Leads by Status</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={220}>
                <PieChart>
                  <Pie data={leadChartData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" paddingAngle={3}>
                    {leadChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend iconType="circle" iconSize={8} formatter={(v) => <span className="text-xs capitalize">{v}</span>} />
                </PieChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div variants={item} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card className="glass-card">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Pipeline Stages</CardTitle></CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stageData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} className="stroke-border" />
                  <XAxis type="number" tick={{ fontSize: 10 }} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="value" fill="#6366f1" radius={[0,4,4,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card lg:col-span-2">
            <CardHeader className="pb-2"><CardTitle className="text-sm font-medium">Recent Activity</CardTitle></CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-52 overflow-y-auto scrollbar-hide">
                {data?.recentActivities?.length ? data.recentActivities.map(a => (
                  <div key={a._id} className="flex items-start gap-3 text-sm">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center shrink-0 mt-0.5">
                      <Activity className="w-3 h-3 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{a.subject}</p>
                      <p className="text-xs text-muted-foreground">{a.performedBy?.name} · {formatDate(a.createdAt, 'relative')}</p>
                    </div>
                    <Badge variant="secondary" className="text-xs shrink-0">{a.type}</Badge>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center py-8">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>
    </DashboardLayout>
  );
}
