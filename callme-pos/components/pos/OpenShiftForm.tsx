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
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NumPad } from '@/components/pos/NumPad';
import { CashCount } from '@/components/pos/CashCount';
import { cn, formatUSD, formatDate, formatTime } from '@/lib/utils';
import { useOpenShift } from '@/hooks/useShift';
import {
  Clock,
  DollarSign,
  Keyboard,
  Calculator,
  Loader2,
  LogIn,
} from 'lucide-react';
import { toast } from 'sonner';

interface OpenShiftFormProps {
  terminalId?: string;
}

export function OpenShiftForm({ terminalId = 'POS-1' }: OpenShiftFormProps) {
  const t = useTranslations('pos');
  const router = useRouter();
  const openShiftMutation = useOpenShift();

  const [inputMode, setInputMode] = useState<'numpad' | 'count'>('numpad');
  const [amount, setAmount] = useState('');
  const [denominations, setDenominations] = useState<Record<string, number>>(
    {},
  );
  const [notes, setNotes] = useState('');

  const now = useMemo(() => new Date(), []);
  const startingCash =
    inputMode === 'numpad' ? parseFloat(amount) || 0 : parseFloat(amount) || 0;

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
    if (startingCash < 0) {
      toast.error(t('invalidAmount'));
      return;
    }

    try {
      await openShiftMutation.mutateAsync({
        terminal_id: terminalId,
        starting_cash: startingCash,
        denominations: inputMode === 'count' ? denominations : undefined,
        notes: notes || undefined,
      });
      toast.success(t('shiftOpenedSuccess'));
      router.push('/terminal');
    } catch {
      toast.error(t('shiftOpenError'));
    }
  };

  return (
    <Card className="mx-auto w-full max-w-lg shadow-xl border-border/50">
      <CardHeader className="pb-4 text-center">
        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/25">
          <LogIn className="h-7 w-7 text-primary-foreground" />
        </div>
        <CardTitle className="text-2xl font-bold">
          {t('openShift')}
        </CardTitle>
        <CardDescription className="space-y-1">
          <span className="flex items-center justify-center gap-1.5">
            <Clock className="h-4 w-4" />
            {formatDate(now)} — {formatTime(now)}
          </span>
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Opening Balance Display */}
        <div className="rounded-xl border-2 border-primary/20 bg-primary/5 p-4 text-center">
          <p className="text-sm font-medium text-muted-foreground">
            {t('openingBalance')}
          </p>
          <p className="mt-1 text-4xl font-bold tabular-nums text-primary">
            {formatUSD(startingCash)}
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
          <TabsList className="grid w-full grid-cols-2 h-12">
            <TabsTrigger value="numpad" className="gap-2 h-10">
              <Keyboard className="h-4 w-4" />
              {t('numpad')}
            </TabsTrigger>
            <TabsTrigger value="count" className="gap-2 h-10">
              <Calculator className="h-4 w-4" />
              {t('countCash')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="numpad" className="mt-4 space-y-4">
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

        <Separator />

        {/* Notes */}
        <div>
          <label htmlFor="shift-notes" className="text-sm font-medium text-muted-foreground">
            {t('notes')}
          </label>
          <Input
            id="shift-notes"
            placeholder={t('openShiftNotesPlaceholder')}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="mt-1 h-12"
          />
        </div>
      </CardContent>

      <CardFooter>
        <Button
          className="h-14 w-full text-lg font-bold"
          size="lg"
          onClick={handleSubmit}
          disabled={openShiftMutation.isPending}
        >
          {openShiftMutation.isPending ? (
            <>
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
              {t('openingShift')}
            </>
          ) : (
            <>
              <DollarSign className="mr-2 h-5 w-5" />
              {t('openShift')}
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
