'use client';
import { Flame, ThermometerSnowflake, Thermometer } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ScoreBadge({ score, label }: { score: number; label: string }) {
  const config = {
    hot: { icon: Flame, color: 'text-red-500 bg-red-50 dark:bg-red-950/40', border: 'border-red-200 dark:border-red-900' },
    warm: { icon: Thermometer, color: 'text-orange-500 bg-orange-50 dark:bg-orange-950/40', border: 'border-orange-200 dark:border-orange-900' },
    cold: { icon: ThermometerSnowflake, color: 'text-blue-500 bg-blue-50 dark:bg-blue-950/40', border: 'border-blue-200 dark:border-blue-900' },
  }[label] || { icon: Thermometer, color: 'text-gray-500 bg-gray-50', border: 'border-gray-200' };

  const Icon = config.icon;
  return (
    <span className={cn('inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border', config.color, config.border)}>
      <Icon className="w-3 h-3" />
      {score} · {label}
    </span>
  );
}
