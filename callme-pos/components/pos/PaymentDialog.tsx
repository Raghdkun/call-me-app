'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CashPayment } from './CashPayment';
import { CardPayment } from './CardPayment';
import { SplitPayment } from './SplitPayment';
import { PaymentComplete } from './PaymentComplete';
import { useCartStore } from '@/stores/cartStore';
import { useShiftStore } from '@/stores/shiftStore';
import { formatUSD } from '@/lib/utils';
import { Banknote, CreditCard, Split } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PaymentDialog({ open, onOpenChange }: PaymentDialogProps) {
  const t = useTranslations('pos');
  const [activeTab, setActiveTab] = useState('cash');
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<{
    orderNumber: string;
    total: number;
    payments: Array<{ method: string; amount: number }>;
    change: number;
  } | null>(null);

  const total = useCartStore((s) => s.total());
  const subtotal = useCartStore((s) => s.subtotal());
  const tax = useCartStore((s) => s.taxAmount());
  const discountAmount = useCartStore((s) => s.discountAmount());
  const items = useCartStore((s) => s.items);
  const customer = useCartStore((s) => s.customer);
  const clearCart = useCartStore((s) => s.clearCart);
  const currentShift = useShiftStore((s) => s.currentShift);

  const handlePayment = async (
    payments: Array<{ method: string; amount: number }>,
    change: number,
  ) => {
    setIsProcessing(true);
    try {
      // Build order payload for the API
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const _payload = {
        items,
        subtotal,
        tax,
        discount_amount: discountAmount,
        total,
        payments,
        customer_id: customer?.id ?? null,
        shift_id: currentShift?.id ?? null,
      };

      // Simulate API call — replace with actual order creation endpoint
      await new Promise((resolve) => setTimeout(resolve, 1000));
      const orderNumber = `ORD-${Date.now().toString(36).toUpperCase()}`;

      setCompletedOrder({ orderNumber, total, payments, change });
      clearCart();
      toast.success(t('orderComplete'));
    } catch {
      toast.error(t('paymentFailed'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClose = () => {
    setCompletedOrder(null);
    setActiveTab('cash');
    onOpenChange(false);
  };

  if (completedOrder) {
    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-md">
          <PaymentComplete
            orderNumber={completedOrder.orderNumber}
            total={completedOrder.total}
            payments={completedOrder.payments}
            change={completedOrder.change}
            onClose={handleClose}
            onPrint={() => {
              toast.info(t('printReceipt'));
            }}
          />
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl">{t('payment')}</DialogTitle>
        </DialogHeader>

        <div className="rounded-lg bg-primary/5 p-4 text-center mb-4">
          <p className="text-sm text-muted-foreground">{t('totalDue')}</p>
          <p className="text-3xl font-bold">{formatUSD(total)}</p>
          {discountAmount > 0 && (
            <p className="text-sm text-red-500">
              -{formatUSD(discountAmount)} {t('discount')}
            </p>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="cash" className="gap-2">
              <Banknote className="h-4 w-4" />
              {t('cash')}
            </TabsTrigger>
            <TabsTrigger value="card" className="gap-2">
              <CreditCard className="h-4 w-4" />
              {t('card')}
            </TabsTrigger>
            <TabsTrigger value="split" className="gap-2">
              <Split className="h-4 w-4" />
              {t('splitPayment')}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="cash">
            <CashPayment
              total={total}
              onPay={handlePayment}
              isProcessing={isProcessing}
            />
          </TabsContent>
          <TabsContent value="card">
            <CardPayment
              total={total}
              onPay={handlePayment}
              isProcessing={isProcessing}
            />
          </TabsContent>
          <TabsContent value="split">
            <SplitPayment
              total={total}
              onPay={handlePayment}
              isProcessing={isProcessing}
            />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
