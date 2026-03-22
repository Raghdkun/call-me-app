'use client';

import { useTranslations } from 'next-intl';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { RefreshCw, DollarSign } from 'lucide-react';

/**
 * Currency settings panel for POS.
 * Allows toggling dual-price display, selecting rate source,
 * and manually refreshing exchange rates.
 */
export function CurrencyToggle() {
  const t = useTranslations('pos');
  const {
    showDualPrices,
    setShowDualPrices,
    rateSource,
    setRateSource,
    currentRate,
    lastUpdated,
    isRateStale,
    isLoading,
    refreshRates,
    formatSYR,
  } = usePOSCurrency();

  return (
    <div className="space-y-4 rounded-lg border p-4">
      <div className="flex items-center gap-2 text-sm font-semibold">
        <DollarSign className="h-4 w-4" />
        {t('currencySettings')}
      </div>

      {/* Dual Price Toggle */}
      <div className="flex items-center justify-between">
        <Label htmlFor="dual-prices" className="text-sm">
          {t('showDualPrices')}
        </Label>
        <Switch
          id="dual-prices"
          checked={showDualPrices}
          onCheckedChange={setShowDualPrices}
        />
      </div>

      {/* Rate Source */}
      <div className="space-y-1.5">
        <Label className="text-sm">{t('rateSource')}</Label>
        <Select value={rateSource} onValueChange={setRateSource}>
          <SelectTrigger className="h-9">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="market">{t('rateSourceMarket')}</SelectItem>
            <SelectItem value="central_bank">
              {t('rateSourceCentralBank')}
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Current Rate Display */}
      {currentRate > 0 && (
        <div className="flex items-center justify-between rounded-md bg-muted px-3 py-2 text-sm">
          <span className="text-muted-foreground">{t('exchangeRate')}</span>
          <span className="font-mono font-semibold">
            1 USD = {formatSYR(currentRate)}
          </span>
        </div>
      )}

      {/* Last Updated + Refresh */}
      <div className="flex items-center justify-between">
        {lastUpdated && (
          <span className="text-xs text-muted-foreground">
            {t('lastUpdated')}:{' '}
            {new Date(lastUpdated).toLocaleTimeString()}
          </span>
        )}
        <Button
          variant="outline"
          size="sm"
          className="gap-1.5"
          onClick={refreshRates}
          disabled={isLoading}
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
          {t('refreshRate')}
        </Button>
      </div>

      {/* Stale warning */}
      {isRateStale && (
        <p className="text-xs text-yellow-600 dark:text-yellow-400">
          {t('rateStaleWarning')}
        </p>
      )}
    </div>
  );
}
