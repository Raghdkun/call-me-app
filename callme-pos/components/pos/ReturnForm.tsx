'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';

import { cn, formatUSD, formatDate } from '@/lib/utils';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Banknote,
  CreditCard,
  Wallet,
  ClipboardList,
} from 'lucide-react';
import type { Order, ReturnResult } from '@/types';

import { OrderLookup } from './OrderLookup';
import {
  ReturnItemSelector,
  type SelectedReturnItem,
} from './ReturnItemSelector';

// ── Steps ──
type Step = 1 | 2 | 3;
const STEP_LABELS = ['findOrder', 'selectItems', 'reviewProcess'] as const;

// ── Refund method config ──
const REFUND_METHODS = [
  { value: 'cash' as const, icon: Banknote, labelKey: 'refundCash' },
  { value: 'card' as const, icon: CreditCard, labelKey: 'refundCard' },
  { value: 'store_credit' as const, icon: Wallet, labelKey: 'refundStoreCredit' },
];

interface ReturnFormProps {
  onComplete?: (result: ReturnResult) => void;
  onCancel?: () => void;
  className?: string;
}

export function ReturnForm({ onComplete, onCancel, className }: ReturnFormProps) {
  const t = useTranslations('pos');

  // ── State ──
  const [step, setStep] = useState<Step>(1);
  const [order, setOrder] = useState<Order | null>(null);
  const [selectedItems, setSelectedItems] = useState<SelectedReturnItem[]>([]);
  const [refundMethod, setRefundMethod] = useState<'cash' | 'card' | 'store_credit'>('cash');
  const [reason, setReason] = useState('');
  const [notes, setNotes] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<ReturnResult | null>(null);

  // ── Computed ──
  const refundTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, si) => sum + si.orderItem.unit_price * si.quantity,
        0,
      ),
    [selectedItems],
  );

  const canProceedStep2 = selectedItems.length > 0;
  const canProcess = canProceedStep2 && reason.trim().length > 0;

  // ── Handlers ──
  const handleOrderSelect = useCallback((o: Order) => {
    setOrder(o);
    setSelectedItems([]);
    setStep(2);
  }, []);

  const handleBack = useCallback(() => {
    if (step === 2) {
      setStep(1);
      setOrder(null);
      setSelectedItems([]);
    } else if (step === 3) {
      setStep(2);
    }
  }, [step]);

  const handleNextToReview = useCallback(() => {
    if (canProceedStep2) setStep(3);
  }, [canProceedStep2]);

  const handleProcess = useCallback(async () => {
    if (!order || !canProcess) return;

    setIsProcessing(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    const returnResult: ReturnResult = {
      id: Date.now(),
      order_id: order.id,
      refund_amount: refundTotal,
      refund_method: refundMethod,
      items: selectedItems.map((si) => ({
        product_id: si.orderItem.product_id,
        variant_id: si.orderItem.variant_id,
        quantity: si.quantity,
        reason: si.reason,
      })),
      status: 'completed',
      created_at: new Date().toISOString(),
    };

    setResult(returnResult);
    setIsProcessing(false);
    onComplete?.(returnResult);
  }, [order, canProcess, refundTotal, refundMethod, selectedItems, onComplete]);

  const handleReset = useCallback(() => {
    setStep(1);
    setOrder(null);
    setSelectedItems([]);
    setRefundMethod('cash');
    setReason('');
    setNotes('');
    setResult(null);
  }, []);

  // ── Success state ──
  if (result) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-12 px-4', className)}>
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-green-100 dark:bg-green-950/30 mb-6">
          <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
        </div>
        <h2 className="text-2xl font-bold mb-2">
          {t('returnProcessed')}
        </h2>
        <p className="text-muted-foreground text-center mb-6">
          {t('returnProcessedDesc')}
        </p>

        <Card className="w-full max-w-sm mb-8">
          <CardContent className="p-5 space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                {t('returnId')}
              </span>
              <span className="font-mono text-sm font-medium">#{result.id}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                {t('orderNumber')}
              </span>
              <span className="text-sm font-medium">
                {order?.order_number}
              </span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                {t('refundAmount')}
              </span>
              <span className="text-lg font-bold text-green-600 dark:text-green-400">
                {formatUSD(result.refund_amount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                {t('refundMethod')}
              </span>
              <Badge variant="secondary">
                {t(`refund${result.refund_method.charAt(0).toUpperCase() + result.refund_method.slice(1)}Label`)}
              </Badge>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-muted-foreground">
                {t('itemsReturned')}
              </span>
              <span className="text-sm font-medium">{result.items.length}</span>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3">
          <Button variant="outline" size="lg" onClick={handleReset} className="h-12 px-6">
            <RotateCcw className="h-4 w-4 mr-2" />
            {t('newReturn')}
          </Button>
          {onCancel && (
            <Button size="lg" onClick={onCancel} className="h-12 px-6">
              {t('done')}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col h-full', className)}>
      {/* ── Step indicator ── */}
      <div className="flex items-center gap-2 px-4 py-3 border-b">
        {STEP_LABELS.map((label, i) => {
          const stepNum = (i + 1) as Step;
          const isActive = step === stepNum;
          const isDone = step > stepNum;
          return (
            <div key={label} className="flex items-center gap-2 flex-1">
              <div
                className={cn(
                  'flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-colors',
                  isActive && 'bg-primary text-primary-foreground',
                  isDone && 'bg-primary/20 text-primary',
                  !isActive && !isDone && 'bg-muted text-muted-foreground',
                )}
              >
                {isDone ? '✓' : stepNum}
              </div>
              <span
                className={cn(
                  'text-sm font-medium hidden sm:inline truncate',
                  isActive && 'text-foreground',
                  !isActive && 'text-muted-foreground',
                )}
              >
                {t(label)}
              </span>
              {i < STEP_LABELS.length - 1 && (
                <div
                  className={cn(
                    'h-px flex-1 mx-1',
                    isDone ? 'bg-primary/40' : 'bg-border',
                  )}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-hidden p-4">
        {/* Step 1: Find Order */}
        {step === 1 && <OrderLookup onSelect={handleOrderSelect} />}

        {/* Step 2: Select Items */}
        {step === 2 && order && (
          <div className="flex flex-col h-full">
            <div className="flex items-center gap-3 mb-4">
              <ClipboardList className="h-5 w-5 text-muted-foreground" />
              <div>
                <p className="font-semibold">{order.order_number}</p>
                <p className="text-sm text-muted-foreground">
                  {formatDate(order.created_at)} • {formatUSD(order.total)}
                </p>
              </div>
            </div>
            <ReturnItemSelector
              order={order}
              selectedItems={selectedItems}
              onChange={setSelectedItems}
              className="flex-1"
            />
          </div>
        )}

        {/* Step 3: Review & Process */}
        {step === 3 && order && (
          <ScrollArea className="h-full">
            <div className="space-y-6 pr-3 pb-4">
              {/* Order summary */}
              <div>
                <h3 className="font-semibold text-lg mb-3">
                  {t('orderSummary')}
                </h3>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex justify-between mb-1">
                      <span className="text-sm text-muted-foreground">
                        {t('orderNumber')}
                      </span>
                      <span className="font-medium">{order.order_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">
                        {t('date')}
                      </span>
                      <span className="text-sm">{formatDate(order.created_at)}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Items being returned */}
              <div>
                <h3 className="font-semibold text-lg mb-3">
                  {t('itemsToReturn')}{' '}
                  <Badge variant="secondary" className="ml-1">
                    {selectedItems.length}
                  </Badge>
                </h3>
                <div className="space-y-2">
                  {selectedItems.map((si) => (
                    <Card key={si.orderItem.id}>
                      <CardContent className="flex items-center gap-3 p-3">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">
                            {si.orderItem.name}
                            {si.orderItem.variant_name
                              ? ` (${si.orderItem.variant_name})`
                              : ''}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {si.quantity} × {formatUSD(si.orderItem.unit_price)}
                          </p>
                        </div>
                        <span className="font-bold tabular-nums">
                          {formatUSD(si.orderItem.unit_price * si.quantity)}
                        </span>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Refund method */}
              <div>
                <h3 className="font-semibold text-lg mb-3">
                  {t('refundMethod')}
                </h3>
                <div className="grid grid-cols-3 gap-3">
                  {REFUND_METHODS.map(({ value, icon: Icon, labelKey }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setRefundMethod(value)}
                      className={cn(
                        'flex flex-col items-center gap-2 rounded-xl border-2 p-4 transition-colors touch-manipulation',
                        refundMethod === value
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/30',
                      )}
                    >
                      <Icon
                        className={cn(
                          'h-6 w-6',
                          refundMethod === value
                            ? 'text-primary'
                            : 'text-muted-foreground',
                        )}
                      />
                      <span
                        className={cn(
                          'text-sm font-medium',
                          refundMethod === value
                            ? 'text-primary'
                            : 'text-muted-foreground',
                        )}
                      >
                        {t(labelKey)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Reason */}
              <div>
                <h3 id="return-reason-label" className="font-semibold text-lg mb-3">
                  {t('returnReason')}
                  <span className="text-destructive ml-0.5">*</span>
                </h3>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={t('returnReasonPlaceholder')}
                  rows={3}
                  aria-labelledby="return-reason-label"
                  aria-required="true"
                  className={cn(
                    'w-full rounded-lg border border-input bg-background px-3 py-2 text-base',
                    'ring-offset-background placeholder:text-muted-foreground',
                    'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                    'resize-none touch-manipulation',
                  )}
                />
              </div>

              {/* Notes */}
              <div>
                <h3 id="additional-notes-label" className="font-semibold text-lg mb-3">
                  {t('additionalNotes')}
                </h3>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t('additionalNotesPlaceholder')}
                  rows={2}
                  aria-labelledby="additional-notes-label"
                  className={cn(
                    'w-full rounded-lg border border-input bg-background px-3 py-2 text-base',
                    'ring-offset-background placeholder:text-muted-foreground',
                    'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                    'resize-none touch-manipulation',
                  )}
                />
              </div>

              <Separator />

              {/* Refund total */}
              <div className="flex items-center justify-between rounded-lg bg-muted/50 p-4">
                <span className="text-lg font-semibold">
                  {t('totalRefund')}
                </span>
                <span className="text-2xl font-bold tabular-nums text-green-600 dark:text-green-400">
                  {formatUSD(refundTotal)}
                </span>
              </div>
            </div>
          </ScrollArea>
        )}
      </div>

      {/* ── Footer actions ── */}
      <div className="border-t px-4 py-3 flex items-center gap-3">
        {step > 1 && (
          <Button
            variant="outline"
            size="lg"
            className="h-12 px-5"
            onClick={handleBack}
            disabled={isProcessing}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t('back')}
          </Button>
        )}

        {step === 1 && onCancel && (
          <Button
            variant="outline"
            size="lg"
            className="h-12 px-5"
            onClick={onCancel}
          >
            {t('cancel')}
          </Button>
        )}

        <div className="flex-1" />

        {step === 2 && (
          <Button
            size="lg"
            className="h-12 px-6"
            onClick={handleNextToReview}
            disabled={!canProceedStep2}
          >
            {t('reviewReturn')}
            <ArrowRight className="h-4 w-4 ml-2" />
          </Button>
        )}

        {step === 3 && (
          <Button
            size="lg"
            className="h-12 px-6 min-w-45"
            onClick={handleProcess}
            disabled={!canProcess || isProcessing}
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                {t('processing')}
              </>
            ) : (
              <>
                <RotateCcw className="h-4 w-4 mr-2" />
                {t('processReturn')}
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
