'use client';

import { useState, useCallback, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { NumPad } from '@/components/pos/NumPad';
import { CashCount } from '@/components/pos/CashCount';
import { ShiftSummary } from '@/components/pos/ShiftSummary';
import { cn, formatUSD, formatDate, formatDuration } from '@/lib/utils';
import { useCurrentShift, useCloseShift } from '@/hooks/useShift';
import {
  Clock,
  DollarSign,
  Keyboard,
  Calculator,
  Loader2,
  LogOut,
  AlertTriangle,
  CheckCircle2,
  ShoppingCart,
  CreditCard,
  Banknote,
  TrendingUp,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';

interface CloseShiftFormProps {
  onComplete?: () => void;
}

export function CloseShiftForm({ onComplete }: CloseShiftFormProps) {
  const t = useTranslations('pos');
  const router = useRouter();
  const { currentShift } = useCurrentShift();
  const closeShiftMutation = useCloseShift();

  const [step, setStep] = useState<'count' | 'review'>('count');
  const [inputMode, setInputMode] = useState<'numpad' | 'count'>('numpad');
  const [amount, setAmount] = useState('');
  const [denominations, setDenominations] = useState<Record<string, number>>(
    {},
  );
  const [notes, setNotes] = useState('');
  const [showReport, setShowReport] = useState(false);

  const endingCash = parseFloat(amount) || 0;
  const expectedCash = currentShift?.expected_cash ?? 0;
  const difference = Math.round((endingCash - expectedCash) * 100) / 100;
  const absDifference = Math.abs(difference);

  const diffStatus: 'match' | 'minor' | 'major' =
    absDifference < 0.01 ? 'match' : absDifference <= 5 ? 'minor' : 'major';

  const diffColors = {
    match: 'border-green-200 bg-green-50 text-green-700',
    minor: 'border-yellow-200 bg-yellow-50 text-yellow-700',
    major: 'border-red-200 bg-red-50 text-red-700',
  };

  const DiffIcon = {
    match: CheckCircle2,
    minor: AlertTriangle,
    major: AlertTriangle,
  }[diffStatus];

  const handleNumInput = useCallback((digit: string) => {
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

  const handleDenominationChange = useCallback(
    (total: number, denoms: Record<string, number>) => {
      setAmount(total.toFixed(2));
      setDenominations(denoms);
    },
    [],
  );

  const handleSubmit = async () => {
    if (!currentShift) return;

    try {
      await closeShiftMutation.mutateAsync({
        ending_cash: endingCash,
        denominations: inputMode === 'count' ? denominations : undefined,
        notes: notes || undefined,
      });
      toast.success(t('shiftClosedSuccess'));
      setShowReport(true);
    } catch {
      toast.error(t('shiftCloseError'));
    }
  };

  if (!currentShift) {
    return (
      <Card className="mx-auto w-full max-w-lg text-center p-8">
        <p className="text-muted-foreground">{t('noOpenShift')}</p>
      </Card>
    );
  }

  // After successful close — show the report
  if (showReport) {
    return (
      <Card className="mx-auto w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
            {t('shiftClosed')}
          </CardTitle>
          <CardDescription>{t('shiftReportDescription')}</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-[60vh]">
            <ShiftSummary
              shift={{
                ...currentShift,
                status: 'closed',
                ending_cash: endingCash,
                expected_cash: expectedCash,
                cash_difference: difference,
                closed_at: new Date().toISOString(),
                notes: notes || currentShift.notes,
              }}
            />
          </ScrollArea>
        </CardContent>
        <CardFooter>
          <Button
            className="h-14 w-full text-lg font-bold"
            size="lg"
            onClick={() => {
              if (onComplete) onComplete();
              else router.push('/');
            }}
          >
            <FileText className="mr-2 h-5 w-5" />
            {t('done')}
          </Button>
        </CardFooter>
      </Card>
    );
  }

  return (
    <Card className="mx-auto w-full max-w-lg shadow-xl border-border/50">
      <CardHeader className="pb-4 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-destructive shadow-lg shadow-destructive/25">
          <LogOut className="h-7 w-7 text-destructive-foreground" />
        </div>
        <CardTitle className="text-2xl font-bold">
          {t('closeShift')}
        </CardTitle>
        <CardDescription>
          <span className="flex items-center justify-center gap-1.5">
            <Clock className="h-4 w-4" />
            {t('openedAt')}: {formatDate(currentShift.opened_at)} —{' '}
            {formatDuration(currentShift.opened_at)}
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Shift Quick Stats */}
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg border p-2">
            <ShoppingCart className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-bold">
              {currentShift.total_transactions ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">{t('orders')}</p>
          </div>
          <div className="rounded-lg border p-2">
            <TrendingUp className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-bold">
              {formatUSD(currentShift.total_sales ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground">{t('totalSales')}</p>
          </div>
          <div className="rounded-lg border p-2">
            <DollarSign className="mx-auto h-4 w-4 text-muted-foreground" />
            <p className="mt-1 text-lg font-bold">
              {formatUSD(expectedCash)}
            </p>
            <p className="text-xs text-muted-foreground">{t('expectedCash')}</p>
          </div>
        </div>

        <Separator />

        {step === 'count' && (
          <>
            {/* Cash Counting */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {t('countYourCash')}
              </h3>

              {/* Amount Display */}
              <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-4 text-center">
                <p className="text-sm font-medium text-muted-foreground">
                  {t('actualCash')}
                </p>
                <p className="mt-1 text-4xl font-bold tabular-nums text-primary">
                  {formatUSD(endingCash)}
                </p>
              </div>

              {/* Input Mode Tabs */}
              <Tabs
                value={inputMode}
                onValueChange={(v) => {
                  setInputMode(v as 'numpad' | 'count');
                  setAmount('');
                }}
              >
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="numpad" className="gap-2">
                    <Keyboard className="h-4 w-4" />
                    {t('numpad')}
                  </TabsTrigger>
                  <TabsTrigger value="count" className="gap-2">
                    <Calculator className="h-4 w-4" />
                    {t('countCash')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="numpad" className="mt-4">
                  <NumPad
                    onInput={handleNumInput}
                    onClear={handleClear}
                    onBackspace={handleBackspace}
                    showDecimal
                  />
                </TabsContent>

                <TabsContent value="count" className="mt-4">
                  <CashCount onChange={handleDenominationChange} />
                </TabsContent>
              </Tabs>

              {/* Expected vs Actual Comparison */}
              {endingCash > 0 && (
                <>
                  <Separator />
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {t('expectedCash')}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatUSD(expectedCash)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">
                        {t('actualCash')}
                      </span>
                      <span className="font-medium tabular-nums">
                        {formatUSD(endingCash)}
                      </span>
                    </div>
                    <div
                      className={cn(
                        'flex items-center justify-between rounded-lg border p-3 font-medium',
                        diffColors[diffStatus],
                      )}
                    >
                      <span className="flex items-center gap-2">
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
            </div>

            <Button
              className="h-12 w-full text-base font-semibold"
              onClick={() => setStep('review')}
              disabled={endingCash <= 0}
            >
              {t('reviewAndClose')}
            </Button>
          </>
        )}

        {step === 'review' && (
          <>
            {/* Review */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
                {t('reviewShiftClose')}
              </h3>

              {/* Summary Stats */}
              <div className="space-y-2 rounded-lg border p-3">
                <SummaryLine
                  label={t('openingBalance')}
                  value={formatUSD(currentShift.starting_cash ?? currentShift.opening_balance ?? 0)}
                />
                <SummaryLine
                  label={t('cashSales')}
                  value={formatUSD(currentShift.total_cash_sales ?? 0)}
                />
                <SummaryLine
                  label={t('cardSales')}
                  value={formatUSD(currentShift.total_card_sales ?? 0)}
                />
                <SummaryLine
                  label={t('totalSales')}
                  value={formatUSD(currentShift.total_sales ?? 0)}
                  bold
                />
                <Separator className="my-1" />
                <SummaryLine
                  label={t('expectedCash')}
                  value={formatUSD(expectedCash)}
                />
                <SummaryLine
                  label={t('actualCash')}
                  value={formatUSD(endingCash)}
                  bold
                />
                <div
                  className={cn(
                    'flex items-center justify-between rounded p-2',
                    diffColors[diffStatus],
                  )}
                >
                  <span className="flex items-center gap-2 text-sm font-medium">
                    <DiffIcon className="h-4 w-4" />
                    {t('difference')}
                  </span>
                  <span className="font-bold tabular-nums">
                    {difference >= 0 ? '+' : ''}
                    {formatUSD(difference)}
                  </span>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">
                  {t('notes')}
                </label>
                <textarea
                  placeholder={t('closeShiftNotesPlaceholder')}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                  className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                variant="outline"
                className="h-12 flex-1"
                onClick={() => setStep('count')}
              >
                {t('back')}
              </Button>
              <Button
                className="h-14 flex-[2] text-lg font-bold"
                size="lg"
                onClick={handleSubmit}
                disabled={closeShiftMutation.isPending}
              >
                {closeShiftMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    {t('closingShift')}
                  </>
                ) : (
                  <>
                    <LogOut className="mr-2 h-5 w-5" />
                    {t('closeShift')}
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}

// ── Helper ──

function SummaryLine({
  label,
  value,
  bold = false,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className={cn('tabular-nums', bold && 'font-bold text-foreground')}>
        {value}
      </span>
    </div>
  );
}
