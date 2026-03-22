'use client';

import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface QuantityEditorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  className?: string;
}

export function QuantityEditor({
  value,
  onChange,
  min = 1,
  max,
  className,
}: QuantityEditorProps) {
  const canDecrement = value > min;
  const canIncrement = max == null || value < max;

  return (
    <div className={cn('inline-flex items-center gap-1', className)}>
      <Button
        variant="outline"
        size="icon"
        className="h-7 w-7"
        onClick={() => canDecrement && onChange(value - 1)}
        disabled={!canDecrement}
      >
        <Minus className="h-3 w-3" />
      </Button>
      <span className="w-8 text-center text-sm font-semibold tabular-nums">
        {value}
      </span>
      <Button
        variant="outline"
        size="icon"
        className="h-7 w-7"
        onClick={() => canIncrement && onChange(value + 1)}
        disabled={!canIncrement}
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  );
}
