'use client';

import { useTranslations } from 'next-intl';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import { cn } from '@/lib/utils';
import { RefreshCw, AlertTriangle, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

/**
 * Compact exchange rate indicator for the POS header bar.
 * Shows "1 USD = 14,500 SYR" with source badge and stale warning.
 */
export function ExchangeRateIndicator() {
  const t = useTranslations('pos');
  const {
    currentRate,
    rateSource,
    lastUpdated,
    isRateStale,
    isLoading,
    refreshRates,
    formatSYR,
  } = usePOSCurrency();

  if (isLoading && currentRate === 0) {
    return (
      <div className="flex items-center gap-1.5 text-xs text-muted-foreground animate-pulse">
        <TrendingUp className="h-3.5 w-3.5" />
        <span>{t('loadingRates')}</span>
      </div>
    );
  }

  if (currentRate === 0) return null;

  const formattedRate = formatSYR(currentRate);
  const sourceLabel = rateSource === 'central_bank' ? 'CB' : 'MKT';
  const updatedAgo = lastUpdated ? getTimeAgo(lastUpdated, t) : '';

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <div
            className={cn(
              'flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors',
              isRateStale
                ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                : 'bg-muted text-foreground',
            )}
          >
            <TrendingUp className="h-3 w-3 shrink-0" />
            <span className="whitespace-nowrap">
              1 USD = {formattedRate}
            </span>
            <span
              className={cn(
                'rounded px-1 py-0.5 text-[10px] font-bold uppercase leading-none',
                rateSource === 'central_bank'
                  ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400'
                  : 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400',
              )}
            >
              {sourceLabel}
            </span>
            {isRateStale && (
              <AlertTriangle className="h-3 w-3 shrink-0 text-yellow-600 animate-pulse" />
            )}
          </div>
        </TooltipTrigger>
        <TooltipContent side="bottom" className="text-xs">
          <div className="space-y-1">
            <p>
              {t('rateSource')}: {rateSource}
            </p>
            {updatedAgo && (
              <p>
                {t('lastUpdated')}: {updatedAgo}
              </p>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-full gap-1 text-xs"
              onClick={refreshRates}
            >
              <RefreshCw className="h-3 w-3" />
              {t('refreshRate')}
            </Button>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
}

function getTimeAgo(dateStr: string, t: ReturnType<typeof useTranslations>): string {
  const elapsed = Date.now() - new Date(dateStr).getTime();
  const minutes = Math.floor(elapsed / 60000);
  if (minutes < 1) return t('justNow');
  if (minutes < 60) return t('minutesAgo', { count: minutes });
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return t('hoursAgo', { count: hours });
  return t('daysAgo', { count: Math.floor(hours / 24) });
}
