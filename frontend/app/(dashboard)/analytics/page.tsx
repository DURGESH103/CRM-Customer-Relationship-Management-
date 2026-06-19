'use client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { DollarSign, TrendingUp, Target, Award } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { StatCard } from '@/components/shared/StatCard';
import { analyticsApi } from '@/lib/queries';
import { formatCurrency } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend, FunnelChart, Funnel, LabelList,
} from 'recharts';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function AnalyticsPage() {
  const { data: dash } = useQuery({
    queryKey: ['dashboard'],
    queryFn: async () => (await analyticsApi.getDashboard()).data.data,
  });

  const { data: report } = useQuery({
    queryKey: ['sales-report'],
    queryFn: async () => (await analyticsApi.getSalesReport()).data.data,
  });

  const revenueTrend = dash?.revenueTrend?.map(r => ({
    name: MONTHS[r._id.month - 1],
    revenue: r.revenue,
    deals: r.deals,
  })) || [];

  const funnelData = [
    { name: 'Leads',     value: dash?.leads.total || 0,                             fill: '#6366f1' },
    { name: 'Qualified', value: Math.floor((dash?.leads.total || 0) * 0.6),         fill: '#8b5cf6' },
    { name: 'Proposal',  value: Math.floor((dash?.leads.total || 0) * 0.35),        fill: '#a78bfa' },
    { name: 'Closed Won',value: dash?.deals.closedWon || 0,                          fill: '#22c55e' },
  ];

  const tooltipStyle = { borderRadius: 8, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--foreground)' };

  return (
    <DashboardLayout title="Analytics">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard title="Monthly Revenue" value={formatCurrency(dash?.revenue.thisMonth || 0)} change={15} icon={DollarSign} iconColor="text-emerald-500" />
          <StatCard title="Conversion Rate" value={`${report?.conversionRate || 0}%`} change={5} icon={TrendingUp} iconColor="text-blue-500" />
          <StatCard title="Avg Deal Size" value={formatCurrency(Number(report?.avgDealSize || 0))} icon={Target} iconColor="text-purple-500" />
          <StatCard title="Deals Won" value={report?.dealCount || 0} change={8} icon={Award} iconColor="text-yellow-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Revenue vs Deals Closed</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={revenueTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11 }} tickFormatter={v => `$${(Number(v)/1000).toFixed(0)}k`} />
                  <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="revenue" stroke="#6366f1" strokeWidth={2} dot={false} />
                  <Line yAxisId="right" type="monotone" dataKey="deals" stroke="#22c55e" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Sales Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={240}>
                <FunnelChart>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Funnel dataKey="value" data={funnelData} isAnimationActive>
                    <LabelList position="right" fill="var(--foreground)" stroke="none" dataKey="name" style={{ fontSize: 12 }} />
                  </Funnel>
                </FunnelChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {report?.topReps?.length > 0 && (
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center gap-2"><Award className="w-4 h-4" /> Top Sales Reps</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={report.topReps.map((r: { user: { name: string }; revenue: number; deals: number }) => ({
                  name: r.user.name, revenue: r.revenue, deals: r.deals,
                }))}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `$${(Number(v)/1000).toFixed(0)}k`} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[4,4,0,0]} />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        )}
      </motion.div>
    </DashboardLayout>
  );
}
