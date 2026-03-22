'use client';

import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import { cn } from '@/lib/utils';
import { DENOMINATIONS, SYR_DENOMINATIONS } from '@/types';
import { Coins } from 'lucide-react';

interface ChangeCalculatorProps {
  tendered: number;
  total: number;
  /** Which currency the payment is in (default: USD) */
  currency?: 'USD' | 'SYR';
  className?: string;
}

interface DenominationBreakdown {
  label: string;
  value: number;
  count: number;
}

export function ChangeCalculator({
  tendered,
  total,
  currency = 'USD',
  className,
}: ChangeCalculatorProps) {
  const t = useTranslations('pos');
  const { formatUSD, formatSYR } = usePOSCurrency();

  const isSYR = currency === 'SYR';
  const change = isSYR
    ? Math.round(tendered - total)
    : Math.round((tendered - total) * 100) / 100;

  const formatChange = isSYR ? formatSYR : formatUSD;

  const breakdown = useMemo((): DenominationBreakdown[] => {
    if (change <= 0) return [];

    const denoms = isSYR ? SYR_DENOMINATIONS : DENOMINATIONS;
    const result: DenominationBreakdown[] = [];
    // Work in smallest unit to avoid float issues
    const multiplier = isSYR ? 1 : 100;
    let remaining = Math.round(change * multiplier);

    for (const denom of denoms) {
      const denomUnits = Math.round(denom.value * multiplier);
      if (denomUnits <= 0) continue;
      const count = Math.floor(remaining / denomUnits);
      if (count > 0) {
        result.push({ label: denom.label, value: denom.value, count });
        remaining -= count * denomUnits;
      }
    }

    return result;
  }, [change, isSYR]);

  if (change <= 0) {
    return (
      <div className={cn('rounded-lg bg-muted/50 p-4 text-center', className)}>
        <p className="text-sm text-muted-foreground">{t('changeDue')}</p>
        <p className="text-2xl font-bold text-muted-foreground">
          {t('noChange')}
        </p>
      </div>
    );
  }

  return (
    <div className={cn('space-y-3', className)}>
      {/* Main Change Display */}
      <div className="rounded-lg bg-green-50 p-4 text-center dark:bg-green-950/20">
        <p className="text-sm text-muted-foreground">{t('changeDue')}</p>
        <p className="text-4xl font-bold text-green-600">{formatChange(change)}</p>
      </div>

      {/* Summary */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{t('amountTendered')}</span>
        <span className="font-medium tabular-nums">{formatChange(tendered)}</span>
      </div>
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{t('total')}</span>
        <span className="font-medium tabular-nums">{formatChange(total)}</span>
      </div>

      {/* Denomination Breakdown */}
      {breakdown.length > 0 && (
        <div className="rounded-lg border p-3">
          <div className="flex items-center gap-2 mb-2">
            <Coins className="h-4 w-4 text-muted-foreground" />
            <p className="text-sm font-medium">{t('changeBreakdown')}</p>
          </div>
          <div className="grid grid-cols-2 gap-1">
            {breakdown.map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded px-2 py-1 text-sm bg-muted/30"
              >
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-medium">×{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
