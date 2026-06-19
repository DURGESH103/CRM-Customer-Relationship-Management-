'use client';
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Plus, DollarSign, MoreHorizontal, Edit, Trash2, GripVertical } from 'lucide-react';
import {
  DndContext, closestCenter, DragEndEvent,
  useSensor, useSensors, PointerSensor,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { DealFormDialog } from '@/components/pipeline/DealFormDialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { dealsApi } from '@/lib/queries';
import { formatCurrency } from '@/lib/utils';
import { Deal, PipelineStage } from '@/types';

const STAGES: { key: PipelineStage; label: string; color: string }[] = [
  { key: 'prospect',     label: 'Prospect',     color: 'border-t-slate-400' },
  { key: 'qualified',    label: 'Qualified',    color: 'border-t-blue-400' },
  { key: 'proposal',     label: 'Proposal',     color: 'border-t-purple-400' },
  { key: 'negotiation',  label: 'Negotiation',  color: 'border-t-orange-400' },
  { key: 'closed_won',   label: 'Closed Won',   color: 'border-t-emerald-400' },
  { key: 'closed_lost',  label: 'Closed Lost',  color: 'border-t-red-400' },
];

function DealCard({ deal, onEdit, onDelete }: { deal: Deal; onEdit: () => void; onDelete: () => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: deal._id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  return (
    <div ref={setNodeRef} style={style} className="bg-card border border-border rounded-lg p-3 shadow-sm hover:shadow-md transition-shadow group cursor-default">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          <div {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing text-muted-foreground/40 hover:text-muted-foreground shrink-0">
            <GripVertical className="w-3.5 h-3.5" />
          </div>
          <p className="font-medium text-sm truncate">{deal.title}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center w-6 h-6 rounded-md opacity-0 group-hover:opacity-100 hover:bg-accent text-muted-foreground hover:text-foreground shrink-0">
            <MoreHorizontal className="w-3.5 h-3.5" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={onEdit} className="gap-2"><Edit className="w-3.5 h-3.5" /> Edit</DropdownMenuItem>
            <DropdownMenuItem onClick={onDelete} className="gap-2 text-destructive"><Trash2 className="w-3.5 h-3.5" /> Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-2 flex items-center justify-between">
        <span className="text-sm font-semibold text-primary">{formatCurrency(deal.value)}</span>
        <Badge variant="secondary" className="text-[10px] h-4">{deal.probability}%</Badge>
      </div>
      {deal.assignedTo && (
        <div className="mt-2 flex items-center gap-1.5">
          <div className="w-5 h-5 rounded-full bg-primary/20 flex items-center justify-center text-[9px] font-bold text-primary">
            {deal.assignedTo.name?.charAt(0)}
          </div>
          <span className="text-xs text-muted-foreground truncate">{deal.assignedTo.name}</span>
        </div>
      )}
      {deal.expectedCloseDate && (
        <p className="text-[10px] text-muted-foreground mt-1.5">
          Close: {new Date(deal.expectedCloseDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
        </p>
      )}
    </div>
  );
}

export default function PipelinePage() {
  const qc = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editDeal, setEditDeal] = useState<Deal | null>(null);
  const [defaultStage, setDefaultStage] = useState<PipelineStage>('prospect');

  const { data } = useQuery({
    queryKey: ['deals'],
    queryFn: async () => {
      const r = await dealsApi.getAll();
      return r.data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => dealsApi.delete(id),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['deals'] }); toast.success('Deal deleted'); },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({ id, stage }: { id: string; stage: string }) => dealsApi.update(id, { stage } as Partial<Deal>),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['deals'] }),
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const targetStage = STAGES.find(s => s.key === over.id)?.key;
    if (targetStage) updateStageMutation.mutate({ id: active.id as string, stage: targetStage });
  };

  const kanban = data?.kanban || {};
  const pipelineValue = data?.pipelineValue || 0;

  return (
    <DashboardLayout title="Sales Pipeline">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-4 h-4" />
            <span>Total pipeline: <span className="font-semibold text-foreground">{formatCurrency(pipelineValue)}</span></span>
          </div>
          <Button size="sm" onClick={() => { setEditDeal(null); setShowForm(true); }}>
            <Plus className="w-4 h-4 mr-1" /> Add Deal
          </Button>
        </div>

        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <div className="flex gap-3 overflow-x-auto pb-4 scrollbar-hide">
            {STAGES.map(stage => {
              const deals: Deal[] = kanban[stage.key] || [];
              const stageValue = deals.reduce((s, d) => s + d.value, 0);
              return (
                <div key={stage.key} className={`flex-shrink-0 w-64 bg-muted/30 rounded-xl border-t-4 ${stage.color} p-3`}>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide">{stage.label}</p>
                      <p className="text-xs text-muted-foreground">{deals.length} deals · {formatCurrency(stageValue)}</p>
                    </div>
                    <button
                      onClick={() => { setDefaultStage(stage.key); setEditDeal(null); setShowForm(true); }}
                      className="w-6 h-6 rounded-md hover:bg-accent flex items-center justify-center text-muted-foreground hover:text-foreground"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <SortableContext items={deals.map(d => d._id)} strategy={verticalListSortingStrategy}>
                    <div className="space-y-2 min-h-12">
                      {deals.map(deal => (
                        <DealCard
                          key={deal._id}
                          deal={deal}
                          onEdit={() => { setEditDeal(deal); setShowForm(true); }}
                          onDelete={() => deleteMutation.mutate(deal._id)}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </div>
              );
            })}
          </div>
        </DndContext>
      </div>
      <DealFormDialog open={showForm} onClose={() => setShowForm(false)} deal={editDeal} defaultStage={defaultStage} />
    </DashboardLayout>
  );
}
