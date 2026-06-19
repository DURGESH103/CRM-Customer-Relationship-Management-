'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { tasksApi, teamApi } from '@/lib/queries';
import { Task } from '@/types';

interface Props { open: boolean; onClose: () => void; task?: Task | null; }

export function TaskFormDialog({ open, onClose, task }: Props) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm<Partial<Task>>();
  const { data: teamData } = useQuery({ queryKey: ['team'], queryFn: async () => (await teamApi.getAll()).data.data });

  useEffect(() => {
    if (open) reset(task || { priority: 'medium', status: 'pending' });
  }, [open, task, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Task>) => task ? tasksApi.update(task._id, data) : tasksApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tasks'] });
      toast.success(task ? 'Task updated' : 'Task created');
      onClose();
    },
    onError: () => toast.error('Operation failed'),
  });

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{task ? 'Edit Task' : 'New Task'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Title *</Label>
            <Input {...register('title', { required: true })} placeholder="Task title" className="h-9" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Description</Label>
            <Textarea {...register('description')} placeholder="Details..." className="resize-none h-16" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Priority</Label>
              <Select defaultValue={task?.priority || 'medium'} onValueChange={v => setValue('priority', v as Task['priority'])}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['low','medium','high','urgent'].map(p => <SelectItem key={p} value={p} className="capitalize">{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Due Date</Label>
              <Input type="date" {...register('dueDate')} className="h-9" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Assign To</Label>
            <Select onValueChange={v => setValue('assignedTo', v as unknown as Task['assignedTo'])}>
              <SelectTrigger className="h-9"><SelectValue placeholder="Select member" /></SelectTrigger>
              <SelectContent>
                {teamData?.map((m: { _id: string; name: string }) => (
                  <SelectItem key={m._id} value={m._id}>{m.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {task ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
