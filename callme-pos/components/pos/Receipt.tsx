'use client';

import { forwardRef } from 'react';
import { useTranslations } from 'next-intl';
import { cn, formatDate, formatTime } from '@/lib/utils';
import { usePOSCurrency } from '@/hooks/usePOSCurrency';
import type { ReceiptData } from '@/types';

interface ReceiptProps {
  data: ReceiptData;
  className?: string;
}

export const Receipt = forwardRef<HTMLDivElement, ReceiptProps>(
  function Receipt({ data, className }, ref) {
    const t = useTranslations('pos');
    const { formatUSD, formatSYR, toSYR, currentRate, showDualPrices } =
      usePOSCurrency();

    const dashedLine = '- '.repeat(20);
    const hasDualCurrency =
      showDualPrices &&
      (data.exchange_rate != null ? data.exchange_rate > 0 : currentRate > 0);
    const rate = data.exchange_rate ?? currentRate;

    return (
      <div
        ref={ref}
        className={cn(
          'w-75.5 bg-white text-black p-4 font-mono text-[12px] leading-[1.4]',
          className,
        )}
      >
        {/* ── Header ── */}
        <div className="text-center mb-2">
          <p className="text-[16px] font-bold tracking-wide">
            {data.store_name}
          </p>
          <p className="text-[10px]">{data.store_address}</p>
          <p className="text-[10px]">{data.store_phone}</p>
        </div>

        <div className="text-center text-[10px] mb-1">
          <p>{formatDate(data.date)}</p>
          <p>{formatTime(data.date)}</p>
        </div>

        {/* ── Order & Cashier ── */}
        <div className="mb-1">
          <p>
            {t('orderNumber')}: {data.receipt_number}
          </p>
          <p>
            {t('terminal')}: {data.terminal}
          </p>
          <p>
            {t('cashier')}: {data.cashier}
          </p>
        </div>

        <p className="text-center text-[10px] tracking-widest">{dashedLine}</p>

        {/* ── Items ── */}
        <div className="my-1 space-y-1">
          {data.items.map((item, idx) => (
            <div key={idx}>
              <div className="flex justify-between gap-2">
                <span className="flex-1 truncate">
                  {item.quantity} × {item.name}
                  {item.variant ? ` (${item.variant})` : ''}
                </span>
                <span className="whitespace-nowrap tabular-nums">
                  {formatUSD(item.total)}
                </span>
              </div>
              {item.quantity > 1 && (
                <p className="text-[10px] text-gray-500 pl-4">
                  @ {formatUSD(item.unit_price)} {t('each')}
                </p>
              )}
            </div>
          ))}
        </div>

        <p className="text-center text-[10px] tracking-widest">{dashedLine}</p>

        {/* ── Totals ── */}
        <div className="my-1 space-y-0.5">
          <div className="flex justify-between">
            <span>{t('subtotal')}</span>
            <span className="tabular-nums">{formatUSD(data.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>{t('tax')}</span>
            <span className="tabular-nums">{formatUSD(data.tax)}</span>
          </div>
          {data.discount > 0 && (
            <div className="flex justify-between">
              <span>{t('discount')}</span>
              <span className="tabular-nums">-{formatUSD(data.discount)}</span>
            </div>
          )}
          <div className="flex justify-between font-bold text-[14px] pt-1">
            <span>{t('total')}</span>
            <span className="tabular-nums">{formatUSD(data.total)}</span>
          </div>

          {/* Dual currency total (SYR equivalent) */}
          {hasDualCurrency && (
            <div className="flex justify-between text-[11px] text-gray-600 border-t border-dashed pt-0.5">
              <span>{t('total')} (SYR)</span>
              <span className="tabular-nums font-bold">
                {data.total_syr != null
                  ? formatSYR(data.total_syr)
                  : formatSYR(toSYR(data.total))}
              </span>
            </div>
          )}

          {/* Exchange rate line */}
          {hasDualCurrency && (
            <div className="flex justify-between text-[10px] text-gray-500">
              <span>{t('exchangeRate')}</span>
              <span className="tabular-nums">1 USD = {formatSYR(rate)}</span>
            </div>
          )}
        </div>

        <p className="text-center text-[10px] tracking-widest">{dashedLine}</p>

        {/* ── Payments ── */}
        <div className="my-1 space-y-0.5">
          {data.payments.map((payment, idx) => (
            <div key={idx}>
              <div className="flex justify-between">
                <span className="capitalize">{t(payment.method === 'cash' ? 'cashPayment' : payment.method === 'card' ? 'cardPayment' : payment.method)}</span>
                <span className="tabular-nums">
                  {payment.currency === 'SYR'
                    ? formatSYR(payment.amount)
                    : formatUSD(payment.amount)}{' '}
                  {payment.currency}
                </span>
              </div>
              {payment.tendered != null && payment.tendered > payment.amount && (
                <p className="text-[10px] text-gray-500 pl-2">
                  {t('tendered')}: {payment.currency === 'SYR'
                    ? formatSYR(payment.tendered)
                    : formatUSD(payment.tendered)}
                </p>
              )}
              {payment.change != null && payment.change > 0 && (
                <p className="text-[10px] text-gray-500 pl-2">
                  {t('change')}: {payment.currency === 'SYR'
                    ? formatSYR(payment.change)
                    : formatUSD(payment.change)}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* ── Customer ── */}
        {data.customer && (
          <>
            <p className="text-center text-[10px] tracking-widest">
              {dashedLine}
            </p>
            <div className="my-1 text-[10px]">
              <p>{t('customer')}: {data.customer.name}</p>
              {data.customer.phone && <p>{t('tel')}: {data.customer.phone}</p>}
            </div>
          </>
        )}

        <p className="text-center text-[10px] tracking-widest">{dashedLine}</p>

        {/* ── Footer ── */}
        <div className="text-center mt-2 space-y-1">
          <p className="font-bold text-[11px]">
            {t('thankYou', { storeName: data.store_name })}
          </p>
          <p className="text-[9px] text-gray-500">
            {data.return_policy ?? t('defaultReturnPolicy')}
          </p>
        </div>

        {/* ── Barcode placeholder ── */}
        <div className="mt-3 text-center">
          <div className="inline-block">
            {/* Simple barcode representation using CSS lines */}
            <div className="flex justify-center gap-px my-1" aria-hidden="true">
              {data.receipt_number.split('').map((char, i) => {
                const width = (char.charCodeAt(0) % 3) + 1;
                return (
                  <div
                    key={i}
                    className="bg-black"
                    style={{ width: `${width}px`, height: '32px' }}
                  />
                );
              })}
            </div>
            <p className="text-[10px] tracking-[0.2em]">
              {data.receipt_number}
            </p>
          </div>
        </div>
      </div>
    );
  },
);
