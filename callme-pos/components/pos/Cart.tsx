'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { useCart } from '@/hooks/useCart';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { CartItemRow } from './CartItem';
import { CartSummary } from './CartSummary';
import { DiscountDialog } from './DiscountDialog';
import { CouponDialog } from './CouponDialog';
import { CustomerSelector } from './CustomerSelector';
import { HoldOrderDialog } from './HoldOrderDialog';
import {
  ShoppingCart,
  Trash2,
  Pause,
  Percent,
  Ticket,
  UserPlus,
  CreditCard,
} from 'lucide-react';
import type { Customer } from '@/types';


export function Cart() {
  const t = useTranslations('pos');
  const {
    items,
    customer,
    itemCount,
    subtotal,
    taxAmount,
    discountAmount,
    total,
    clearCart,
    removeItem,
    updateQuantity,
    applyOrderDiscount,
    setCustomer,
    removeCustomer,
    holdOrder,
  } = useCart();

  const [discountOpen, setDiscountOpen] = useState(false);
  const [couponOpen, setCouponOpen] = useState(false);
  const [customerOpen, setCustomerOpen] = useState(false);
  const [holdOpen, setHoldOpen] = useState(false);

  const isEmpty = items.length === 0;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold">{t('currentSale')}</h2>
          {!isEmpty && (
            <Badge variant="secondary" className="text-xs">
              {itemCount} {t('items')}
            </Badge>
          )}
        </div>
        {customer && (
          <button
            type="button"
            onClick={removeCustomer}
            className="text-xs text-primary hover:underline"
          >
            {customer.name}
          </button>
        )}
      </div>

      {/* Cart items */}
      {isEmpty ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
          <ShoppingCart className="h-12 w-12" />
          <p className="text-base font-medium">{t('emptyCart')}</p>
          <p className="text-sm">{t('emptyCartHint')}</p>
        </div>
      ) : (
        <ScrollArea className="flex-1">
          <div className="divide-y px-2">
            {items.map((item) => (
              <CartItemRow
                key={item.id}
                item={item}
                onRemove={() => removeItem(item.id)}
                onUpdateQuantity={(qty: number) => updateQuantity(item.id, qty)}
              />
            ))}
          </div>
        </ScrollArea>
      )}

      {/* Summary & Actions */}
      {!isEmpty && (
        <>
          <Separator />
          <CartSummary
            subtotal={subtotal}
            taxAmount={taxAmount}
            discountAmount={discountAmount}
            total={total}
          />
          <Separator />
        </>
      )}

      {/* Action buttons */}
      <div className="space-y-2 px-4 py-3">
        {!isEmpty && (
          <div className="grid grid-cols-4 gap-1.5">
            <Button
              variant="ghost"
              size="sm"
              className="flex-col gap-0.5 h-auto py-2 text-xs"
              onClick={clearCart}
            >
              <Trash2 className="h-4 w-4" />
              {t('clear')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-col gap-0.5 h-auto py-2 text-xs"
              onClick={() => setHoldOpen(true)}
            >
              <Pause className="h-4 w-4" />
              {t('hold')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-col gap-0.5 h-auto py-2 text-xs"
              onClick={() => setDiscountOpen(true)}
            >
              <Percent className="h-4 w-4" />
              {t('discount')}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="flex-col gap-0.5 h-auto py-2 text-xs"
              onClick={() => setCouponOpen(true)}
            >
              <Ticket className="h-4 w-4" />
              {t('couponCode')}
            </Button>
          </div>
        )}

        <div className="flex gap-2">
          <Button
            variant="outline"
            className="flex-1"
            onClick={() => setCustomerOpen(true)}
          >
            <UserPlus className="mr-2 h-4 w-4" />
            {customer ? customer.name : t('addCustomer')}
          </Button>
        </div>

        <Button
          className="h-14 w-full text-lg font-bold shadow-md shadow-primary/20 transition-transform active:scale-[0.98] disabled:opacity-60 disabled:shadow-none"
          disabled={isEmpty}
        >
          <CreditCard className="mr-2 h-5 w-5" />
          {isEmpty
            ? t('payNow')
            : `${t('payNow')} · ${new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(total)}`}
        </Button>
      </div>

      {/* Dialogs */}
      <DiscountDialog
        open={discountOpen}
        onOpenChange={setDiscountOpen}
        onApply={(type: 'percentage' | 'fixed', value: number) => {
          applyOrderDiscount(type, value);
          setDiscountOpen(false);
        }}
      />
      <CouponDialog
        open={couponOpen}
        onOpenChange={setCouponOpen}
        onApply={(code: string) => {
          applyOrderDiscount('coupon', 0, code);
          setCouponOpen(false);
        }}
      />
      <CustomerSelector
        open={customerOpen}
        onOpenChange={setCustomerOpen}
        onSelect={(c: Customer) => {
          setCustomer(c);
          setCustomerOpen(false);
        }}
      />
      <HoldOrderDialog
        open={holdOpen}
        onOpenChange={setHoldOpen}
        itemCount={itemCount}
        total={total}
        onHold={() => {
          holdOrder();
          setHoldOpen(false);
        }}
      />
    </div>
  );
}
