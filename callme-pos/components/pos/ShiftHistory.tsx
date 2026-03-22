'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ShiftSummary } from '@/components/pos/ShiftSummary';
import { cn, formatUSD, formatDate, formatDuration } from '@/lib/utils';
import type { Shift } from '@/types';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  DollarSign,
  Eye,
  Search,
  ShoppingCart,
  AlertTriangle,
  CheckCircle2,
  Loader2,
  History,
} from 'lucide-react';

// ── Mock data for initial development ──
const MOCK_SHIFTS: Shift[] = [
  {
    id: 1,
    terminal_id: 'T001',
    opened_by: 1,
    closed_by: 1,
    opener_name: 'Ahmed',
    closer_name: 'Ahmed',
    starting_cash: 200,
    ending_cash: 485.5,
    expected_cash: 490,
    cash_difference: -4.5,
    total_sales: 1250.75,
    total_cash_sales: 890.5,
    total_card_sales: 360.25,
    total_refunds: 25,
    total_transactions: 42,
    items_sold: 87,
    average_sale: 29.78,
    cash_movements: [
      {
        id: 1,
        shift_id: 1,
        type: 'out',
        amount: 50,
        reason: 'Petty cash for supplies',
        performed_by: 'Ahmed',
        created_at: '2026-03-04T12:30:00Z',
      },
      {
        id: 2,
        shift_id: 1,
        type: 'in',
        amount: 20,
        reason: 'Change float adjustment',
        performed_by: 'Ahmed',
        created_at: '2026-03-04T14:15:00Z',
      },
    ],
    status: 'closed',
    opened_at: '2026-03-04T08:00:00Z',
    closed_at: '2026-03-04T16:30:00Z',
    notes: 'Normal day shift.',
  },
  {
    id: 2,
    terminal_id: 'T001',
    opened_by: 2,
    closed_by: 2,
    opener_name: 'Sara',
    closer_name: 'Sara',
    starting_cash: 200,
    ending_cash: 320,
    expected_cash: 320,
    cash_difference: 0,
    total_sales: 780.0,
    total_cash_sales: 520.0,
    total_card_sales: 260.0,
    total_refunds: 0,
    total_transactions: 28,
    items_sold: 54,
    average_sale: 27.86,
    cash_movements: [],
    status: 'closed',
    opened_at: '2026-03-03T08:00:00Z',
    closed_at: '2026-03-03T15:00:00Z',
  },
  {
    id: 3,
    terminal_id: 'T001',
    opened_by: 1,
    closed_by: 1,
    opener_name: 'Ahmed',
    closer_name: 'Ahmed',
    starting_cash: 150,
    ending_cash: 610,
    expected_cash: 595,
    cash_difference: 15,
    total_sales: 2100.0,
    total_cash_sales: 1445.0,
    total_card_sales: 655.0,
    total_refunds: 50,
    total_transactions: 65,
    items_sold: 130,
    average_sale: 32.31,
    cash_movements: [
      {
        id: 3,
        shift_id: 3,
        type: 'out',
        amount: 100,
        reason: 'Bank deposit',
        performed_by: 'Ahmed',
        created_at: '2026-03-02T14:00:00Z',
      },
    ],
    status: 'closed',
    opened_at: '2026-03-02T07:30:00Z',
    closed_at: '2026-03-02T17:45:00Z',
    notes: 'Busy weekend shift.',
  },
  {
    id: 4,
    terminal_id: 'T001',
    opened_by: 3,
    closed_by: 3,
    opener_name: 'Omar',
    closer_name: 'Omar',
    starting_cash: 200,
    ending_cash: 198,
    expected_cash: 200,
    cash_difference: -2,
    total_sales: 450.0,
    total_cash_sales: 200.0,
    total_card_sales: 250.0,
    total_refunds: 0,
    total_transactions: 15,
    items_sold: 22,
    average_sale: 30.0,
    cash_movements: [],
    status: 'closed',
    opened_at: '2026-03-01T09:00:00Z',
    closed_at: '2026-03-01T14:00:00Z',
  },
];

interface ShiftHistoryProps {
  className?: string;
}

