'use client';
import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Plus, Upload, MoreHorizontal, Eye, Edit, Trash2, Mail, Phone } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { FilterBar } from '@/components/shared/FilterBar';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ScoreBadge } from '@/components/shared/ScoreBadge';
import { PaginationBar } from '@/components/shared/PaginationBar';
import { TableSkeleton } from '@/components/shared/Skeletons';
import { LeadFormDialog } from '@/components/leads/LeadFormDialog';
import { LeadDetailSheet } from '@/components/leads/LeadDetailSheet';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { leadsApi } from '@/lib/queries';
import { formatDate, formatCurrency } from '@/lib/utils';
import { Lead } from '@/types';

export default function LeadsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editLead, setEditLead] = useState<Lead | null>(null);
  const [viewLead, setViewLead] = useState<Lead | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['leads', page, search, status],
    queryFn: async () => {
      const r = await leadsApi.getAll({ page, limit: 20, search, status });
      return r.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => leadsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['leads'] }); toast.success('Lead deleted'); },
    onError: () => toast.error('Delete failed'),
  });

  const importMutation = useMutation({
    mutationFn: (file: File) => leadsApi.import(file),
    onSuccess: (r) => { qc.invalidateQueries({ queryKey: ['leads'] }); toast.success(r.data.message); },
    onError: () => toast.error('Import failed'),
  });

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) importMutation.mutate(file);
    e.target.value = '';
  };

  const leads: Lead[] = data?.data || [];

  return (
    <DashboardLayout title="Leads">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterBar
            placeholder="Search leads..."
            onSearch={q => { setSearch(q); setPage(1); }}
            filters={[{
              key: 'status', label: 'Status', options: [
                { label: 'New', value: 'new' }, { label: 'Contacted', value: 'contacted' },
                { label: 'Qualified', value: 'qualified' }, { label: 'Proposal', value: 'proposal' },
                { label: 'Negotiation', value: 'negotiation' }, { label: 'Won', value: 'won' },
                { label: 'Lost', value: 'lost' },
              ]
            }]}
            onFilterChange={(_, v) => { setStatus(v); setPage(1); }}
          />
          <div className="flex gap-2">
            <input ref={fileInputRef} type="file" accept=".csv" className="hidden" onChange={handleImport} />
            <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
              <Upload className="w-4 h-4 mr-1" /> Import CSV
            </Button>
            <Button size="sm" onClick={() => { setEditLead(null); setShowForm(true); }}>
              <Plus className="w-4 h-4 mr-1" /> Add Lead
            </Button>
          </div>
        </div>

        <Card className="glass-card">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4"><TableSkeleton rows={6} cols={6} /></div>
            ) : leads.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">
                <p className="text-lg font-medium mb-1">No leads found</p>
                <p className="text-sm">Add your first lead or import from CSV</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      {['Name','Company','Contact','Status','Score','Deal Value','Created',''].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map((lead, i) => (
                      <motion.tr
                        key={lead._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <button onClick={() => setViewLead(lead)} className="font-medium hover:text-primary text-left">
                            {lead.firstName} {lead.lastName}
                          </button>
                          {lead.jobTitle && <p className="text-xs text-muted-foreground">{lead.jobTitle}</p>}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{lead.company || '—'}</td>
                        <td className="px-4 py-3">
                          {lead.email && <div className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="w-3 h-3" />{lead.email}</div>}
                          {lead.phone && <div className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="w-3 h-3" />{lead.phone}</div>}
                        </td>
                        <td className="px-4 py-3"><StatusBadge status={lead.status} /></td>
                        <td className="px-4 py-3"><ScoreBadge score={lead.score} label={lead.scoreLabel} /></td>
                        <td className="px-4 py-3">{lead.dealValue ? formatCurrency(lead.dealValue) : '—'}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(lead.createdAt, 'relative')}</td>
                        <td className="px-4 py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="inline-flex items-center justify-center w-7 h-7 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground">
                              <MoreHorizontal className="w-4 h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => setViewLead(lead)} className="gap-2"><Eye className="w-3.5 h-3.5" /> View</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => { setEditLead(lead); setShowForm(true); }} className="gap-2"><Edit className="w-3.5 h-3.5" /> Edit</DropdownMenuItem>
                              <DropdownMenuItem onClick={() => deleteMutation.mutate(lead._id)} className="gap-2 text-destructive"><Trash2 className="w-3.5 h-3.5" /> Delete</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {data?.pagination && data.pagination.pages > 1 && (
          <PaginationBar pagination={data.pagination} onPageChange={setPage} />
        )}
      </div>

      <LeadFormDialog open={showForm} onClose={() => setShowForm(false)} lead={editLead} />
      {viewLead && <LeadDetailSheet lead={viewLead} onClose={() => setViewLead(null)} onEdit={(l) => { setViewLead(null); setEditLead(l); setShowForm(true); }} />}
    </DashboardLayout>
  );
}
