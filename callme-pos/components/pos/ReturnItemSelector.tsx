'use client';

import { useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn, formatUSD } from '@/lib/utils';
import { Minus, Plus, CheckSquare, Square, Package } from 'lucide-react';
import type { Order, OrderItem } from '@/types';

// ── Return reasons ──
const RETURN_REASONS = [
  { value: 'defective', labelKey: 'returnReasonDefective' },
  { value: 'wrong_item', labelKey: 'returnReasonWrongItem' },
  { value: 'changed_mind', labelKey: 'returnReasonChangedMind' },
  { value: 'size_color_wrong', labelKey: 'returnReasonSizeColorWrong' },
  { value: 'other', labelKey: 'returnReasonOther' },
] as const;

export interface SelectedReturnItem {
  orderItem: OrderItem;
  quantity: number;
  reason: string;
}

interface ReturnItemSelectorProps {
  order: Order;
  selectedItems: SelectedReturnItem[];
  onChange: (items: SelectedReturnItem[]) => void;
  className?: string;
}

export function ReturnItemSelector({
  order,
  selectedItems,
  onChange,
  className,
}: ReturnItemSelectorProps) {
  const t = useTranslations('pos');

  // ── Helpers ──
  const selectedMap = useMemo(() => {
    const map = new Map<number, SelectedReturnItem>();
    selectedItems.forEach((si) => map.set(si.orderItem.id, si));
    return map;
  }, [selectedItems]);

  const isSelected = useCallback(
    (itemId: number) => selectedMap.has(itemId),
    [selectedMap],
  );

  const allSelected = order.items.length > 0 && order.items.every((oi) => isSelected(oi.id));

  // ── Toggle item ──
  const toggleItem = useCallback(
    (orderItem: OrderItem) => {
      if (isSelected(orderItem.id)) {
        onChange(selectedItems.filter((si) => si.orderItem.id !== orderItem.id));
      } else {
        onChange([
          ...selectedItems,
          { orderItem, quantity: 1, reason: 'defective' },
        ]);
      }
    },
    [selectedItems, onChange, isSelected],
  );

  // ── Select all / deselect all ──
  const toggleAll = useCallback(() => {
    if (allSelected) {
      onChange([]);
    } else {
      onChange(
        order.items.map((oi) => {
          const existing = selectedMap.get(oi.id);
          return existing ?? { orderItem: oi, quantity: 1, reason: 'defective' };
        }),
      );
    }
  }, [allSelected, order.items, selectedMap, onChange]);

  // ── Update quantity ──
  const updateQuantity = useCallback(
    (itemId: number, qty: number) => {
      onChange(
        selectedItems.map((si) =>
          si.orderItem.id === itemId ? { ...si, quantity: qty } : si,
        ),
      );
    },
    [selectedItems, onChange],
  );

  // ── Update reason ──
  const updateReason = useCallback(
    (itemId: number, reason: string) => {
      onChange(
        selectedItems.map((si) =>
          si.orderItem.id === itemId ? { ...si, reason } : si,
        ),
      );
    },
    [selectedItems, onChange],
  );

  // ── Refund total ──
  const refundTotal = useMemo(
    () =>
      selectedItems.reduce(
        (sum, si) => sum + si.orderItem.unit_price * si.quantity,
        0,
      ),
    [selectedItems],
  );

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Select all bar */}
      <div className="flex items-center justify-between px-1">
        <Button
          variant="ghost"
          size="default"
          className="gap-2 text-sm h-11"
          onClick={toggleAll}
        >
          {allSelected ? (
            <CheckSquare className="h-4 w-4 text-primary" />
          ) : (
            <Square className="h-4 w-4" />
          )}
          {allSelected
            ? t('deselectAll')
            : t('selectAll')}
        </Button>
        <Badge variant="secondary" className="text-sm">
          {selectedItems.length} / {order.items.length}{' '}
          {t('selected')}
        </Badge>
      </div>

      <Separator />

      {/* Items */}
      <ScrollArea className="max-h-[calc(100vh-20rem)] min-h-40">
        <div className="space-y-3 pr-3">
          {order.items.map((oi) => {
            const selected = selectedMap.get(oi.id);
            const active = !!selected;

            return (
              <Card
                key={oi.id}
                className={cn(
                  'transition-colors',
                  active && 'border-primary/50 bg-primary/5',
                )}
              >
                <CardContent className="p-4 space-y-3">
                  {/* Row 1: checkbox + product info + price */}
                  <div className="flex items-start gap-3">
                    {/* Checkbox area */}
                    <button
                      type="button"
                      className="mt-0.5 shrink-0 touch-manipulation p-2 -m-2 rounded-lg"
                      onClick={() => toggleItem(oi)}
                      aria-label={active ? t('deselect') : t('select')}
                    >
                      {active ? (
                        <CheckSquare className="h-6 w-6 text-primary" />
                      ) : (
                        <Square className="h-6 w-6 text-muted-foreground" />
                      )}
                    </button>

                    {/* Product info */}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-base leading-tight truncate">
                        {oi.name}
                      </p>
                      {oi.variant_name && (
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {oi.variant_name}
                        </p>
                      )}
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {t('originalQty')}: {oi.quantity} × {formatUSD(oi.unit_price)}
                      </p>
                    </div>

                    {/* Line total */}
                    <span className="text-base font-bold tabular-nums shrink-0">
                      {formatUSD(oi.total)}
                    </span>
                  </div>

                  {/* Row 2: qty + reason (only visible when selected) */}
                  {active && selected && (
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 pl-9">
                      {/* Quantity */}
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-muted-foreground whitespace-nowrap">
                          {t('returnQty')}:
                        </span>
                        <div className="inline-flex items-center gap-1">
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 touch-manipulation"
                            disabled={selected.quantity <= 1}
                            onClick={() =>
                              updateQuantity(oi.id, selected.quantity - 1)
                            }
                            aria-label={t('decreaseQuantity')}
                          >
                            <Minus className="h-4 w-4" />
                          </Button>
                          <span className="w-10 text-center font-semibold tabular-nums text-base">
                            {selected.quantity}
                          </span>
                          <Button
                            variant="outline"
                            size="icon"
                            className="h-10 w-10 touch-manipulation"
                            disabled={selected.quantity >= oi.quantity}
                            onClick={() =>
                              updateQuantity(oi.id, selected.quantity + 1)
                            }
                            aria-label={t('increaseQuantity')}
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>

                      {/* Reason */}
                      <Select
                        value={selected.reason}
                        onValueChange={(v) => updateReason(oi.id, v)}
                      >
                        <SelectTrigger className="h-10 w-full sm:w-52 text-sm">
                          <SelectValue placeholder={t('selectReason')} />
                        </SelectTrigger>
                        <SelectContent>
                          {RETURN_REASONS.map((r) => (
                            <SelectItem key={r.value} value={r.value}>
                              {t(r.labelKey)}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      <Separator />

      {/* Refund total */}
      <div className="flex items-center justify-between px-2 py-3 rounded-lg bg-muted/50">
        <div className="flex items-center gap-2">
          <Package className="h-5 w-5 text-muted-foreground" />
          <span className="font-medium">
            {t('estimatedRefund')}
          </span>
        </div>
        <span className="text-xl font-bold tabular-nums">
          {formatUSD(refundTotal)}
        </span>
      </div>
    </div>
  );
}
