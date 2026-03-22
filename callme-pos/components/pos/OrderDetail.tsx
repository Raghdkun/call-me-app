'use client';

import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, formatUSD, formatDate, formatTime } from '@/lib/utils';
import {
  Printer,
  RotateCcw,
  X,
  User,
  Clock,
  CreditCard,
  Banknote,
  Receipt,
  ShoppingBag,
} from 'lucide-react';
import type { Order, Payment } from '@/types';

function getStatusBadge(status: Order['status'], paymentStatus: Order['payment_status'], t: ReturnType<typeof useTranslations>) {
  if (paymentStatus === 'partially_refunded') {
    return (
      <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-50">
        {t('partiallyRefunded')}
      </Badge>
    );
  }
  switch (status) {
    case 'completed':
      return (
        <Badge variant="outline" className="border-green-500 text-green-600 bg-green-50">
          {t('completed')}
        </Badge>
      );
    case 'refunded':
      return (
        <Badge variant="outline" className="border-red-500 text-red-600 bg-red-50">
          {t('refunded')}
        </Badge>
      );
    default:
      return <Badge variant="secondary">{status}</Badge>;
  }
}

function getPaymentIcon(method: Payment['method']) {
  switch (method) {
    case 'cash':
      return <Banknote className="h-4 w-4 text-green-600" />;
    case 'card':
      return <CreditCard className="h-4 w-4 text-blue-600" />;
    default:
      return <Receipt className="h-4 w-4 text-muted-foreground" />;
  }
}

function getPaymentLabel(method: Payment['method'], t: ReturnType<typeof useTranslations>): string {
  switch (method) {
    case 'cash':
      return t('cash');
    case 'card':
      return t('card');
    case 'store_credit':
      return t('storeCredit');
    default:
      return method;
  }
}

interface OrderDetailProps {
  order: Order;
  onClose?: () => void;
  onPrintReceipt?: (order: Order) => void;
  onProcessReturn?: (order: Order) => void;
  className?: string;
}

export function OrderDetail({
  order,
  onClose,
  onPrintReceipt,
  onProcessReturn,
  className,
}: OrderDetailProps) {
  const t = useTranslations('pos');

  const canReturn = order.status === 'completed' && order.payment_status !== 'refunded';

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 border-b">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <ShoppingBag className="h-5 w-5 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold">{order.order_number}</h2>
              {getStatusBadge(order.status, order.payment_status, t)}
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-0.5">
              <Clock className="h-3.5 w-3.5" />
              <span>{formatDate(order.created_at)}</span>
              <span>•</span>
              <span>{formatTime(order.created_at)}</span>
            </div>
          </div>
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" className="h-10 w-10" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        )}
      </div>

      {/* Scrollable content */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="px-6 py-4 space-y-5">
          {/* Customer */}
          {order.customer && (
            <div className="flex items-center gap-3 rounded-lg bg-muted/50 p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10">
                <User className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-sm font-medium">{order.customer.name}</p>
                {order.customer.phone && (
                  <p className="text-xs text-muted-foreground">{order.customer.phone}</p>
                )}
              </div>
            </div>
          )}

          {/* Items */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {t('items')} ({order.items.length})
            </h3>
            <div className="space-y-2">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between gap-3 py-2 border-b border-dashed last:border-0"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{item.name}</p>
                    {item.variant_name && (
                      <p className="text-xs text-muted-foreground">{item.variant_name}</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {item.quantity} × {formatUSD(item.unit_price)}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold tabular-nums">
                      {formatUSD(item.total)}
                    </p>
                    {item.discount_amount > 0 && (
                      <p className="text-xs text-red-500 tabular-nums">
                        -{formatUSD(item.discount_amount)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <Separator />

          {/* Totals */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('subtotal')}</span>
              <span className="tabular-nums">{formatUSD(order.subtotal)}</span>
            </div>
            {order.discount_amount > 0 && (
              <div className="flex items-center justify-between text-sm">
                <span className="text-red-500">{t('discount')}</span>
                <span className="text-red-500 tabular-nums">-{formatUSD(order.discount_amount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">{t('tax')}</span>
              <span className="tabular-nums">{formatUSD(order.tax_amount)}</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between text-base font-bold">
              <span>{t('total')}</span>
              <span className="tabular-nums">{formatUSD(order.total)}</span>
            </div>
          </div>

          <Separator />

          {/* Payments */}
          <div>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              {t('payments')}
            </h3>
            <div className="space-y-2">
              {order.payments.map((payment) => (
                <div
                  key={payment.id}
                  className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2.5"
                >
                  <div className="flex items-center gap-2.5">
                    {getPaymentIcon(payment.method)}
                    <div>
                      <p className="text-sm font-medium">{getPaymentLabel(payment.method, t)}</p>
                      {payment.reference && (
                        <p className="text-xs text-muted-foreground">{payment.reference}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-semibold tabular-nums">
                      {formatUSD(payment.amount)}
                    </p>
                    {payment.tendered && payment.change && payment.change > 0 && (
                      <p className="text-xs text-muted-foreground tabular-nums">
                        {t('tendered')}: {formatUSD(payment.tendered)} · {t('change')}: {formatUSD(payment.change)}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </ScrollArea>

      {/* Action buttons */}
      <div className="flex gap-3 px-6 py-4 border-t bg-background">
        <Button
          variant="outline"
          className="flex-1 h-12 gap-2 text-sm"
          onClick={() => onPrintReceipt?.(order)}
        >
          <Printer className="h-4 w-4" />
          {t('printReceipt')}
        </Button>
        {canReturn && (
          <Button
            variant="destructive"
            className="flex-1 h-12 gap-2 text-sm"
            onClick={() => onProcessReturn?.(order)}
          >
            <RotateCcw className="h-4 w-4" />
            {t('processReturn')}
          </Button>
        )}
      </div>
    </div>
  );
}
