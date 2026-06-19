'use client';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { dealsApi } from '@/lib/queries';
import { Deal, PipelineStage } from '@/types';

interface Props { open: boolean; onClose: () => void; deal?: Deal | null; defaultStage?: PipelineStage; }

export function DealFormDialog({ open, onClose, deal, defaultStage = 'prospect' }: Props) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<Partial<Deal>>();

  useEffect(() => {
    if (open) {
      reset(deal ? {
        title: deal.title, value: deal.value, stage: deal.stage,
        probability: deal.probability, notes: deal.notes,
      } : { stage: defaultStage, probability: 10, value: 0 });
    }
  }, [open, deal, defaultStage, reset]);

  const mutation = useMutation({
    mutationFn: (data: Partial<Deal>) => deal ? dealsApi.update(deal._id, data) : dealsApi.create(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['deals'] });
      toast.success(deal ? 'Deal updated' : 'Deal created');
      onClose();
    },
    onError: () => toast.error('Operation failed'),
  });

  const stages = ['prospect','qualified','proposal','negotiation','closed_won','closed_lost'];

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{deal ? 'Edit Deal' : 'New Deal'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-3">
          <div className="space-y-1">
            <Label className="text-xs">Deal Title *</Label>
            <Input {...register('title', { required: true })} placeholder="e.g. Enterprise License" className="h-9" />
            {errors.title && <p className="text-xs text-destructive">Required</p>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">Value ($)</Label>
              <Input type="number" {...register('value')} placeholder="10000" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Win Probability (%)</Label>
              <Input type="number" min={0} max={100} {...register('probability')} className="h-9" />
            </div>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Stage</Label>
            <Select defaultValue={deal?.stage || defaultStage} onValueChange={v => setValue('stage', v as PipelineStage)}>
              <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
              <SelectContent>
                {stages.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace('_',' ')}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Expected Close Date</Label>
            <Input type="date" {...register('expectedCloseDate')} className="h-9" />
          </div>
          <div className="space-y-1">
            <Label className="text-xs">Notes</Label>
            <Textarea {...register('notes')} placeholder="Deal notes..." className="resize-none h-16" />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {deal ? 'Update' : 'Create Deal'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
