'use client';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { Phone, Mail, Users, CalendarCheck, FileText, Activity } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { activitiesApi } from '@/lib/queries';
import { formatDate } from '@/lib/utils';
import { Activity as ActivityType } from '@/types';

const typeConfig: Record<string, { icon: React.ElementType; color: string; bg: string }> = {
  call:          { icon: Phone,       color: 'text-blue-600',   bg: 'bg-blue-100 dark:bg-blue-950/40' },
  email:         { icon: Mail,        color: 'text-purple-600', bg: 'bg-purple-100 dark:bg-purple-950/40' },
  meeting:       { icon: CalendarCheck, color: 'text-emerald-600', bg: 'bg-emerald-100 dark:bg-emerald-950/40' },
  note:          { icon: FileText,    color: 'text-yellow-600', bg: 'bg-yellow-100 dark:bg-yellow-950/40' },
  task:          { icon: Users,       color: 'text-orange-600', bg: 'bg-orange-100 dark:bg-orange-950/40' },
  status_change: { icon: Activity,    color: 'text-pink-600',   bg: 'bg-pink-100 dark:bg-pink-950/40' },
};

export default function ActivitiesPage() {
  const { data, isLoading } = useQuery({
    queryKey: ['activities'],
    queryFn: async () => {
      const r = await activitiesApi.getAll({ limit: 50 });
      return r.data.data as ActivityType[];
    },
  });

  const activities = data || [];

  return (
    <DashboardLayout title="Activities">
      <div className="max-w-3xl mx-auto space-y-4">
        <Card className="glass-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Activity Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8 text-muted-foreground">Loading activities...</div>
            ) : activities.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Activity className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p>No activities recorded yet</p>
              </div>
            ) : (
              <div className="relative">
                <div className="absolute left-5 top-0 bottom-0 w-px bg-border" />
                <div className="space-y-4">
                  {activities.map((activity, i) => {
                    const cfg = typeConfig[activity.type] || typeConfig.note;
                    const Icon = cfg.icon;
                    return (
                      <motion.div
                        key={activity._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="flex gap-4 relative"
                      >
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 z-10 ${cfg.bg}`}>
                          <Icon className={`w-4 h-4 ${cfg.color}`} />
                        </div>
                        <div className="flex-1 pb-1">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium">{activity.subject}</p>
                              {activity.description && (
                                <p className="text-xs text-muted-foreground mt-0.5">{activity.description}</p>
                              )}
                            </div>
                            <Badge variant="secondary" className="text-[10px] shrink-0 capitalize">{activity.type.replace('_',' ')}</Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs text-muted-foreground">{activity.performedBy?.name}</span>
                            <span className="text-muted-foreground/40">·</span>
                            <span className="text-xs text-muted-foreground">{formatDate(activity.createdAt, 'relative')}</span>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
