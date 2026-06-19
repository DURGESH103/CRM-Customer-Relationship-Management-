'use client';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: LucideIcon;
  iconColor?: string;
  prefix?: string;
  suffix?: string;
}

export function StatCard({ title, value, change, icon: Icon, iconColor = 'text-primary', prefix, suffix }: StatCardProps) {
  const positive = change !== undefined && change > 0;
  const negative = change !== undefined && change < 0;

  return (
    <Card className="glass-card hover:shadow-md transition-shadow">
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm text-muted-foreground mb-1">{title}</p>
            <p className="text-2xl font-bold">
              {prefix}{typeof value === 'number' ? value.toLocaleString() : value}{suffix}
            </p>
            {change !== undefined && (
              <div className={cn('flex items-center gap-1 text-xs mt-1.5', positive ? 'text-emerald-600' : negative ? 'text-red-500' : 'text-muted-foreground')}>
                {positive ? <TrendingUp className="w-3 h-3" /> : negative ? <TrendingDown className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
                <span>{Math.abs(change)}% vs last month</span>
              </div>
            )}
          </div>
          <div className={cn('w-10 h-10 rounded-xl flex items-center justify-center bg-primary/10', iconColor === 'text-primary' ? '' : 'bg-opacity-10')}>
            <Icon className={cn('w-5 h-5', iconColor)} />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
