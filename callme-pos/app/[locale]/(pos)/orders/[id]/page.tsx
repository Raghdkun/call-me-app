'use client';

import { useParams, useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { OrderDetail } from '@/components/pos/OrderDetail';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import type { Order } from '@/types';

// Mock order data — will be replaced with API call
const MOCK_ORDER: Order = {
  id: 1,
  order_number: 'ORD-001',
  status: 'completed',
  payment_status: 'paid',
  items: [
    { id: 1, product_id: 1, name: 'iPhone 15 Pro Case', variant_name: 'Black', sku: 'CASE-IP15-BLK', unit_price: 24.99, quantity: 2, discount_amount: 0, tax_amount: 5.50, total: 49.98 },
    { id: 2, product_id: 2, name: 'USB-C Cable 2m', sku: 'CBL-USBC-2M', unit_price: 12.99, quantity: 1, discount_amount: 0, tax_amount: 1.43, total: 12.99 },
  ],
  subtotal: 62.97,
  tax_amount: 6.93,
  discount_amount: 0,
  shipping_cost: 0,
  total: 69.90,
  payments: [{ id: 1, method: 'cash', amount: 70.00, currency: 'USD', tendered: 70.00, change: 0.10, created_at: new Date().toISOString() }],
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

export default function OrderDetailPage() {
  const router = useRouter();
  const t = useTranslations('common');

  return (
    <div className="p-4 max-w-3xl mx-auto space-y-4">
      <Button variant="ghost" onClick={() => router.back()} className="gap-2">
        <ArrowLeft className="h-4 w-4" />
        {t('back')}
      </Button>
      <OrderDetail order={MOCK_ORDER} onClose={() => router.back()} />
    </div>
  );
}
