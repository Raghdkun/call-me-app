'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Card, CardContent } from '@/components/ui/card';
import { NumPad } from './NumPad';
import { formatUSD, cn } from '@/lib/utils';
import { Banknote, CreditCard, Loader2, Plus, Trash2 } from 'lucide-react';

interface SplitPaymentProps {
  total: number;
  onPay: (
    payments: Array<{ method: string; amount: number }>,
    change: number,
  ) => void;
  isProcessing: boolean;
}

interface SplitEntry {
  id: string;
  method: 'cash' | 'card';
  amount: number;
}

export function SplitPayment({
  total,
  onPay,
  isProcessing,
}: SplitPaymentProps) {
  const t = useTranslations('pos');
  const [payments, setPayments] = useState<SplitEntry[]>([]);
  const [activeMethod, setActiveMethod] = useState<'cash' | 'card'>('cash');
  const [inputAmount, setInputAmount] = useState('');

  const totalPaid = payments.reduce((sum, p) => sum + p.amount, 0);
  const remaining = Math.round((total - totalPaid) * 100) / 100;
  const isComplete = remaining <= 0;
  const change = Math.max(0, Math.round((totalPaid - total) * 100) / 100);

  const addPayment = useCallback(() => {
    const amt = parseFloat(inputAmount);
    if (!amt || amt <= 0) return;

    setPayments((prev) => [
      ...prev,
      {
        id: `split_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        method: activeMethod,
        amount: amt,
      },
    ]);
    setInputAmount('');
  }, [inputAmount, activeMethod]);

  const removePayment = useCallback((id: string) => {
    setPayments((prev) => prev.filter((p) => p.id !== id));
  }, []);

  const handleComplete = () => {
    if (!isComplete) return;
    const mapped = payments.map((p) => ({
      method: p.method,
      amount: p.amount,
    }));
    onPay(mapped, change);
  };

  const handleInput = useCallback((digit: string) => {
    setInputAmount((prev) => {
      if (digit === '.' && prev.includes('.')) return prev;
      if (digit === '.' && prev === '') return '0.';
      const next = prev + digit;
      const parts = next.split('.');
      if (parts[1] && parts[1].length > 2) return prev;
      return next;
    });
  }, []);

  const handleClear = useCallback(() => setInputAmount(''), []);

  const handleBackspace = useCallback(() => {
    setInputAmount((prev) => prev.slice(0, -1));
  }, []);

  return (
    <div className="space-y-4 pt-4">
      {/* Remaining Balance */}
      <div
        className={cn(
          'rounded-lg p-4 text-center',
          isComplete ? 'bg-green-50 dark:bg-green-950/20' : 'bg-orange-50 dark:bg-orange-950/20',
        )}
      >
        <p className="text-sm text-muted-foreground">
          {isComplete ? t('totalCovered') : t('remainingBalance')}
        </p>
        <p
          className={cn(
            'text-3xl font-bold',
            isComplete ? 'text-green-600' : 'text-orange-600',
          )}
        >
          {isComplete ? formatUSD(total) : formatUSD(remaining)}
        </p>
        {change > 0 && (
          <p className="text-sm text-green-600 mt-1">
            {t('changeDue')}: {formatUSD(change)}
          </p>
        )}
      </div>

      {/* Payments List */}
      {payments.length > 0 && (
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            {t('splitPayments')}
          </p>
          {payments.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center justify-between p-3">
                <div className="flex items-center gap-2">
                  {p.method === 'cash' ? (
                    <Banknote className="h-4 w-4 text-green-600" />
                  ) : (
                    <CreditCard className="h-4 w-4 text-blue-600" />
                  )}
                  <Badge variant={p.method === 'cash' ? 'secondary' : 'outline'}>
                    {p.method === 'cash' ? t('cash') : t('card')}
                  </Badge>
                  <span className="font-semibold tabular-nums">
                    {formatUSD(p.amount)}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-destructive hover:text-destructive"
                  onClick={() => removePayment(p.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Payment Section */}
      {!isComplete && (
        <>
          <Separator />

          {/* Method Toggle */}
          <div className="flex gap-2">
            <Button
              variant={activeMethod === 'cash' ? 'default' : 'outline'}
              className="flex-1 gap-2"
              onClick={() => setActiveMethod('cash')}
            >
              <Banknote className="h-4 w-4" />
              {t('addCashPayment')}
            </Button>
            <Button
              variant={activeMethod === 'card' ? 'default' : 'outline'}
              className="flex-1 gap-2"
              onClick={() => setActiveMethod('card')}
            >
              <CreditCard className="h-4 w-4" />
              {t('addCardPayment')}
            </Button>
          </div>

          {/* Amount Input */}
          <div className="rounded-lg border p-3 text-center">
            <p className="text-sm text-muted-foreground">{t('enterAmount')}</p>
            <p className="text-2xl font-bold tabular-nums">
              {inputAmount ? formatUSD(parseFloat(inputAmount) || 0) : formatUSD(0)}
            </p>
          </div>

          {/* Quick: Use remaining */}
          <Button
            variant="outline"
            className="w-full"
            onClick={() => setInputAmount(remaining.toFixed(2))}
          >
            {t('exact')} — {formatUSD(remaining)}
          </Button>

          {/* NumPad */}
          <NumPad
            onInput={handleInput}
            onClear={handleClear}
            onBackspace={handleBackspace}
            onEnter={parseFloat(inputAmount) > 0 ? addPayment : undefined}
            showDecimal
            showEnter={parseFloat(inputAmount) > 0}
            enterLabel={`${t('addCashPayment')} ${formatUSD(parseFloat(inputAmount) || 0)}`}
          />
        </>
      )}

      {/* Complete Button */}
      <Button
        className="w-full h-14 text-lg font-bold"
        size="lg"
        disabled={!isComplete || isProcessing}
        onClick={handleComplete}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {t('processingPayment')}
          </>
        ) : (
          <>
            <Plus className="mr-2 h-5 w-5" />
            {t('completePayment')} — {formatUSD(total)}
          </>
        )}
      </Button>
    </div>
  );
}
