'use client';
import { useState } from 'react';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { SelectRoot, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface FilterOption { label: string; value: string; }
interface FilterBarProps {
  onSearch: (q: string) => void;
  filters?: { key: string; label: string; options: FilterOption[] }[];
  onFilterChange?: (key: string, val: string) => void;
  placeholder?: string;
}

export function FilterBar({ onSearch, filters, onFilterChange, placeholder = 'Search...' }: FilterBarProps) {
  const [query, setQuery] = useState('');
  const handleSearch = (v: string) => { setQuery(v); onSearch(v); };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative flex-1 min-w-48">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder={placeholder} value={query} onChange={e => handleSearch(e.target.value)} className="pl-9 h-9" />
        {query && (
          <button onClick={() => handleSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
            <X className="w-3 h-3" />
          </button>
        )}
      </div>
      {filters?.map(f => (
        <SelectRoot key={f.key} onValueChange={(v: string) => onFilterChange?.(f.key, v === 'all' ? '' : v)}>
          <SelectTrigger className="h-9 w-36 text-sm"><SelectValue placeholder={f.label} /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All {f.label}</SelectItem>
            {f.options.map(o => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
          </SelectContent>
        </SelectRoot>
      ))}
    </div>
  );
}
