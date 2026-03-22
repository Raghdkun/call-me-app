'use client';

import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { DualPrice } from './DualPrice';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';

interface CartSummaryProps {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
  className?: string;
}

export function CartSummary({
  subtotal,
  taxAmount,
  discountAmount,
  total,
  className,
}: CartSummaryProps) {
  const t = useTranslations('pos');
  const { formatPrice, primaryCurrency } = usePOSCurrency();

  return (
    <div className={cn('space-y-1.5 px-4 py-3 text-sm', className)}>
      {/* Subtotal */}
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t('subtotal')}</span>
        <span>{formatPrice(subtotal, primaryCurrency)}</span>
      </div>

      {/* Discount */}
      {discountAmount > 0 && (
        <div className="flex justify-between text-destructive">
          <span>{t('discount')}</span>
          <span>-{formatPrice(discountAmount, primaryCurrency)}</span>
        </div>
      )}

      {/* Tax */}
      <div className="flex justify-between">
        <span className="text-muted-foreground">{t('tax')}</span>
        <span>{formatPrice(taxAmount, primaryCurrency)}</span>
      </div>

      {/* Total — dual currency */}
      <div className="flex justify-between items-end pt-1 text-lg font-bold">
        <span>{t('total')}</span>
        <DualPrice amount={total} size="lg" />
      </div>
    </div>
  );
}
