'use client';

import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import { cn } from '@/lib/utils';

interface DualPriceProps {
  /** Amount in USD (base currency) */
  amount: number;
  /** Class name for the container */
  className?: string;
  /** Override to show/hide secondary price */
  showSecondary?: boolean;
  /** Size variant */
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Displays a price in both primary and secondary currencies.
 * E.g. "$19.99 / 289,855 ل.س"
 */
export function DualPrice({
  amount,
  className,
  showSecondary,
  size = 'md',
}: DualPriceProps) {
  const {
    primaryCurrency,
    secondaryCurrency,
    showDualPrices,
    convert,
    formatPrice,
  } = usePOSCurrency();

  const shouldShowSecondary = showSecondary ?? showDualPrices;
  const primaryAmount = formatPrice(amount, primaryCurrency);

  if (!shouldShowSecondary || primaryCurrency === secondaryCurrency) {
    return (
      <span className={cn(sizeClasses[size].primary, className)}>
        {primaryAmount}
      </span>
    );
  }

  const secondaryAmount = convert(amount, primaryCurrency, secondaryCurrency);
  const formattedSecondary = formatPrice(secondaryAmount, secondaryCurrency);

  return (
    <span className={cn('inline-flex flex-col', className)}>
      <span className={sizeClasses[size].primary}>{primaryAmount}</span>
      <span className={cn(sizeClasses[size].secondary, 'text-muted-foreground')}>
        {formattedSecondary}
      </span>
    </span>
  );
}

const sizeClasses = {
  sm: { primary: 'text-xs font-medium', secondary: 'text-[10px]' },
  md: { primary: 'text-sm font-semibold', secondary: 'text-xs' },
  lg: { primary: 'text-lg font-bold', secondary: 'text-sm' },
} as const;
