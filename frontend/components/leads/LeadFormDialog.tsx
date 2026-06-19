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
import { SelectRoot, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { leadsApi } from '@/lib/queries';
import { Lead, LeadStatus } from '@/types';

interface FormData {
  firstName: string; lastName: string; email: string; phone: string;
  company: string; jobTitle: string; source: string; status: string;
  dealValue: string; notes: string;
}
interface Props { open: boolean; onClose: () => void; lead?: Lead | null; }

export function LeadFormDialog({ open, onClose, lead }: Props) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset, setValue } = useForm<FormData>();

  useEffect(() => {
    if (open) {
      reset({
        firstName: lead?.firstName || '', lastName: lead?.lastName || '',
        email: lead?.email || '', phone: lead?.phone || '',
        company: lead?.company || '', jobTitle: lead?.jobTitle || '',
        source: lead?.source || 'other', status: lead?.status || 'new',
        dealValue: lead?.dealValue?.toString() || '', notes: lead?.notes || '',
      });
    }
  }, [open, lead, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) => {
      const payload: Partial<Lead> = { ...data, status: data.status as LeadStatus, dealValue: data.dealValue ? Number(data.dealValue) : undefined };
      return lead ? leadsApi.update(lead._id, payload) : leadsApi.create(payload);
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); toast.success(lead ? 'Lead updated' : 'Lead created'); onClose(); },
    onError: () => toast.error('Operation failed'),
  });

  const STATUSES: LeadStatus[] = ['new','contacted','qualified','proposal','negotiation','won','lost'];
  const SOURCES = ['website','referral','social','email','cold_call','event','other'];

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>{lead ? 'Edit Lead' : 'New Lead'}</DialogTitle></DialogHeader>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">First Name *</Label>
              <Input placeholder="John" {...register('firstName', { required: 'Required' })} className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Last Name *</Label>
              <Input placeholder="Smith" {...register('lastName', { required: 'Required' })} className="h-9" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" placeholder="john@company.com" {...register('email')} className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Phone</Label>
              <Input placeholder="+1 555-0000" {...register('phone')} className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Company</Label>
              <Input placeholder="Acme Corp" {...register('company')} className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Job Title</Label>
              <Input placeholder="CEO" {...register('jobTitle')} className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Deal Value ($)</Label>
              <Input type="number" placeholder="10000" {...register('dealValue')} className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Status</Label>
              <SelectRoot defaultValue={lead?.status || 'new'} onValueChange={(v: string) => setValue('status', v)}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map(s => <SelectItem key={s} value={s} className="capitalize">{s}</SelectItem>)}
                </SelectContent>
              </SelectRoot>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Source</Label>
              <SelectRoot defaultValue={lead?.source || 'other'} onValueChange={(v: string) => setValue('source', v)}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {SOURCES.map(s => <SelectItem key={s} value={s} className="capitalize">{s.replace('_',' ')}</SelectItem>)}
                </SelectContent>
              </SelectRoot>
            </div>
            <div className="col-span-2 space-y-1">
              <Label className="text-xs">Notes</Label>
              <Textarea placeholder="Add notes..." {...register('notes')} className="resize-none h-20" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {lead ? 'Update' : 'Create Lead'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
