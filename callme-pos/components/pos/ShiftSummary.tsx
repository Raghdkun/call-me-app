'use client';

import { useTranslations } from 'next-intl';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn, formatUSD, formatDate, formatTime, formatDuration } from '@/lib/utils';
import type { Shift, CashMovement } from '@/types';
import {
  Clock,
  DollarSign,
  CreditCard,
  Banknote,
  ArrowDownCircle,
  ArrowUpCircle,
  ShoppingCart,
  RotateCcw,
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

interface ShiftSummaryProps {
  shift: Shift;
  className?: string;
  compact?: boolean;
}

export function ShiftSummary({ shift, className, compact = false }: ShiftSummaryProps) {
  const t = useTranslations('pos');

  const difference = shift.cash_difference ?? 0;
  const absDifference = Math.abs(difference);
  const diffStatus: 'match' | 'minor' | 'major' =
    absDifference < 0.01 ? 'match' : absDifference <= 5 ? 'minor' : 'major';

  const diffColors = {
    match: 'text-green-600 bg-green-50 border-green-200',
    minor: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    major: 'text-red-600 bg-red-50 border-red-200',
  };

  const DiffIcon = {
    match: CheckCircle2,
    minor: AlertTriangle,
    major: AlertTriangle,
  }[diffStatus];

  const cashIn = shift.cash_movements
    .filter((m) => m.type === 'in')
    .reduce((s, m) => s + m.amount, 0);
  const cashOut = shift.cash_movements
    .filter((m) => m.type === 'out')
    .reduce((s, m) => s + m.amount, 0);

  return (
    <div className={cn('space-y-4', className)}>
      {/* Time Info */}
      <div className="grid grid-cols-2 gap-3">
        <InfoCard
          icon={<Clock className="h-4 w-4 text-blue-500" />}
          label={t('openedAt')}
          value={formatDate(shift.opened_at)}
        />
        <InfoCard
          icon={<Clock className="h-4 w-4 text-blue-500" />}
          label={shift.closed_at ? t('closedAt') : t('currentDuration')}
          value={
            shift.closed_at
              ? formatDate(shift.closed_at)
              : formatDuration(shift.opened_at)
          }
        />
      </div>

      {/* Duration Badge */}
      <div className="flex items-center justify-center">
        <Badge variant="secondary" className="text-sm px-3 py-1">
          <Clock className="mr-1.5 h-3.5 w-3.5" />
          {t('duration')}: {formatDuration(shift.opened_at, shift.closed_at)}
        </Badge>
      </div>

      <Separator />

      {/* Financial Summary */}
      <div className="space-y-2">
        <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          {t('financialSummary')}
        </h4>

        <div className="grid gap-2">
          <SummaryRow
            icon={<Banknote className="h-4 w-4 text-green-500" />}
            label={t('openingBalance')}
            value={formatUSD(shift.starting_cash)}
          />
          <SummaryRow
            icon={<Banknote className="h-4 w-4 text-green-600" />}
            label={t('cashSales')}
            value={formatUSD(shift.total_cash_sales)}
          />
          <SummaryRow
            icon={<CreditCard className="h-4 w-4 text-blue-500" />}
            label={t('cardSales')}
            value={formatUSD(shift.total_card_sales)}
          />
          <SummaryRow
            icon={<TrendingUp className="h-4 w-4 text-primary" />}
            label={t('totalSales')}
            value={formatUSD(shift.total_sales)}
            bold
          />
          <SummaryRow
            icon={<RotateCcw className="h-4 w-4 text-orange-500" />}
            label={t('totalRefunds')}
            value={`-${formatUSD(shift.total_refunds)}`}
          />
        </div>
      </div>

      {/* Cash Movements */}
      {shift.cash_movements.length > 0 && (
        <>
          <Separator />
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              {t('cashMovements')}
            </h4>

            <div className="flex gap-4 text-sm">
              <span className="flex items-center gap-1 text-green-600">
                <ArrowDownCircle className="h-3.5 w-3.5" />
                {t('cashIn')}: {formatUSD(cashIn)}
              </span>
              <span className="flex items-center gap-1 text-red-600">
                <ArrowUpCircle className="h-3.5 w-3.5" />
                {t('cashOut')}: {formatUSD(cashOut)}
              </span>
            </div>

            {!compact && (
              <ScrollArea className="max-h-40">
                <div className="space-y-1.5">
                  {shift.cash_movements.map((movement) => (
                    <CashMovementRow
                      key={movement.id}
                      movement={movement}
                    />
                  ))}
                </div>
              </ScrollArea>
            )}
          </div>
        </>
      )}

      <Separator />

      {/* Orders */}
      <div className="grid grid-cols-2 gap-3">
        <InfoCard
          icon={<ShoppingCart className="h-4 w-4 text-primary" />}
          label={t('totalOrders')}
          value={String(shift.total_transactions)}
        />
        <InfoCard
          icon={<DollarSign className="h-4 w-4 text-primary" />}
          label={t('averageSale')}
          value={formatUSD(shift.average_sale)}
        />
      </div>

      {/* Closing Balance / Difference */}
      {shift.status === 'closed' && (
        <>
          <Separator />
          <div className="space-y-2">
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
              {t('closingDetails')}
            </h4>

            <div className="grid gap-2">
              <SummaryRow
                icon={<Banknote className="h-4 w-4" />}
                label={t('expectedCash')}
                value={formatUSD(shift.expected_cash ?? 0)}
              />
              <SummaryRow
                icon={<Banknote className="h-4 w-4" />}
                label={t('actualCash')}
                value={formatUSD(shift.ending_cash ?? 0)}
                bold
              />
            </div>

            {/* Difference */}
            <div
              className={cn(
                'flex items-center justify-between rounded-lg border p-3',
                diffColors[diffStatus],
              )}
            >
              <span className="flex items-center gap-2 font-medium">
                <DiffIcon className="h-4 w-4" />
                {t('difference')}
              </span>
              <span className="text-lg font-bold tabular-nums">
                {difference >= 0 ? '+' : ''}
                {formatUSD(difference)}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Notes */}
      {shift.notes && (
        <>
          <Separator />
          <div>
            <h4 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-1">
              {t('notes')}
            </h4>
            <p className="text-sm text-muted-foreground rounded-md bg-muted p-2">
              {shift.notes}
            </p>
          </div>
        </>
      )}
    </div>
  );
}

// ── Sub-components ──

function InfoCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-lg border p-3 text-center">
      <div className="flex items-center justify-center gap-1.5 text-muted-foreground">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>
      <p className="mt-1 text-sm font-semibold">{value}</p>
    </div>
  );
}

function SummaryRow({
  icon,
  label,
  value,
  bold = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </span>
      <span
        className={cn(
          'tabular-nums text-sm',
          bold && 'text-base font-bold text-foreground',
        )}
      >
        {value}
      </span>
    </div>
  );
}

function CashMovementRow({ movement }: { movement: CashMovement }) {
  const isIn = movement.type === 'in';
  return (
    <div className="flex items-center justify-between rounded-md border px-3 py-2 text-sm">
      <div className="flex items-center gap-2">
        {isIn ? (
          <ArrowDownCircle className="h-3.5 w-3.5 text-green-500" />
        ) : (
          <ArrowUpCircle className="h-3.5 w-3.5 text-red-500" />
        )}
        <span className="text-muted-foreground">{movement.reason}</span>
      </div>
      <span
        className={cn(
          'font-medium tabular-nums',
          isIn ? 'text-green-600' : 'text-red-600',
        )}
      >
        {isIn ? '+' : '-'}
        {formatUSD(movement.amount)}
      </span>
    </div>
  );
}
