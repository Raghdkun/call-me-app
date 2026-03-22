'use client';

import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import React from 'react';
import { debounce } from '@/lib/utils';

interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  onSearch: (value: string) => void;
  delay?: number;
}

export function SearchInput({ onSearch, delay = 300, className, ...props }: SearchInputProps) {
  const debouncedSearch = React.useMemo(() => debounce(onSearch, delay), [onSearch, delay]);

  return (
    <div className={cn('relative', className)}>
      <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
      <Input
        type="search"
        className="pl-8"
        onChange={(e) => debouncedSearch(e.target.value)}
        {...props}
      />
    </div>
  );
}
