'use client';

import { useState, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { NumPad } from './NumPad';
import { formatUSD, cn } from '@/lib/utils';

interface DiscountDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (type: 'percentage' | 'fixed', value: number) => void;
  /** If provided, the discount applies to a specific item's subtotal for preview */
  itemSubtotal?: number;
  className?: string;
}

export function DiscountDialog({
  open,
  onOpenChange,
  onApply,
  itemSubtotal,
  className,
}: DiscountDialogProps) {
  const t = useTranslations('pos');
  const [tab, setTab] = useState<'percentage' | 'fixed'>('percentage');
  const [inputValue, setInputValue] = useState('');

  const numericValue = parseFloat(inputValue) || 0;

  const previewAmount = useMemo(() => {
    if (!itemSubtotal) return null;
    if (tab === 'percentage') {
      return Math.round(itemSubtotal * (numericValue / 100) * 100) / 100;
    }
    return Math.min(numericValue, itemSubtotal);
  }, [tab, numericValue, itemSubtotal]);

  const handleInput = (key: string) => {
    setInputValue((prev) => {
      // Prevent multiple decimals
      if (key === '.' && prev.includes('.')) return prev;
      // Limit decimal places to 2
      const parts = (prev + key).split('.');
      if (parts[1] && parts[1].length > 2) return prev;
      return prev + key;
    });
  };

  const handleClear = () => setInputValue('');

  const handleBackspace = () => setInputValue((prev) => prev.slice(0, -1));

  const handleApply = () => {
    if (numericValue <= 0) return;
    // Cap percentage at 100
    const value = tab === 'percentage' ? Math.min(numericValue, 100) : numericValue;
    onApply(tab, value);
    setInputValue('');
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) setInputValue('');
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={cn('max-w-sm', className)}>
        <DialogHeader>
          <DialogTitle>{t('applyDiscount')}</DialogTitle>
          <DialogDescription>{t('manualDiscount')}</DialogDescription>
        </DialogHeader>

        <Tabs
          value={tab}
          onValueChange={(v) => {
            setTab(v as 'percentage' | 'fixed');
            setInputValue('');
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="percentage" className="flex-1">
              {t('percentDiscount')}
            </TabsTrigger>
            <TabsTrigger value="fixed" className="flex-1">
              {t('fixedDiscount')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="percentage" className="mt-4">
            <div className="text-center text-3xl font-bold mb-4">
              {inputValue || '0'}%
            </div>
          </TabsContent>

          <TabsContent value="fixed" className="mt-4">
            <div className="text-center text-3xl font-bold mb-4">
              {formatUSD(numericValue)}
            </div>
          </TabsContent>
        </Tabs>

        {previewAmount != null && numericValue > 0 && (
          <p className="text-center text-sm text-muted-foreground">
            {t('discount')}: -{formatUSD(previewAmount)}
          </p>
        )}

        <NumPad
          onInput={handleInput}
          onClear={handleClear}
          onBackspace={handleBackspace}
          showDecimal={tab === 'fixed'}
        />

        <Button
          className="w-full mt-2"
          disabled={numericValue <= 0}
          onClick={handleApply}
        >
          {t('applyDiscount')}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
