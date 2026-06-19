'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { Plus, MoreHorizontal, Edit, Trash2, Mail, Phone, TrendingDown } from 'lucide-react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { FilterBar } from '@/components/shared/FilterBar';
import { PaginationBar } from '@/components/shared/PaginationBar';
import { TableSkeleton } from '@/components/shared/Skeletons';
import { CustomerFormDialog } from '@/components/leads/CustomerFormDialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { customersApi } from '@/lib/queries';
import { formatDate, formatCurrency } from '@/lib/utils';
import { Customer } from '@/types';

export default function CustomersPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['customers', page, search],
    queryFn: async () => {
      const r = await customersApi.getAll({ page, limit: 20, search });
      return r.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => customersApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['customers'] }); toast.success('Customer deleted'); },
    onError: () => toast.error('Delete failed'),
  });

  const customers: Customer[] = data?.data || [];
  const churnColors: Record<string, string> = {
    low: 'text-emerald-600', medium: 'text-yellow-600', high: 'text-red-600',
  };

  return (
    <DashboardLayout title="Customers">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <FilterBar placeholder="Search customers..." onSearch={q => { setSearch(q); setPage(1); }} />
          <Button size="sm" onClick={() => { setEditCustomer(null); setShowForm(true); }}>
            <Plus className="w-4 h-4 mr-1" /> Add Customer
          </Button>
        </div>

        <Card className="glass-card">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="p-4"><TableSkeleton rows={6} cols={6} /></div>
            ) : customers.length === 0 ? (
              <div className="py-16 text-center text-muted-foreground">
                <p className="text-lg font-medium mb-1">No customers yet</p>
                <p className="text-sm">Convert leads or add customers manually</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/30">
                      {['Name','Contact','Company','Revenue','Churn Risk','Assigned To','Added',''].map(h => (
                        <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c, i) => (
                      <motion.tr
                        key={c._id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-border/50 hover:bg-muted/20 transition-colors"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium">{c.firstName} {c.lastName}</p>
                          {c.jobTitle && <p className="text-xs text-muted-foreground">{c.jobTitle}</p>}
                        </td>
                        <td className="px-4 py-3">
                          {c.email && <div className="flex items-center gap-1 text-xs text-muted-foreground"><Mail className="w-3 h-3" />{c.email}</div>}
                          {c.phone && <div className="flex items-center gap-1 text-xs text-muted-foreground"><Phone className="w-3 h-3" />{c.phone}</div>}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{c.company || '—'}</td>
                        <td className="px-4 py-3 font-medium">{formatCurrency(c.lifetimeValue || 0)}</td>
                        <td className="px-4 py-3">
                          <span className={`flex items-center gap-1 text-xs font-medium ${churnColors[c.churnRisk] || ''}`}>
                            {c.churnRisk === 'high' && <TrendingDown className="w-3 h-3" />}
                            {c.churnRisk}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{c.assignedTo?.name || '—'}</td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">{formatDate(c.createdAt, 'relative')}</td>
                        <td className="px-4 py-3">
                          <DropdownMenu>
                            <DropdownMenuTrigger className="inline-flex items-center justify-center w-7 h-7 rounded-md hover:bg-accent text-muted-foreground hover:text-foreground">
                              <MoreHorizontal className="w-4 h-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => { setEditCustomer(c); setShowForm(true); }} className="gap-2">
                                <Edit className="w-3.5 h-3.5" /> Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => deleteMutation.mutate(c._id)} className="gap-2 text-destructive">
                                <Trash2 className="w-3.5 h-3.5" /> Delete
                              </DropdownMenuItem>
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
      <CustomerFormDialog open={showForm} onClose={() => setShowForm(false)} customer={editCustomer} />
    </DashboardLayout>
  );
}
