'use client';

import { useState, useCallback, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { cn, formatUSD } from '@/lib/utils';
import { DENOMINATIONS } from '@/types';
import { Minus, Plus, RotateCcw } from 'lucide-react';

interface CashCountProps {
  onChange: (total: number, denominations: Record<string, number>) => void;
  className?: string;
}

export function CashCount({ onChange, className }: CashCountProps) {
  const t = useTranslations('pos');
  const [counts, setCounts] = useState<Record<string, number>>(() =>
    Object.fromEntries(DENOMINATIONS.map((d) => [String(d.value), 0])),
  );

  const total = DENOMINATIONS.reduce(
    (sum, d) => sum + d.value * (counts[String(d.value)] || 0),
    0,
  );

  useEffect(() => {
    onChange(Math.round(total * 100) / 100, counts);
  }, [total, counts, onChange]);

  const increment = useCallback((value: string) => {
    setCounts((prev) => ({ ...prev, [value]: (prev[value] || 0) + 1 }));
  }, []);

  const decrement = useCallback((value: string) => {
    setCounts((prev) => ({
      ...prev,
      [value]: Math.max(0, (prev[value] || 0) - 1),
    }));
  }, []);

  const setCount = useCallback((value: string, count: number) => {
    setCounts((prev) => ({ ...prev, [value]: Math.max(0, count) }));
  }, []);

  const reset = useCallback(() => {
    setCounts(
      Object.fromEntries(DENOMINATIONS.map((d) => [String(d.value), 0])),
    );
  }, []);

  return (
    <div className={cn('space-y-3', className)}>
      {/* Denomination Grid */}
      <div className="grid gap-2">
        {DENOMINATIONS.map((denom) => {
          const key = String(denom.value);
          const count = counts[key] || 0;
          const subtotal = denom.value * count;

          return (
            <div
              key={key}
              className="flex items-center gap-2 rounded-lg border p-2"
            >
              {/* Denomination Label */}
              <div className="w-16 text-center font-bold text-sm">
                {denom.label}
              </div>

              {/* Count Controls */}
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  onClick={() => decrement(key)}
                  disabled={count === 0}
                >
                  <Minus className="h-4 w-4" />
                </Button>

                <Input
                  type="number"
                  min={0}
                  value={count}
                  onChange={(e) =>
                    setCount(key, parseInt(e.target.value, 10) || 0)
                  }
                  className="h-10 w-16 text-center text-lg font-semibold [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                />

                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  className="h-10 w-10 shrink-0"
                  onClick={() => increment(key)}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Subtotal */}
              <div className="ml-auto min-w-[80px] text-right text-sm tabular-nums text-muted-foreground">
                {subtotal > 0 ? formatUSD(subtotal) : '—'}
              </div>
            </div>
          );
        })}
      </div>

      <Separator />

      {/* Total & Reset */}
      <div className="flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={reset}
          className="text-muted-foreground"
        >
          <RotateCcw className="mr-2 h-4 w-4" />
          {t('reset')}
        </Button>

        <div className="text-right">
          <p className="text-xs text-muted-foreground">{t('total')}</p>
          <p className="text-2xl font-bold tabular-nums">
            {formatUSD(Math.round(total * 100) / 100)}
          </p>
        </div>
      </div>
    </div>
  );
}
