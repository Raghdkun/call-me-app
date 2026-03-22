'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { NumPad } from './NumPad';
import { ChangeCalculator } from './ChangeCalculator';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import { cn } from '@/lib/utils';
import { Banknote, Loader2, ArrowLeftRight } from 'lucide-react';

interface CashPaymentProps {
  total: number;
  onPay: (
    payments: Array<{ method: string; amount: number; currency?: string }>,
    change: number,
  ) => void;
  isProcessing: boolean;
}

/** SYR common denominations */
const SYR_DENOMS = [5000, 10000, 20000, 50000, 100000, 200000];

export function CashPayment({ total, onPay, isProcessing }: CashPaymentProps) {
  const t = useTranslations('pos');
  const {
    formatPrice,
    formatSYR,
    formatUSD,
    toSYR,
    toUSD,
    currentRate,
    showDualPrices,
  } = usePOSCurrency();

  const [amount, setAmount] = useState('');
  const [payCurrency, setPayCurrency] = useState<'USD' | 'SYR'>('USD');

  const isPayingSYR = payCurrency === 'SYR';
  const totalInActiveCurrency = isPayingSYR ? toSYR(total) : total;

  const tendered = parseFloat(amount) || 0;
  const change = Math.max(
    0,
    isPayingSYR
      ? Math.round(tendered - totalInActiveCurrency)
      : Math.round((tendered - total) * 100) / 100,
  );
  const isValid = tendered >= totalInActiveCurrency;

  // USD quick amounts
  const usdQuickAmounts = useMemo(() => {
    const amounts: number[] = [total];
    const roundUps = [1, 5, 10, 20, 50, 100];
    for (const r of roundUps) {
      const rounded = Math.ceil(total / r) * r;
      if (rounded > total && !amounts.includes(rounded)) {
        amounts.push(rounded);
      }
    }
    return amounts.sort((a, b) => a - b).slice(0, 6);
  }, [total]);

  // SYR quick amounts based on denominations
  const syrQuickAmounts = useMemo(() => {
    const totalSyr = toSYR(total);
    const amounts: number[] = [];
    // Add exact amount rounded up to nearest 1000
    const exact = Math.ceil(totalSyr / 1000) * 1000;
    amounts.push(exact);
    // Add standard denominations above the total
    for (const d of SYR_DENOMS) {
      const count = Math.ceil(totalSyr / d);
      const amt = count * d;
      if (!amounts.includes(amt) && amt >= totalSyr) {
        amounts.push(amt);
      }
    }
    return [...new Set(amounts)].sort((a, b) => a - b).slice(0, 6);
  }, [total, toSYR]);

  const quickAmounts = isPayingSYR ? syrQuickAmounts : usdQuickAmounts;

  const formatAmount = useCallback(
    (amt: number) => (isPayingSYR ? formatSYR(amt) : formatUSD(amt)),
    [isPayingSYR, formatSYR, formatUSD],
  );

  const handleInput = useCallback((digit: string) => {
    setAmount((prev) => {
      if (digit === '.' && prev.includes('.')) return prev;
      if (digit === '.' && prev === '') return '0.';
      const next = prev + digit;
      const parts = next.split('.');
      if (parts[1] && parts[1].length > 2) return prev;
      return next;
    });
  }, []);

  const handleClear = useCallback(() => setAmount(''), []);

  const handleBackspace = useCallback(() => {
    setAmount((prev) => prev.slice(0, -1));
  }, []);

  const handleSubmit = () => {
    if (isValid) {
      // Always report payment amount in USD for backend
      const paidUSD = isPayingSYR ? toUSD(tendered) : tendered;
      const changeUSD = isPayingSYR ? toUSD(change) : change;
      onPay(
        [{ method: 'cash', amount: paidUSD, currency: payCurrency }],
        changeUSD,
      );
    }
  };

  const toggleCurrency = () => {
    setPayCurrency((prev) => (prev === 'USD' ? 'SYR' : 'USD'));
    setAmount('');
  };

  return (
    <div className="space-y-4 pt-4">
      {/* Currency Toggle (only when rate is available) */}
      {currentRate > 0 && (
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            {isPayingSYR ? t('cashReceivedSYR') : t('cashReceivedUSD')}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={toggleCurrency}
          >
            <ArrowLeftRight className="h-3.5 w-3.5" />
            {isPayingSYR ? t('payInUSD') : t('payInSYR')}
          </Button>
        </div>
      )}

      {/* Amount Display */}
      <div className="rounded-lg border p-4 text-center">
        <p className="text-sm text-muted-foreground">
          {isPayingSYR ? t('cashReceivedSYR') : t('cashReceived')}
        </p>
        <p className="text-4xl font-bold tabular-nums">
          {amount ? formatAmount(tendered) : formatAmount(0)}
        </p>
        {/* Show equivalent in other currency */}
        {showDualPrices && currentRate > 0 && tendered > 0 && (
          <p className="mt-1 text-sm text-muted-foreground">
            ≈ {isPayingSYR ? formatUSD(toUSD(tendered)) : formatSYR(toSYR(tendered))}
          </p>
        )}
      </div>

      {/* Total Due in active currency */}
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted-foreground">{t('totalDue')}</span>
        <span className="font-semibold">{formatAmount(totalInActiveCurrency)}</span>
      </div>

      {/* Quick Amounts */}
      <div>
        <p className="text-sm font-medium text-muted-foreground mb-2">
          {isPayingSYR ? t('syrDenominations') : t('quickAmount')}
        </p>
        <div className="grid grid-cols-3 gap-2">
          {quickAmounts.map((amt) => (
            <Button
              key={amt}
              variant={
                Math.abs(amt - totalInActiveCurrency) < 0.01 ? 'default' : 'outline'
              }
              size="sm"
              className="h-10"
              onClick={() =>
                setAmount(isPayingSYR ? String(amt) : amt.toFixed(2))
              }
            >
              {Math.abs(amt - totalInActiveCurrency) < 0.01
                ? t('exact')
                : formatAmount(amt)}
            </Button>
          ))}
        </div>
      </div>

      <Separator />

      {/* NumPad */}
      <NumPad
        onInput={handleInput}
        onClear={handleClear}
        onBackspace={handleBackspace}
        onEnter={isValid ? handleSubmit : undefined}
        showDecimal={!isPayingSYR}
        showEnter={isValid}
        enterLabel={t('completePayment')}
      />

      {/* Change Display */}
      {tendered > 0 && (
        <>
          <Separator />
          <ChangeCalculator
            tendered={tendered}
            total={totalInActiveCurrency}
            currency={payCurrency}
          />
        </>
      )}

      {/* Complete Button */}
      <Button
        className="w-full h-14 text-lg font-bold"
        size="lg"
        disabled={!isValid || isProcessing}
        onClick={handleSubmit}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {t('processingPayment')}
          </>
        ) : (
          <>
            <Banknote className="mr-2 h-5 w-5" />
            {t('completePayment')} — {formatAmount(totalInActiveCurrency)}
          </>
        )}
      </Button>
    </div>
  );
}
