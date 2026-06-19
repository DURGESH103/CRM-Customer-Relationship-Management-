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
import { Textarea } from '@/components/ui/textarea';
import { customersApi } from '@/lib/queries';
import { Customer } from '@/types';

interface FormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  company: string;
  jobTitle: string;
  industry: string;
  country: string;
  city: string;
  notes: string;
}

interface Props { open: boolean; onClose: () => void; customer?: Customer | null; }

export function CustomerFormDialog({ open, onClose, customer }: Props) {
  const qc = useQueryClient();
  const { register, handleSubmit, reset } = useForm<FormData>();

  useEffect(() => {
    if (open) {
      const c = customer as (Customer & { country?: string; city?: string }) | null;
      reset({
        firstName: c?.firstName || '',
        lastName: c?.lastName || '',
        email: c?.email || '',
        phone: c?.phone || '',
        company: c?.company || '',
        jobTitle: c?.jobTitle || '',
        industry: c?.industry || '',
        country: c?.country || '',
        city: c?.city || '',
        notes: c?.notes || '',
      });
    }
  }, [open, customer, reset]);

  const mutation = useMutation({
    mutationFn: (data: FormData) =>
      customer ? customersApi.update(customer._id, data as Partial<Customer>) : customersApi.create(data as Partial<Customer>),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] });
      toast.success(customer ? 'Customer updated' : 'Customer created');
      onClose();
    },
    onError: () => toast.error('Operation failed'),
  });

  return (
    <Dialog open={open} onOpenChange={() => onClose()}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{customer ? 'Edit Customer' : 'New Customer'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit(d => mutation.mutate(d))} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs">First Name *</Label>
              <Input {...register('firstName', { required: true })} placeholder="John" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Last Name *</Label>
              <Input {...register('lastName', { required: true })} placeholder="Smith" className="h-9" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" {...register('email')} placeholder="john@company.com" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Phone</Label>
              <Input {...register('phone')} placeholder="+1 555-0000" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Company</Label>
              <Input {...register('company')} placeholder="Acme Corp" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Job Title</Label>
              <Input {...register('jobTitle')} placeholder="CEO" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Industry</Label>
              <Input {...register('industry')} placeholder="Technology" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Country</Label>
              <Input {...register('country')} placeholder="USA" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">City</Label>
              <Input {...register('city')} placeholder="New York" className="h-9" />
            </div>
            <div className="col-span-2 space-y-1">
              <Label className="text-xs">Notes</Label>
              <Textarea {...register('notes')} placeholder="Add notes..." className="resize-none h-20" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
              {customer ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
