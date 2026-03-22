'use client';

import { useState, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { NumPad } from '@/components/pos/NumPad';
import { cn, formatUSD } from '@/lib/utils';
import { useCashMovement } from '@/hooks/useShift';
import {
  ArrowDownCircle,
  ArrowUpCircle,
  Loader2,
  DollarSign,
} from 'lucide-react';
import { toast } from 'sonner';

interface CashMovementDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CashMovementDialog({
  open,
  onOpenChange,
}: CashMovementDialogProps) {
  const t = useTranslations('pos');
  const cashMovementMutation = useCashMovement();

  const [type, setType] = useState<'in' | 'out'>('in');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');

  const parsedAmount = parseFloat(amount) || 0;
  const isValid = parsedAmount > 0 && reason.trim().length > 0;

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

  const resetForm = useCallback(() => {
    setType('in');
    setAmount('');
    setReason('');
  }, []);

  const handleSubmit = async () => {
    if (!isValid) return;

    try {
      await cashMovementMutation.mutateAsync({
        type,
        amount: parsedAmount,
        reason: reason.trim(),
      });
      toast.success(
        type === 'in'
          ? t('cashInSuccess')
          : t('cashOutSuccess'),
      );
      resetForm();
      onOpenChange(false);
    } catch {
      toast.error(t('cashMovementError'));
    }
  };

  const handleOpenChange = (value: boolean) => {
    if (!value) resetForm();
    onOpenChange(value);
  };

  const quickReasons =
    type === 'in'
      ? ['pettyCashReturn', 'tipDeposit', 'changeFloat', 'other']
      : ['pettyCash', 'supplies', 'bankDeposit', 'other'];

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            {t('cashMovement')}
          </DialogTitle>
          <DialogDescription>{t('cashMovementDescription')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Type Selector */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              variant={type === 'in' ? 'default' : 'outline'}
              className={cn(
                'h-14 text-base font-semibold',
                type === 'in' &&
                  'bg-green-600 hover:bg-green-700 text-white',
              )}
              onClick={() => setType('in')}
            >
              <ArrowDownCircle className="mr-2 h-5 w-5" />
              {t('cashIn')}
            </Button>
            <Button
              type="button"
              variant={type === 'out' ? 'default' : 'outline'}
              className={cn(
                'h-14 text-base font-semibold',
                type === 'out' &&
                  'bg-red-600 hover:bg-red-700 text-white',
              )}
              onClick={() => setType('out')}
            >
              <ArrowUpCircle className="mr-2 h-5 w-5" />
              {t('cashOut')}
            </Button>
          </div>

          {/* Amount Display */}
          <div
            className={cn(
              'rounded-xl border-2 p-4 text-center',
              type === 'in'
                ? 'border-green-200 bg-green-50'
                : 'border-red-200 bg-red-50',
            )}
          >
            <p className="text-sm font-medium text-muted-foreground">
              {t('amount')}
            </p>
            <p
              className={cn(
                'mt-1 text-4xl font-bold tabular-nums',
                type === 'in' ? 'text-green-700' : 'text-red-700',
              )}
            >
              {type === 'out' && parsedAmount > 0 ? '-' : ''}
              {formatUSD(parsedAmount)}
            </p>
          </div>

          {/* NumPad */}
          <NumPad
            onInput={handleNumInput}
            onClear={handleClear}
            onBackspace={handleBackspace}
            showDecimal
          />

          <Separator />

          {/* Reason */}
          <div className="space-y-2">
            <label className="text-sm font-medium">{t('reason')}</label>
            <Input
              placeholder={t('reasonPlaceholder')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="h-12 text-base"
            />
            {/* Quick Reason Buttons */}
            <div className="flex flex-wrap gap-1.5">
              {quickReasons.map((key) => (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => setReason(t(`reason_${key}`))}
                >
                  {t(`reason_${key}`)}
                </Button>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => handleOpenChange(false)}
            className="h-12"
          >
            {t('cancel')}
          </Button>
          <Button
            className={cn(
              'h-12 min-w-[140px] text-base font-bold',
              type === 'in'
                ? 'bg-green-600 hover:bg-green-700'
                : 'bg-red-600 hover:bg-red-700',
            )}
            onClick={handleSubmit}
            disabled={!isValid || cashMovementMutation.isPending}
          >
            {cashMovementMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t('processing')}
              </>
            ) : (
              <>
                {type === 'in' ? (
                  <ArrowDownCircle className="mr-2 h-4 w-4" />
                ) : (
                  <ArrowUpCircle className="mr-2 h-4 w-4" />
                )}
                {type === 'in' ? t('addCashIn') : t('addCashOut')}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
