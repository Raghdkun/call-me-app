'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn, formatUSD } from '@/lib/utils';
import {
  Play,
  Trash2,
  Pause,
  ShoppingCart,
  Clock,
  StickyNote,
  PackageOpen,
  AlertTriangle,
} from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import type { HeldOrder } from '@/types';

function formatRelativeTime(dateStr: string, t: ReturnType<typeof useTranslations>): string {
  const held = new Date(dateStr).getTime();
  const now = Date.now();
  const diffMs = now - held;
  const diffMin = Math.floor(diffMs / 60_000);
  const diffHr = Math.floor(diffMs / 3_600_000);
  const diffDay = Math.floor(diffMs / 86_400_000);

  if (diffMin < 1) return t('justNow');
  if (diffMin < 60) return t('minutesAgo', { count: diffMin });
  if (diffHr < 24) return t('hoursAgo', { count: diffHr });
  return t('daysAgo', { count: diffDay });
}

interface HeldOrdersProps {
  onRecall?: () => void;
  className?: string;
}

export function HeldOrders({ onRecall, className }: HeldOrdersProps) {
  const t = useTranslations('pos');

  const heldOrders = useCartStore((s) => s.heldOrders);
  const recallOrder = useCartStore((s) => s.recallOrder);
  const deleteHeldOrder = useCartStore((s) => s.deleteHeldOrder);
  const cartItemCount = useCartStore((s) => s.itemCount);

  const [deleteTarget, setDeleteTarget] = useState<HeldOrder | null>(null);

  const sortedOrders = useMemo(
    () => [...heldOrders].sort((a, b) => new Date(b.held_at).getTime() - new Date(a.held_at).getTime()),
    [heldOrders],
  );

  const handleRecall = useCallback(
    (id: string) => {
      recallOrder(id);
      onRecall?.();
    },
    [recallOrder, onRecall],
  );

  const handleConfirmDelete = useCallback(() => {
    if (deleteTarget) {
      deleteHeldOrder(deleteTarget.id);
      setDeleteTarget(null);
    }
  }, [deleteTarget, deleteHeldOrder]);

  if (sortedOrders.length === 0) {
    return (
      <div className={cn('flex flex-col items-center justify-center py-20 text-center', className)}>
        <PackageOpen className="h-14 w-14 text-muted-foreground/50 mb-4" />
        <p className="text-lg font-medium text-muted-foreground">
          {t('noHeldOrders')}
        </p>
        <p className="text-sm text-muted-foreground/70 mt-1 max-w-xs">
          {t('noHeldOrdersHint')}
        </p>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Header */}
      <div className="flex items-center gap-2">
        <Pause className="h-5 w-5 text-muted-foreground" />
        <h3 className="text-base font-semibold">{t('heldOrders')}</h3>
        <Badge variant="secondary" className="ml-auto">
          {sortedOrders.length}
        </Badge>
      </div>

      {cartItemCount() > 0 && (
        <div className="flex items-center gap-2 rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t('recallWarning')}</span>
        </div>
      )}

      <Separator />

      {/* Held orders list */}
      <ScrollArea className="flex-1 min-h-0">
        <div className="space-y-3 pr-1">
          {sortedOrders.map((held) => (
            <Card key={held.id} className="overflow-hidden">
              <CardContent className="p-4 space-y-3">
                {/* Top row: note & time */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    {held.note ? (
                      <div className="flex items-center gap-1.5 mb-1">
                        <StickyNote className="h-3.5 w-3.5 text-yellow-500 shrink-0" />
                        <span className="text-sm font-medium truncate">{held.note}</span>
                      </div>
                    ) : (
                      <span className="text-sm font-medium text-muted-foreground">
                        {t('heldOrder')}
                      </span>
                    )}
                    {held.customer && (
                      <p className="text-xs text-muted-foreground truncate">
                        {held.customer.name}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground shrink-0">
                    <Clock className="h-3.5 w-3.5" />
                    <span>{formatRelativeTime(held.held_at, t)}</span>
                  </div>
                </div>

                {/* Summary row */}
                <div className="flex items-center justify-between rounded-lg bg-muted/50 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                    <span className="text-sm">
                      {held.items.length} {held.items.length === 1 ? t('item') : t('items')}
                    </span>
                  </div>
                  <span className="text-base font-bold tabular-nums">
                    {formatUSD(held.total)}
                  </span>
                </div>

                {/* Action buttons */}
                <div className="flex gap-2">
                  <Button
                    variant="default"
                    className="flex-1 h-11 gap-2 text-sm"
                    onClick={() => handleRecall(held.id)}
                  >
                    <Play className="h-4 w-4" />
                    {t('recall')}
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-11 w-11 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => setDeleteTarget(held)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ScrollArea>

      {/* Delete confirmation dialog */}
      <Dialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
      >
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-destructive" />
              {t('deleteHeldOrder')}
            </DialogTitle>
            <DialogDescription>
              {t('deleteHeldOrderConfirm')}
            </DialogDescription>
          </DialogHeader>

          {deleteTarget && (
            <div className="flex items-center justify-between rounded-lg bg-muted p-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm">
                  {deleteTarget.items.length} {t('items')}
                </span>
              </div>
              <span className="text-lg font-bold tabular-nums">
                {formatUSD(deleteTarget.total)}
              </span>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              {t('cancel')}
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              <Trash2 className="mr-2 h-4 w-4" />
              {t('delete')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
