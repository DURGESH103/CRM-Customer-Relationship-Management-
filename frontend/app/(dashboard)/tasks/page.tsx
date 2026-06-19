'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Plus, CheckCircle2, Circle, Clock, Trash2, AlertCircle } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { FilterBar } from '@/components/shared/FilterBar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { TaskFormDialog } from '@/components/leads/TaskFormDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { tasksApi } from '@/lib/queries';
import { formatDate } from '@/lib/utils';
import { Task } from '@/types';
import { cn } from '@/lib/utils';

const priorityIcon = {
  low: <Circle className="w-3.5 h-3.5 text-slate-400" />,
  medium: <Clock className="w-3.5 h-3.5 text-yellow-500" />,
  high: <AlertCircle className="w-3.5 h-3.5 text-orange-500" />,
  urgent: <AlertCircle className="w-3.5 h-3.5 text-red-500" />,
};

export default function TasksPage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [filterStatus, setFilterStatus] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['tasks', filterStatus],
    queryFn: async () => {
      const r = await tasksApi.getAll({ status: filterStatus, limit: 50 });
      return r.data.data as Task[];
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) => tasksApi.update(id, { status } as Partial<Task>),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tasks'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => tasksApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['tasks'] }); toast.success('Task deleted'); },
  });

  const tasks = data || [];
  const overdue = tasks.filter(t => t.status !== 'completed' && t.dueDate && new Date(t.dueDate) < new Date());

  return (
    <DashboardLayout title="Tasks">
      <div className="space-y-4">
        {overdue.length > 0 && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg px-4 py-2.5 flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4 text-destructive shrink-0" />
            <span className="text-destructive font-medium">{overdue.length} overdue task{overdue.length > 1 ? 's' : ''}</span>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterBar
            placeholder="Search tasks..."
            onSearch={() => {}}
            filters={[{
              key: 'status', label: 'Status', options: [
                { label: 'Pending', value: 'pending' },
                { label: 'In Progress', value: 'in_progress' },
                { label: 'Completed', value: 'completed' },
              ]
            }]}
            onFilterChange={(_, v) => setFilterStatus(v)}
          />
          <Button size="sm" onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-1" /> Add Task
          </Button>
        </div>

        <Card className="glass-card">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Loading tasks...</div>
            ) : tasks.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">
                <CheckCircle2 className="w-10 h-10 mx-auto mb-2 opacity-20" />
                <p>No tasks found. Add your first task!</p>
              </div>
            ) : (
              <div className="divide-y divide-border/50">
                {tasks.map((task, i) => {
                  const isOverdue = task.status !== 'completed' && task.dueDate && new Date(task.dueDate) < new Date();
                  const isComplete = task.status === 'completed';
                  return (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: i * 0.02 }}
                      className="flex items-center gap-3 px-4 py-3 hover:bg-muted/20 transition-colors group"
                    >
                      <button
                        onClick={() => toggleMutation.mutate({ id: task._id, status: isComplete ? 'pending' : 'completed' })}
                        className="shrink-0"
                      >
                        {isComplete
                          ? <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500" />
                          : <Circle className="w-4.5 h-4.5 text-muted-foreground hover:text-primary" />
                        }
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={cn('text-sm font-medium', isComplete && 'line-through text-muted-foreground')}>{task.title}</p>
                        {task.description && <p className="text-xs text-muted-foreground truncate">{task.description}</p>}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {priorityIcon[task.priority]}
                        <StatusBadge status={task.status} />
                        {task.dueDate && (
                          <span className={cn('text-xs', isOverdue ? 'text-destructive font-medium' : 'text-muted-foreground')}>
                            {formatDate(task.dueDate)}
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">{task.assignedTo?.name}</span>
                        <button
                          onClick={() => deleteMutation.mutate(task._id)}
                          className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      <TaskFormDialog open={showForm} onClose={() => setShowForm(false)} />
    </DashboardLayout>
  );
}
