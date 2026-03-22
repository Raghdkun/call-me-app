'use client';

import { useTranslations } from 'next-intl';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { cn, formatUSD, formatDuration } from '@/lib/utils';
import {
  DollarSign,
  ShoppingCart,
  TrendingUp,
  Banknote,
  CreditCard,
  RotateCcw,
  Clock,
} from 'lucide-react';

// ── Mock daily data ──

const MOCK_DAILY = {
  totalSales: 1847.50,
  orderCount: 67,
  averageOrder: 27.57,
  cashSales: 892.10,
  cardSales: 955.40,
  returnsCount: 3,
  shiftStartedAt: '2026-03-05T08:00:00',
};

interface DailySummaryProps {
  totalSales?: number;
  orderCount?: number;
  averageOrder?: number;
  cashSales?: number;
  cardSales?: number;
  returnsCount?: number;
  shiftStartedAt?: string;
  className?: string;
}

export function DailySummary({
  totalSales = MOCK_DAILY.totalSales,
  orderCount = MOCK_DAILY.orderCount,
  averageOrder = MOCK_DAILY.averageOrder,
  cashSales = MOCK_DAILY.cashSales,
  cardSales = MOCK_DAILY.cardSales,
  returnsCount = MOCK_DAILY.returnsCount,
  shiftStartedAt = MOCK_DAILY.shiftStartedAt,
  className,
}: DailySummaryProps) {
  const t = useTranslations('pos');

  const total = cashSales + cardSales;
  const cashPct = total > 0 ? Math.round((cashSales / total) * 100) : 0;
  const cardPct = 100 - cashPct;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-4 space-y-3">
        {/* Primary stat row */}
        <div className="grid grid-cols-3 gap-3">
          <MiniStat
            icon={<DollarSign className="h-4 w-4 text-green-500" />}
            label={t('totalSales')}
            value={formatUSD(totalSales)}
            highlight
          />
          <MiniStat
            icon={<ShoppingCart className="h-4 w-4 text-blue-500" />}
            label={t('orders')}
            value={String(orderCount)}
          />
          <MiniStat
            icon={<TrendingUp className="h-4 w-4 text-purple-500" />}
            label={t('avgOrder')}
            value={formatUSD(averageOrder)}
          />
        </div>

        <Separator />

        {/* Cash vs Card split */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Banknote className="h-3 w-3 text-green-500" />
              {t('cash')} {formatUSD(cashSales)}
            </span>
            <span className="flex items-center gap-1">
              {t('card')} {formatUSD(cardSales)}
              <CreditCard className="h-3 w-3 text-blue-500" />
            </span>
          </div>

          {/* Progress bar */}
          <div className="h-2.5 rounded-full bg-muted overflow-hidden flex">
            <div
              className="bg-green-500 rounded-l-full transition-all duration-500"
              style={{ width: `${cashPct}%` }}
            />
            <div
              className="bg-blue-500 rounded-r-full transition-all duration-500"
              style={{ width: `${cardPct}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground font-medium">
            <span>{cashPct}%</span>
            <span>{cardPct}%</span>
          </div>
        </div>

        <Separator />

        {/* Bottom row: returns + shift duration */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <RotateCcw className="h-3.5 w-3.5 text-orange-500" />
            <span className="text-xs text-muted-foreground">{t('returns')}</span>
            <Badge
              variant="outline"
              className={cn(
                'text-[10px] px-1.5 py-0 ml-0.5',
                returnsCount > 0
                  ? 'bg-orange-50 text-orange-700 border-orange-200'
                  : 'bg-green-50 text-green-700 border-green-200',
              )}
            >
              {returnsCount}
            </Badge>
          </div>

          <div className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-blue-500" />
            <span className="text-xs text-muted-foreground">{t('shift')}</span>
            <span className="text-xs font-semibold tabular-nums">
              {formatDuration(shiftStartedAt)}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// ── Sub-components ──

function MiniStat({
  icon,
  label,
  value,
  highlight = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="text-center">
      <div className="flex justify-center mb-1">{icon}</div>
      <p
        className={cn(
          'text-base font-bold tabular-nums leading-tight',
          highlight && 'text-green-600',
        )}
      >
        {value}
      </p>
      <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{label}</p>
    </div>
  );
}
