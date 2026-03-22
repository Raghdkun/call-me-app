'use client';

import { useTranslations } from 'next-intl';
import { X, Tag } from 'lucide-react';
import { QuantityEditor } from './QuantityEditor';
import { DualPrice } from './DualPrice';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import { cn } from '@/lib/utils';
import type { CartItem } from '@/types';

interface CartItemRowProps {
  item: CartItem;
  onRemove: () => void;
  onUpdateQuantity: (quantity: number) => void;
  className?: string;
}

export function CartItemRow({ item, onRemove, onUpdateQuantity, className }: CartItemRowProps) {
  const t = useTranslations('pos');
  const { formatPrice, primaryCurrency } = usePOSCurrency();

  return (
    <div className={cn('flex items-start gap-2 py-2.5 px-1', className)}>
      {/* Product info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium leading-tight truncate">{item.name}</p>
        {item.variant_name && (
          <p className="text-xs text-muted-foreground">{item.variant_name}</p>
        )}
        <p className="text-xs text-muted-foreground">
          {formatPrice(item.unit_price, primaryCurrency)} × {item.quantity}
        </p>
        {item.discount_amount > 0 && (
          <div className="flex items-center gap-1 text-xs text-destructive">
            <Tag className="h-3 w-3" />
            <span>-{formatPrice(item.discount_amount, primaryCurrency)}</span>
          </div>
        )}
      </div>

      {/* Quantity editor */}
      <QuantityEditor
        value={item.quantity}
        onChange={onUpdateQuantity}
        min={1}
      />

      {/* Line total — dual currency */}
      <div className="flex flex-col items-end gap-1">
        <DualPrice amount={item.line_total} size="sm" className="w-20 text-right" />
        <button
          type="button"
          onClick={onRemove}
          className="text-muted-foreground hover:text-destructive transition-colors"
          title={t('clear')}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
