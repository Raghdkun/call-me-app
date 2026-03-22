'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { formatUSD } from '@/lib/utils';
import { Printer, ShoppingCart } from 'lucide-react';

interface PaymentCompleteProps {
  orderNumber: string;
  total: number;
  payments: Array<{ method: string; amount: number }>;
  change: number;
  onClose: () => void;
  onPrint: () => void;
}

export function PaymentComplete({
  orderNumber,
  total,
  payments,
  change,
  onClose,
  onPrint,
}: PaymentCompleteProps) {
  const t = useTranslations('pos');

  return (
    <div className="flex flex-col items-center py-6 space-y-6">
      {/* Animated Checkmark */}
      <div className="relative flex items-center justify-center">
        <div className="h-24 w-24 rounded-full bg-green-100 dark:bg-green-950/30 flex items-center justify-center animate-[scaleIn_0.3s_ease-out]">
          <svg
            className="h-14 w-14 text-green-600 animate-[checkDraw_0.4s_ease-out_0.2s_both]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={3}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path
              d="M5 13l4 4L19 7"
              className="[stroke-dasharray:24] [stroke-dashoffset:24] animate-[dashDraw_0.4s_ease-out_0.3s_forwards]"
            />
          </svg>
        </div>
        {/* Pulse ring */}
        <div className="absolute inset-0 h-24 w-24 rounded-full bg-green-400/20 animate-ping" />
      </div>

      {/* Success Message */}
      <div className="text-center">
        <h2 className="text-2xl font-bold text-green-600">
          {t('paymentCompleteTitle')}
        </h2>
        <p className="text-muted-foreground mt-1">
          {t('orderNumber')}: {orderNumber}
        </p>
      </div>

      <Separator />

      {/* Payment Summary */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">{t('totalPaid')}</span>
          <span className="text-lg font-bold tabular-nums">
            {formatUSD(total)}
          </span>
        </div>

        {/* Payment breakdown */}
        {payments.map((p, i) => (
          <div key={i} className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground capitalize">{t(p.method === 'cash' ? 'cashPayment' : p.method === 'card' ? 'cardPayment' : p.method)}</span>
            <span className="tabular-nums">{formatUSD(p.amount)}</span>
          </div>
        ))}

        {change > 0 && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">
                {t('changeGiven')}
              </span>
              <span className="text-lg font-bold text-green-600 tabular-nums">
                {formatUSD(change)}
              </span>
            </div>
          </>
        )}
      </div>

      <Separator />

      {/* Actions */}
      <div className="w-full space-y-3">
        <Button
          variant="outline"
          className="w-full h-12 gap-2"
          onClick={onPrint}
        >
          <Printer className="h-4 w-4" />
          {t('printReceipt')}
        </Button>

        <Button
          className="w-full h-12 gap-2 text-lg font-bold"
          onClick={onClose}
        >
          <ShoppingCart className="h-5 w-5" />
          {t('newSale')}
        </Button>
      </div>

      {/* CSS Animations */}
      <style jsx global>{`
        @keyframes scaleIn {
          from {
            transform: scale(0);
            opacity: 0;
          }
          to {
            transform: scale(1);
            opacity: 1;
          }
        }
        @keyframes dashDraw {
          to {
            stroke-dashoffset: 0;
          }
        }
      `}</style>
    </div>
  );
}