export function ShiftHistory({ className }: ShiftHistoryProps) {
  const t = useTranslations('pos');

  // TODO: Replace mock data with useShiftHistory when API is ready
  // const { data, isLoading } = useShiftHistory(params);
  const shifts = MOCK_SHIFTS;
  const isLoading = false;

  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [page, setPage] = useState(1);
  const perPage = 10;

  const filteredShifts = useMemo(() => {
    let result = [...shifts];

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (s) =>
          s.opener_name.toLowerCase().includes(q) ||
          s.closer_name?.toLowerCase().includes(q) ||
          s.notes?.toLowerCase().includes(q),
      );
    }

    if (dateFrom) {
      const from = new Date(dateFrom);
      result = result.filter((s) => new Date(s.opened_at) >= from);
    }

    if (dateTo) {
      const to = new Date(dateTo);
      to.setHours(23, 59, 59, 999);
      result = result.filter((s) => new Date(s.opened_at) <= to);
    }

    return result;
  }, [shifts, searchQuery, dateFrom, dateTo]);

  const totalPages = Math.max(1, Math.ceil(filteredShifts.length / perPage));
  const paginatedShifts = filteredShifts.slice(
    (page - 1) * perPage,
    page * perPage,
  );

  const getDiffBadge = (shift: Shift) => {
    const diff = shift.cash_difference ?? 0;
    const abs = Math.abs(diff);

    if (abs < 0.01) {
      return (
        <Badge
          variant="secondary"
          className="bg-green-100 text-green-700 border-green-200"
        >
          <CheckCircle2 className="mr-1 h-3 w-3" />
          {t('match')}
        </Badge>
      );
    }
    if (abs <= 5) {
      return (
        <Badge
          variant="secondary"
          className="bg-yellow-100 text-yellow-700 border-yellow-200"
        >
          <AlertTriangle className="mr-1 h-3 w-3" />
          {diff >= 0 ? '+' : ''}
          {formatUSD(diff)}
        </Badge>
      );
    }
    return (
      <Badge
        variant="secondary"
        className="bg-red-100 text-red-700 border-red-200"
      >
        <AlertTriangle className="mr-1 h-3 w-3" />
        {diff >= 0 ? '+' : ''}
        {formatUSD(diff)}
      </Badge>
    );
  };

  return (
    <>
      <Card className={cn('w-full', className)}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            {t('shiftHistory')}
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder={t('searchShifts')}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setPage(1);
                }}
                className="h-12 pl-9"
                aria-label={t('searchShifts')}
              />
            </div>
            <div className="flex gap-2">
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="date"
                  value={dateFrom}
                  onChange={(e) => {
                    setDateFrom(e.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full sm:w-[160px] pl-9"
                  placeholder={t('from')}
                  aria-label={t('from')}
                />
              </div>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="date"
                  value={dateTo}
                  onChange={(e) => {
                    setDateTo(e.target.value);
                    setPage(1);
                  }}
                  className="h-12 w-full sm:w-[160px] pl-9"
                  placeholder={t('to')}
                  aria-label={t('to')}
                />
              </div>
            </div>
          </div>

          <Separator />

          {/* Shift List */}
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : paginatedShifts.length === 0 ? (
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-muted-foreground">
              <History className="h-12 w-12 text-muted-foreground/50" />
              <p className="text-lg font-medium">{t('noShiftsFound')}</p>
            </div>
          ) : (
            <ScrollArea className="max-h-[60vh]">
              <div className="space-y-2">
                {paginatedShifts.map((shift) => (
                  <button
                    key={shift.id}
                    type="button"
                    onClick={() => setSelectedShift(shift)}
                    className="w-full rounded-lg border p-4 text-left transition-colors hover:bg-accent active:bg-accent/80"
                  >
                    <div className="flex items-start justify-between gap-3">
                      {/* Left: Main info */}
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">
                            {formatDate(shift.opened_at)}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {shift.opener_name}
                          </Badge>
                        </div>

                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {formatDuration(shift.opened_at, shift.closed_at)}
                          </span>
                          <span className="flex items-center gap-1">
                            <ShoppingCart className="h-3.5 w-3.5" />
                            {shift.total_transactions} {t('orders')}
                          </span>
                          <span className="flex items-center gap-1">
                            <DollarSign className="h-3.5 w-3.5" />
                            {formatUSD(shift.total_sales)}
                          </span>
                        </div>
                      </div>

                      {/* Right: Diff badge + View button */}
                      <div className="flex shrink-0 items-center gap-2">
                        {getDiffBadge(shift)}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedShift(shift);
                          }}
                          aria-label={t('viewShiftDetails')}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </ScrollArea>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <>
              <Separator />
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">
                  {t('page')} {page} / {totalPages} —{' '}
                  {filteredShifts.length} {t('shifts')}
                </p>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-10 w-10"
                    disabled={page >= totalPages}
                    onClick={() =>
                      setPage((p) => Math.min(totalPages, p + 1))
                    }
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Shift Detail Dialog */}
      <Dialog
        open={!!selectedShift}
        onOpenChange={(open) => !open && setSelectedShift(null)}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              {t('shiftDetails')}
            </DialogTitle>
          </DialogHeader>
          {selectedShift && (
            <ScrollArea className="max-h-[70vh]">
              <ShiftSummary shift={selectedShift} />
            </ScrollArea>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
