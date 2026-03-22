'use client';

import { useRef, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { useCategories } from '@/hooks/useProducts';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { LayoutGrid } from 'lucide-react';

interface CategoryBarProps {
  selected: number | null;
  onSelect: (id: number | null) => void;
  className?: string;
}

export function CategoryBar({ selected, onSelect, className }: CategoryBarProps) {
  const t = useTranslations('pos');
  const { data: categoriesData } = useCategories();
  const scrollRef = useRef<HTMLDivElement>(null);

  const categories = categoriesData?.data ?? [];

  // Touch / mouse horizontal drag scroll
  const isDragging = useRef(false);
  const startX = useRef(0);
  const scrollLeft = useRef(0);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    isDragging.current = true;
    startX.current = e.pageX - (scrollRef.current?.offsetLeft ?? 0);
    scrollLeft.current = scrollRef.current?.scrollLeft ?? 0;
  }, []);

  const handlePointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDragging.current || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX.current) * 1.5;
    scrollRef.current.scrollLeft = scrollLeft.current - walk;
  }, []);

  const handlePointerUp = useCallback(() => {
    isDragging.current = false;
  }, []);

  return (
    <div
      ref={scrollRef}
      className={cn(
        'scroll-fade-x flex items-center gap-2 overflow-x-auto border-b px-4 py-2 scrollbar-hide select-none',
        className,
      )}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerUp}
    >
      {/* All Products tab */}
      <button
        type="button"
        onClick={() => onSelect(null)}
        className={cn(
          'flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors',
          selected === null
            ? 'bg-primary text-primary-foreground'
            : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground',
        )}
      >
        <LayoutGrid className="h-4 w-4" />
        {t('allProducts')}
      </button>

      {/* Category tabs */}
      {categories.map((cat) => (
        <button
          key={cat.id}
          type="button"
          onClick={() => onSelect(cat.id)}
          className={cn(
            'flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition-colors',
            selected === cat.id
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground',
          )}
        >
          {cat.name}
          {cat.products_count != null && (
            <Badge
              variant={selected === cat.id ? 'secondary' : 'outline'}
              className="ml-1 h-5 min-w-5 px-1.5 text-[10px]"
            >
              {cat.products_count}
            </Badge>
          )}
        </button>
      ))}
    </div>
  );
}
