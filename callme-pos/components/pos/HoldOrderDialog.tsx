'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Pause, ShoppingCart } from 'lucide-react';
import { formatUSD, cn } from '@/lib/utils';

interface HoldOrderDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  itemCount: number;
  total: number;
  onHold: (note?: string) => void;
  className?: string;
}

export function HoldOrderDialog({
  open,
  onOpenChange,
  itemCount,
  total,
  onHold,
  className,
}: HoldOrderDialogProps) {
  const t = useTranslations('pos');
  const [note, setNote] = useState('');

  const handleHold = () => {
    onHold(note.trim() || undefined);
    setNote('');
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) setNote('');
    onOpenChange(val);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={cn('max-w-sm', className)}>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pause className="h-5 w-5" />
            {t('hold')}
          </DialogTitle>
          <DialogDescription>{t('heldOrders')}</DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Order summary */}
          <div className="flex items-center justify-between rounded-lg bg-muted p-4">
            <div className="flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm">
                {itemCount} {t('items')}
              </span>
            </div>
            <span className="text-lg font-bold">{formatUSD(total)}</span>
          </div>

          {/* Note input */}
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t('orderNotesHint')}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleHold();
            }}
          />
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => handleOpenChange(false)}>
            {t('cancel')}
          </Button>
          <Button onClick={handleHold}>
            <Pause className="mr-2 h-4 w-4" />
            {t('hold')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
