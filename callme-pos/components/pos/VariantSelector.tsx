'use client';

import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, formatUSD, getStockStatus, getStockColor } from '@/lib/utils';
import type { Product, ProductVariant } from '@/types';

interface VariantSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product: Product | null;
  onSelect: (product: Product, variant: ProductVariant) => void;
  className?: string;
}

export function VariantSelector({
  open,
  onOpenChange,
  product,
  onSelect,
  className,
}: VariantSelectorProps) {
  const t = useTranslations('pos');

  if (!product) return null;

  const handleSelect = (variant: ProductVariant) => {
    onSelect(product, variant);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn('max-w-md', className)}>
        <DialogHeader>
          <DialogTitle>{product.name}</DialogTitle>
          <DialogDescription>{t('category')}</DialogDescription>
        </DialogHeader>

        <ScrollArea className="max-h-100">
          <div className="grid grid-cols-2 gap-2">
            {product.variants.map((variant) => {
              const stockStatus = getStockStatus(variant.stock_quantity);
              const stockColorClass = getStockColor(variant.stock_quantity);
              const isOutOfStock = stockStatus === 'out_of_stock';

              const stockLabel =
                stockStatus === 'in_stock'
                  ? t('inStock')
                  : stockStatus === 'low_stock'
                    ? t('lowStockWarning')
                    : t('outOfStock');

              return (
                <Button
                  key={variant.id}
                  variant="outline"
                  className={cn(
                    'flex h-auto flex-col items-start gap-1 p-3 text-left',
                    isOutOfStock && 'opacity-50 cursor-not-allowed',
                  )}
                  disabled={isOutOfStock}
                  onClick={() => handleSelect(variant)}
                >
                  <span className="text-sm font-medium">{variant.name}</span>
                  <span className="text-base font-bold text-primary">
                    {formatUSD(variant.price)}
                  </span>
                  <Badge
                    variant="outline"
                    className={cn('text-[10px] px-1.5 py-0', stockColorClass)}
                  >
                    {stockLabel}
                  </Badge>
                  {/* Variant attributes */}
                  {Object.entries(variant.attributes).length > 0 && (
                    <div className="flex flex-wrap gap-1 pt-0.5">
                      {Object.entries(variant.attributes).map(([key, value]) => (
                        <span
                          key={key}
                          className="text-[10px] text-muted-foreground"
                        >
                          {key}: {value}
                        </span>
                      ))}
                    </div>
                  )}
                </Button>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
