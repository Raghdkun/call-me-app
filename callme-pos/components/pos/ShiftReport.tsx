'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn, formatUSD, formatDate, formatTime, formatDuration } from '@/lib/utils';
import type { Shift, CashMovement } from '@/types';
import {
  Printer,
  Clock,
  DollarSign,
  CreditCard,
  Banknote,
  ShoppingCart,
  TrendingUp,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  Package,
  User,
  Calendar,
  Receipt,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

// ── Mock shift report data ──

const MOCK_SHIFT: Shift = {
  id: 42,
  terminal_id: 'POS-01',
  opened_by: 1,
  closed_by: 1,
  opener_name: 'Sarah Johnson',
  closer_name: 'Sarah Johnson',
  starting_cash: 200.00,
  ending_cash: 487.35,
  expected_cash: 492.10,
  cash_difference: -4.75,
  total_sales: 1847.50,
  total_cash_sales: 892.10,
  total_card_sales: 955.40,
  total_refunds: 42.50,
  total_transactions: 67,
  items_sold: 142,
  average_sale: 27.57,
  cash_movements: [
    { id: 1, shift_id: 42, type: 'out', amount: 50.00, reason: 'Bank deposit - excess cash', performed_by: 'Sarah Johnson', created_at: '2026-03-05T11:30:00' },
    { id: 2, shift_id: 42, type: 'in', amount: 100.00, reason: 'Change replenishment', performed_by: 'Manager', created_at: '2026-03-05T14:00:00' },
    { id: 3, shift_id: 42, type: 'out', amount: 15.00, reason: 'Petty cash - cleaning supplies', performed_by: 'Sarah Johnson', created_at: '2026-03-05T16:15:00' },
    { id: 4, shift_id: 42, type: 'in', amount: 25.00, reason: 'Tip jar collected', performed_by: 'Sarah Johnson', created_at: '2026-03-05T18:00:00' },
  ],
  status: 'closed',
  opened_at: '2026-03-05T08:00:00',
  closed_at: '2026-03-05T20:00:00',
  notes: 'Smooth shift. Minor discrepancy likely from rounding on cash transactions.',
};

interface TopProduct {
  name: string;
  quantity: number;
  revenue: number;
}

const MOCK_TOP_PRODUCTS: TopProduct[] = [
  { name: 'Cappuccino', quantity: 28, revenue: 126.00 },
  { name: 'Iced Latte', quantity: 22, revenue: 115.50 },
  { name: 'Espresso', quantity: 19, revenue: 66.50 },
  { name: 'Turkey Sandwich', quantity: 14, revenue: 105.00 },
  { name: 'Croissant', quantity: 12, revenue: 33.00 },
];

interface HourlySale {
  hour: string;
  amount: number;
}

const MOCK_HOURLY_SALES: HourlySale[] = [
  { hour: '8AM', amount: 120.50 },
  { hour: '9AM', amount: 210.00 },
  { hour: '10AM', amount: 185.25 },
  { hour: '11AM', amount: 245.00 },
  { hour: '12PM', amount: 310.75 },
  { hour: '1PM', amount: 275.00 },
  { hour: '2PM', amount: 145.50 },
  { hour: '3PM', amount: 98.25 },
  { hour: '4PM', amount: 72.00 },
  { hour: '5PM', amount: 65.00 },
  { hour: '6PM', amount: 55.50 },
  { hour: '7PM', amount: 64.75 },
];

interface ReturnSummary {
  count: number;
  totalRefund: number;
  items: { name: string; quantity: number; amount: number }[];
}

const MOCK_RETURNS: ReturnSummary = {
  count: 3,
  totalRefund: 42.50,
  items: [
    { name: 'Chocolate Muffin', quantity: 2, amount: 6.50 },
    { name: 'Travel Mug (Black)', quantity: 1, amount: 18.99 },
    { name: 'Iced Latte (Large)', quantity: 2, amount: 12.50 },
  ],
};

// ── Component ──

interface ShiftReportProps {
  shift?: Shift;
  className?: string;
}

export function ShiftReport({ shift = MOCK_SHIFT, className }: ShiftReportProps) {
  const t = useTranslations('pos');
  const [activeTab, setActiveTab] = useState('overview');

  const cashPercentage = shift.total_sales > 0
    ? Math.round((shift.total_cash_sales / shift.total_sales) * 100)
    : 0;
  const cardPercentage = 100 - cashPercentage;

  const maxHourlySale = Math.max(...MOCK_HOURLY_SALES.map((h) => h.amount));
  const maxTopProduct = Math.max(...MOCK_TOP_PRODUCTS.map((p) => p.quantity));

  const difference = shift.cash_difference ?? 0;
  const absDifference = Math.abs(difference);
  const diffStatus: 'match' | 'minor' | 'major' =
    absDifference < 0.01 ? 'match' : absDifference <= 5 ? 'minor' : 'major';

  const diffColors = {
    match: 'text-green-600 bg-green-50 border-green-200',
    minor: 'text-yellow-600 bg-yellow-50 border-yellow-200',
    major: 'text-red-600 bg-red-50 border-red-200',
  };

  const DiffIcon = diffStatus === 'match' ? CheckCircle2 : AlertTriangle;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={cn('flex h-full flex-col bg-background', className)}>
      {/* Report Header */}
      <div className="border-b bg-background p-4 space-y-3 print:border-none">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold">{t('shiftReport')}</h2>
            <p className="text-sm text-muted-foreground">
              {t('shift')} #{shift.id} — {shift.terminal_id}
            </p>
          </div>
          <Button
            onClick={handlePrint}
            className="gap-2 h-11 px-5 print:hidden"
          >
            <Printer className="h-4 w-4" />
            {t('printReport')}
          </Button>
        </div>

        {/* Shift meta */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <MetaCard
            icon={<User className="h-4 w-4 text-blue-500" />}
            label={t('cashier')}
            value={shift.opener_name}
          />
          <MetaCard
            icon={<Calendar className="h-4 w-4 text-blue-500" />}
            label={t('date')}
            value={formatDate(shift.opened_at).split(',')[0]}
          />
          <MetaCard
            icon={<Clock className="h-4 w-4 text-blue-500" />}
            label={t('shiftTime')}
            value={`${formatTime(shift.opened_at)} – ${shift.closed_at ? formatTime(shift.closed_at) : t('ongoing')}`}
          />
          <MetaCard
            icon={<Clock className="h-4 w-4 text-blue-500" />}
            label={t('duration')}
            value={formatDuration(shift.opened_at, shift.closed_at)}
          />
        </div>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
        <div className="border-b px-4 print:hidden">
          <TabsList className="h-12" aria-label={t('reportSections')}>
            <TabsTrigger value="overview" className="gap-1.5 text-sm px-4">
              <Receipt className="h-4 w-4" />
              {t('overview')}
            </TabsTrigger>
            <TabsTrigger value="products" className="gap-1.5 text-sm px-4">
              <Package className="h-4 w-4" />
              {t('products')}
            </TabsTrigger>
            <TabsTrigger value="hourly" className="gap-1.5 text-sm px-4">
              <BarChart3 className="h-4 w-4" />
              {t('hourly')}
            </TabsTrigger>
          </TabsList>
        </div>

        <ScrollArea className="flex-1">
          {/* ── Overview Tab ── */}
          <TabsContent value="overview" className="m-0 p-4 space-y-5">
            {/* Sales Summary */}
            <Section title={t('salesSummary')}>
              <div className="grid grid-cols-3 gap-3">
                <StatCard
                  icon={<ShoppingCart className="h-5 w-5 text-blue-500" />}
                  label={t('totalOrders')}
                  value={String(shift.total_transactions)}
                />
                <StatCard
                  icon={<DollarSign className="h-5 w-5 text-green-500" />}
                  label={t('totalSales')}
                  value={formatUSD(shift.total_sales)}
                  highlight
                />
                <StatCard
                  icon={<TrendingUp className="h-5 w-5 text-purple-500" />}
                  label={t('averageOrder')}
                  value={formatUSD(shift.average_sale)}
                />
              </div>
            </Section>

            {/* Payment Breakdown */}
            <Section title={t('paymentBreakdown')}>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <Banknote className="h-4 w-4 text-green-500" />
                    {t('cash')}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatUSD(shift.total_cash_sales)}
                    <span className="ml-1.5 text-xs text-muted-foreground font-normal">
                      ({cashPercentage}%)
                    </span>
                  </span>
                </div>

                {/* Progress bar */}
                <div className="h-4 rounded-full bg-muted overflow-hidden flex">
                  <div
                    className="bg-green-500 transition-all duration-500 rounded-l-full"
                    style={{ width: `${cashPercentage}%` }}
                  />
                  <div
                    className="bg-blue-500 transition-all duration-500 rounded-r-full"
                    style={{ width: `${cardPercentage}%` }}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-sm">
                    <CreditCard className="h-4 w-4 text-blue-500" />
                    {t('card')}
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    {formatUSD(shift.total_card_sales)}
                    <span className="ml-1.5 text-xs text-muted-foreground font-normal">
                      ({cardPercentage}%)
                    </span>
                  </span>
                </div>
              </div>
            </Section>

            {/* Returns Summary */}
            <Section title={t('returnsSummary')}>
              <div className="grid grid-cols-2 gap-3 mb-3">
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-bold text-orange-600 tabular-nums">{MOCK_RETURNS.count}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('returns')}</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-bold text-red-600 tabular-nums">{formatUSD(MOCK_RETURNS.totalRefund)}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('totalRefunded')}</p>
                </div>
              </div>
              <div className="space-y-1.5">
                {MOCK_RETURNS.items.map((item, i) => (
                  <div key={i} className="flex items-center justify-between text-sm border rounded-lg px-3 py-2">
                    <span className="text-muted-foreground">
                      {item.name} <span className="text-xs">×{item.quantity}</span>
                    </span>
                    <span className="font-medium text-red-600 tabular-nums">-{formatUSD(item.amount)}</span>
                  </div>
                ))}
              </div>
            </Section>

            {/* Cash Movements */}
            <Section title={t('cashMovements')}>
              <div className="flex gap-4 mb-3">
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 gap-1 px-2.5 py-1">
                  <ArrowDownCircle className="h-3.5 w-3.5" />
                  {t('cashIn')}: {formatUSD(
                    shift.cash_movements.filter((m) => m.type === 'in').reduce((s, m) => s + m.amount, 0)
                  )}
                </Badge>
                <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200 gap-1 px-2.5 py-1">
                  <ArrowUpCircle className="h-3.5 w-3.5" />
                  {t('cashOut')}: {formatUSD(
                    shift.cash_movements.filter((m) => m.type === 'out').reduce((s, m) => s + m.amount, 0)
                  )}
                </Badge>
              </div>
              <div className="space-y-1.5">
                {shift.cash_movements.map((movement) => (
                  <CashMovementRow key={movement.id} movement={movement} />
                ))}
              </div>
            </Section>

            {/* Opening vs Closing Balance */}
            <Section title={t('balanceSummary')}>
              <div className="space-y-2">
                <BalanceRow label={t('openingBalance')} value={formatUSD(shift.starting_cash)} />
                <BalanceRow label={t('cashSales')} value={`+${formatUSD(shift.total_cash_sales)}`} color="text-green-600" />
                <BalanceRow
                  label={t('cashIn')}
                  value={`+${formatUSD(shift.cash_movements.filter((m) => m.type === 'in').reduce((s, m) => s + m.amount, 0))}`}
                  color="text-green-600"
                />
                <BalanceRow
                  label={t('cashOut')}
                  value={`-${formatUSD(shift.cash_movements.filter((m) => m.type === 'out').reduce((s, m) => s + m.amount, 0))}`}
                  color="text-red-600"
                />
                <BalanceRow
                  label={t('cashRefunds')}
                  value={`-${formatUSD(shift.total_refunds)}`}
                  color="text-red-600"
                />
                <Separator />
                <BalanceRow
                  label={t('expectedCash')}
                  value={formatUSD(shift.expected_cash ?? 0)}
                  bold
                />
                <BalanceRow
                  label={t('actualCash')}
                  value={formatUSD(shift.ending_cash ?? 0)}
                  bold
                />

                {/* Difference */}
                <div
                  className={cn(
                    'flex items-center justify-between rounded-lg border p-3 mt-1',
                    diffColors[diffStatus],
                  )}
                >
                  <span className="flex items-center gap-2 font-medium text-sm">
                    <DiffIcon className="h-4 w-4" />
                    {t('difference')}
                  </span>
                  <span className="text-lg font-bold tabular-nums">
                    {difference >= 0 ? '+' : ''}
                    {formatUSD(difference)}
                  </span>
                </div>
              </div>
            </Section>

            {/* Notes */}
            {shift.notes && (
              <Section title={t('notes')}>
                <p className="text-sm text-muted-foreground rounded-lg bg-muted p-3">
                  {shift.notes}
                </p>
              </Section>
            )}
          </TabsContent>

          {/* ── Products Tab ── */}
          <TabsContent value="products" className="m-0 p-4 space-y-5">
            <Section title={t('topSellingProducts')}>
              <div className="space-y-3">
                {MOCK_TOP_PRODUCTS.map((product, i) => (
                  <div key={i} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 font-medium">
                        <span className={cn(
                          'flex items-center justify-center h-6 w-6 rounded-full text-xs font-bold',
                          i === 0 && 'bg-yellow-100 text-yellow-700',
                          i === 1 && 'bg-gray-100 text-gray-600',
                          i === 2 && 'bg-orange-100 text-orange-700',
                          i > 2 && 'bg-muted text-muted-foreground',
                        )}>
                          {i + 1}
                        </span>
                        {product.name}
                      </span>
                      <span className="tabular-nums text-muted-foreground">
                        {product.quantity} {t('sold')} · {formatUSD(product.revenue)}
                      </span>
                    </div>
                    {/* Bar */}
                    <div className="h-3 rounded-full bg-muted overflow-hidden">
                      <div
                        className={cn(
                          'h-full rounded-full transition-all duration-500',
                          i === 0 && 'bg-yellow-500',
                          i === 1 && 'bg-gray-400',
                          i === 2 && 'bg-orange-500',
                          i > 2 && 'bg-primary/50',
                        )}
                        style={{ width: `${(product.quantity / maxTopProduct) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Sales by items summary */}
            <Section title={t('itemsSummary')}>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-bold tabular-nums">{shift.items_sold}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('totalItemsSold')}</p>
                </div>
                <div className="rounded-lg border p-3 text-center">
                  <p className="text-2xl font-bold tabular-nums">
                    {(shift.items_sold / shift.total_transactions).toFixed(1)}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">{t('avgItemsPerOrder')}</p>
                </div>
              </div>
            </Section>
          </TabsContent>

          {/* ── Hourly Tab ── */}
          <TabsContent value="hourly" className="m-0 p-4 space-y-5">
            <Section title={t('hourlySales')}>
              <div className="space-y-2">
                {MOCK_HOURLY_SALES.map((entry) => (
                  <div key={entry.hour} className="flex items-center gap-3">
                    <span className="text-xs font-mono text-muted-foreground w-10 shrink-0 text-right">
                      {entry.hour}
                    </span>
                    <div className="flex-1 h-8 rounded-md bg-muted overflow-hidden relative">
                      <div
                        className="h-full bg-primary/80 rounded-md transition-all duration-500 flex items-center justify-end pr-2"
                        style={{ width: `${Math.max((entry.amount / maxHourlySale) * 100, 8)}%` }}
                      >
                        <span className="text-[10px] font-bold text-primary-foreground tabular-nums">
                          {formatUSD(entry.amount)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </Section>

            {/* Peak hour */}
            <div className="rounded-lg border bg-primary/5 p-4 text-center">
              <p className="text-sm text-muted-foreground">{t('peakHour')}</p>
              <p className="text-2xl font-bold mt-1">
                {MOCK_HOURLY_SALES.reduce((max, h) => h.amount > max.amount ? h : max, MOCK_HOURLY_SALES[0]).hour}
              </p>
              <p className="text-sm font-medium text-primary tabular-nums">
                {formatUSD(Math.max(...MOCK_HOURLY_SALES.map((h) => h.amount)))}
              </p>
            </div>
          </TabsContent>
        </ScrollArea>
      </Tabs>
    </div>
  );
}

// ── Sub-components ──

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3">
      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
        {title}
      </h3>
      {children}
    </div>
  );
}

function MetaCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border p-2.5">
      <div className="flex items-center gap-1.5 text-muted-foreground mb-0.5">
        {icon}
        <span className="text-[11px] font-medium">{label}</span>
      </div>
      <p className="text-sm font-semibold truncate">{value}</p>
    </div>
  );
}

function StatCard({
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
    <div className={cn(
      'rounded-xl border p-3 text-center',
      highlight && 'bg-primary/5 border-primary/20',
    )}>
      <div className="flex justify-center mb-1">{icon}</div>
      <p className={cn(
        'text-xl font-bold tabular-nums',
        highlight && 'text-primary',
      )}>
        {value}
      </p>
      <p className="text-[11px] text-muted-foreground mt-0.5">{label}</p>
    </div>
  );
}

function BalanceRow({
  label,
  value,
  bold = false,
  color,
}: {
  label: string;
  value: string;
  bold?: boolean;
  color?: string;
}) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span
        className={cn(
          'tabular-nums text-sm',
          bold && 'text-base font-bold text-foreground',
          color,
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
    <div className="flex items-center justify-between rounded-lg border px-3 py-2.5 text-sm">
      <div className="flex items-center gap-2 min-w-0">
        {isIn ? (
          <ArrowDownCircle className="h-4 w-4 text-green-500 shrink-0" />
        ) : (
          <ArrowUpCircle className="h-4 w-4 text-red-500 shrink-0" />
        )}
        <div className="min-w-0">
          <p className="font-medium truncate">{movement.reason}</p>
          <p className="text-xs text-muted-foreground">
            {formatTime(movement.created_at)} · {movement.performed_by}
          </p>
        </div>
      </div>
      <span
        className={cn(
          'font-semibold tabular-nums shrink-0 ml-2',
          isIn ? 'text-green-600' : 'text-red-600',
        )}
      >
        {isIn ? '+' : '-'}
        {formatUSD(movement.amount)}
      </span>
    </div>
  );
}
