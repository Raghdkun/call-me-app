'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { formatUSD } from '@/lib/utils';
import { CreditCard, Loader2 } from 'lucide-react';

interface CardPaymentProps {
  total: number;
  onPay: (
    payments: Array<{ method: string; amount: number }>,
    change: number,
  ) => void;
  isProcessing: boolean;
}

export function CardPayment({ total, onPay, isProcessing }: CardPaymentProps) {
  const t = useTranslations('pos');
  const [reference, setReference] = useState('');
  const [last4, setLast4] = useState('');

  const handleSubmit = () => {
    onPay([{ method: 'card', amount: total }], 0);
  };

  return (
    <div className="space-y-6 pt-4">
      {/* Charge Amount Display */}
      <div className="rounded-lg bg-muted/50 p-6 text-center">
        <CreditCard className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
        <p className="text-sm text-muted-foreground">{t('chargeAmount')}</p>
        <p className="text-3xl font-bold">{formatUSD(total)}</p>
      </div>

      <Separator />

      {/* Optional Fields */}
      <div className="space-y-4">
        <div className="space-y-2">
          <label className="text-sm font-medium">{t('referenceNumber')}</label>
          <Input
            placeholder={t('referenceNumber')}
            value={reference}
            onChange={(e) => setReference(e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">{t('last4Digits')}</label>
          <Input
            placeholder="••••"
            value={last4}
            onChange={(e) => {
              const v = e.target.value.replace(/\D/g, '').slice(0, 4);
              setLast4(v);
            }}
            maxLength={4}
          />
        </div>
      </div>

      <p className="text-xs text-muted-foreground text-center">
        {t('cardPaymentNote')}
      </p>

      {/* Submit */}
      <Button
        className="w-full h-14 text-lg font-bold"
        size="lg"
        disabled={isProcessing}
        onClick={handleSubmit}
      >
        {isProcessing ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            {t('processingPayment')}
          </>
        ) : (
          <>
            <CreditCard className="mr-2 h-5 w-5" />
            {t('processCardPayment')} — {formatUSD(total)}
          </>
        )}
      </Button>
    </div>
  );
}
