'use client';
import { useQuery } from '@tanstack/react-query';
import { Mail, Phone, Building2, MapPin, Tag, Edit, Calendar, DollarSign, Activity } from 'lucide-react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { ScoreBadge } from '@/components/shared/ScoreBadge';
import { activitiesApi } from '@/lib/queries';
import { formatDate, formatCurrency, sentimentColor } from '@/lib/utils';
import { Lead } from '@/types';

interface Props { lead: Lead; onClose: () => void; onEdit: (l: Lead) => void; }

export function LeadDetailSheet({ lead, onClose, onEdit }: Props) {
  const leadWithLocation = lead as Lead & { city?: string; country?: string };

  const { data: activitiesData } = useQuery({
    queryKey: ['activities', lead._id],
    queryFn: async () => {
      const r = await activitiesApi.getAll({ relatedId: lead._id, model: 'Lead' });
      return r.data.data;
    },
  });

  return (
    <Sheet open onOpenChange={() => onClose()}>
      <SheetContent className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div>
              <SheetTitle className="text-xl">{lead.firstName} {lead.lastName}</SheetTitle>
              {lead.jobTitle && <p className="text-sm text-muted-foreground">{lead.jobTitle}{lead.company ? ` · ${lead.company}` : ''}</p>}
            </div>
            <Button variant="outline" size="sm" onClick={() => onEdit(lead)}>
              <Edit className="w-3.5 h-3.5 mr-1" /> Edit
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-1">
            <StatusBadge status={lead.status} />
            <ScoreBadge score={lead.score} label={lead.scoreLabel} />
            <span className={`text-xs font-medium ${sentimentColor(lead.sentiment)}`}>● {lead.sentiment}</span>
          </div>
        </SheetHeader>

        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-2">
            {lead.email && (
              <div className="flex items-center gap-2 text-sm">
                <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                <a href={`mailto:${lead.email}`} className="text-primary hover:underline">{lead.email}</a>
              </div>
            )}
            {lead.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                <a href={`tel:${lead.phone}`} className="hover:underline">{lead.phone}</a>
              </div>
            )}
            {lead.company && (
              <div className="flex items-center gap-2 text-sm">
                <Building2 className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>{lead.company}</span>
              </div>
            )}
            {(leadWithLocation.country || leadWithLocation.city) && (
              <div className="flex items-center gap-2 text-sm">
                <MapPin className="w-4 h-4 text-muted-foreground shrink-0" />
                <span>{[leadWithLocation.city, leadWithLocation.country].filter(Boolean).join(', ')}</span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {lead.dealValue !== undefined && (
              <div className="bg-muted/40 rounded-lg p-3">
                <p className="text-xs text-muted-foreground flex items-center gap-1"><DollarSign className="w-3 h-3" /> Deal Value</p>
                <p className="font-semibold text-sm mt-0.5">{formatCurrency(lead.dealValue)}</p>
              </div>
            )}
            {lead.expectedCloseDate && (
              <div className="bg-muted/40 rounded-lg p-3">
                <p className="text-xs text-muted-foreground flex items-center gap-1"><Calendar className="w-3 h-3" /> Expected Close</p>
                <p className="font-semibold text-sm mt-0.5">{formatDate(lead.expectedCloseDate)}</p>
              </div>
            )}
            <div className="bg-muted/40 rounded-lg p-3">
              <p className="text-xs text-muted-foreground">Source</p>
              <p className="font-semibold text-sm mt-0.5 capitalize">{lead.source?.replace('_',' ')}</p>
            </div>
            <div className="bg-muted/40 rounded-lg p-3">
              <p className="text-xs text-muted-foreground">Created</p>
              <p className="font-semibold text-sm mt-0.5">{formatDate(lead.createdAt)}</p>
            </div>
          </div>

          {lead.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              <Tag className="w-4 h-4 text-muted-foreground" />
              {lead.tags.map(t => <Badge key={t} variant="secondary" className="text-xs">{t}</Badge>)}
            </div>
          )}

          {lead.notes && (
            <div>
              <p className="text-xs font-medium text-muted-foreground mb-1.5">Notes</p>
              <p className="text-sm bg-muted/40 rounded-lg p-3 whitespace-pre-wrap">{lead.notes}</p>
            </div>
          )}

          <Separator />

          <div>
            <p className="text-sm font-medium mb-3 flex items-center gap-2">
              <Activity className="w-4 h-4" /> Activity Timeline
            </p>
            <div className="space-y-3 max-h-64 overflow-y-auto scrollbar-hide">
              {activitiesData?.length ? activitiesData.map(a => (
                <div key={a._id} className="flex gap-3 text-sm">
                  <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 shrink-0" />
                  <div>
                    <p className="font-medium">{a.subject}</p>
                    <p className="text-xs text-muted-foreground">
                      {a.performedBy?.name} · {formatDate(a.createdAt, 'relative')}
                    </p>
                    {a.description && <p className="text-xs text-muted-foreground mt-0.5">{a.description}</p>}
                  </div>
                </div>
              )) : (
                <p className="text-sm text-muted-foreground">No activity yet</p>
              )}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
