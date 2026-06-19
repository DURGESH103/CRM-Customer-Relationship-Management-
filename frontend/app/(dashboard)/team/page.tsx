'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { UserPlus, MoreHorizontal, UserX } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SelectRoot, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { teamApi } from '@/lib/queries';
import { formatDate } from '@/lib/utils';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';

const roleColors: Record<string, string> = {
  super_admin:   'bg-red-100 text-red-700',
  org_admin:     'bg-purple-100 text-purple-700',
  sales_manager: 'bg-blue-100 text-blue-700',
  sales_rep:     'bg-green-100 text-green-700',
};

interface TeamMember {
  _id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  lastLogin?: string;
}

interface InviteForm {
  name: string;
  email: string;
  role: string;
}

export default function TeamPage() {
  const qc = useQueryClient();
  const [showInvite, setShowInvite] = useState(false);
  const { register, handleSubmit, reset, setValue } = useForm<InviteForm>({ defaultValues: { role: 'sales_rep' } });

  const { data, isLoading } = useQuery({
    queryKey: ['team'],
    queryFn: async () => (await teamApi.getAll()).data.data as TeamMember[],
  });

  const inviteMutation = useMutation({
    mutationFn: (d: InviteForm) => teamApi.invite(d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['team'] });
      toast.success('Member invited');
      setShowInvite(false);
      reset();
    },
    onError: (e: unknown) => {
      const err = e as { response?: { data?: { message?: string } } };
      toast.error(err.response?.data?.message || 'Failed to invite');
    },
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => teamApi.remove(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['team'] }); toast.success('Member deactivated'); },
  });

  const members = data || [];

  return (
    <DashboardLayout title="Team">
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <p className="text-sm text-muted-foreground">{members.length} team member{members.length !== 1 ? 's' : ''}</p>
          <Button size="sm" onClick={() => setShowInvite(true)}>
            <UserPlus className="w-4 h-4 mr-1" /> Invite Member
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {isLoading
            ? Array.from({ length: 3 }).map((_, i) => <div key={i} className="h-36 bg-muted/30 rounded-xl animate-pulse" />)
            : members.map((member, i) => (
              <motion.div key={member._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="glass-card hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-sm font-bold text-primary">
                          {member.name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-medium text-sm">{member.name}</p>
                          <p className="text-xs text-muted-foreground">{member.email}</p>
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger className="inline-flex items-center justify-center w-7 h-7 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground">
                          <MoreHorizontal className="w-4 h-4" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => removeMutation.mutate(member._id)} className="gap-2 text-destructive">
                            <UserX className="w-3.5 h-3.5" /> Deactivate
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="mt-3 flex items-center justify-between">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[member.role] || 'bg-gray-100 text-gray-700'}`}>
                        {member.role?.replace('_',' ')}
                      </span>
                      <span className={`flex items-center gap-1 text-xs ${member.isActive ? 'text-emerald-600' : 'text-muted-foreground'}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${member.isActive ? 'bg-emerald-500' : 'bg-muted-foreground'}`} />
                        {member.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {member.lastLogin && (
                      <p className="text-xs text-muted-foreground mt-2">Last login: {formatDate(member.lastLogin, 'relative')}</p>
                    )}
                  </CardContent>
                </Card>
              </motion.div>
            ))
          }
        </div>
      </div>

      <Dialog open={showInvite} onOpenChange={setShowInvite}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Invite Team Member</DialogTitle></DialogHeader>
          <form onSubmit={handleSubmit(d => inviteMutation.mutate(d))} className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">Full Name</Label>
              <Input {...register('name', { required: true })} placeholder="Jane Smith" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Email</Label>
              <Input type="email" {...register('email', { required: true })} placeholder="jane@company.com" className="h-9" />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">Role</Label>
              <SelectRoot defaultValue="sales_rep" onValueChange={(v: string) => setValue('role', v)}>
                <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales_rep">Sales Rep</SelectItem>
                  <SelectItem value="sales_manager">Sales Manager</SelectItem>
                  <SelectItem value="org_admin">Org Admin</SelectItem>
                </SelectContent>
              </SelectRoot>
            </div>
            <div className="flex justify-end gap-2 pt-1">
              <Button type="button" variant="outline" onClick={() => setShowInvite(false)}>Cancel</Button>
              <Button type="submit" disabled={inviteMutation.isPending}>
                {inviteMutation.isPending && <Loader2 className="w-4 h-4 animate-spin mr-2" />}
                Invite
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}
