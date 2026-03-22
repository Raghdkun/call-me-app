'use client';

import { useTranslations } from 'next-intl';
import { cn, formatUSD, getProductImage, getStockStatus, getStockColor } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import type { Product } from '@/types';

interface ProductCardProps {
  product: Product;
  onClick: () => void;
  className?: string;
}

export function ProductCard({ product, onClick, className }: ProductCardProps) {
  const t = useTranslations('pos');

  const stockStatus = getStockStatus(product.stock_quantity, product.low_stock_threshold);
  const stockColorClass = getStockColor(product.stock_quantity, product.low_stock_threshold);
  const isOutOfStock = stockStatus === 'out_of_stock';
  const imageUrl = getProductImage(product);

  const stockLabel =
    stockStatus === 'in_stock'
      ? t('inStock')
      : stockStatus === 'low_stock'
        ? t('lowStockWarning')
        : t('outOfStock');

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isOutOfStock}
      className={cn(
        'product-card-press group flex min-h-35 flex-col items-center rounded-xl border bg-card p-3 text-left transition-all',
        'hover:border-primary/50 hover:shadow-md hover:-translate-y-0.5',
        isOutOfStock && 'cursor-not-allowed opacity-50',
        className,
      )}
    >
      {/* Product image */}
      <div className="mb-2 flex h-20 w-full shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted/60">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={imageUrl}
          alt={product.name}
          className="h-full w-full object-cover"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            target.style.display = 'none';
            target.parentElement!.innerHTML = `<span class="text-3xl select-none">${product.emoji ?? '\uD83D\uDCE6'}</span>`;
          }}
        />
      </div>

      {/* Product name */}
      <p className="w-full text-center text-sm font-medium leading-tight line-clamp-2">
        {product.name}
      </p>

      {/* Price */}
      <p className="mt-auto pt-1 text-base font-bold text-primary">
        {formatUSD(product.price)}
      </p>

      {/* Stock badge */}
      <Badge
        variant="outline"
        className={cn('mt-1.5 text-[10px] px-1.5 py-0', stockColorClass)}
      >
        {stockLabel}
      </Badge>
    </button>
  );
}
