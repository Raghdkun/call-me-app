'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { cn, formatUSD, formatDate } from '@/lib/utils';
import {
  Search,
  ScanLine,
  ShoppingBag,
  Clock,
  PackageOpen,
} from 'lucide-react';
import type { Order } from '@/types';

// ── Mock data ──
const MOCK_ORDERS: Order[] = [
  {
    id: 1,
    order_number: 'POS-20260305-0001',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 45.0,
    tax_amount: 4.5,
    discount_amount: 0,
    shipping_cost: 0,
    total: 49.5,
    items: [
      {
        id: 101,
        product_id: 1,
        name: 'Classic White T-Shirt',
        variant_name: 'L',
        sku: 'CWT-L',
        unit_price: 15.0,
        quantity: 2,
        discount_amount: 0,
        tax_amount: 1.5,
        total: 30.0,
      },
      {
        id: 102,
        product_id: 2,
        name: 'Slim Fit Jeans',
        variant_name: '32',
        sku: 'SFJ-32',
        unit_price: 15.0,
        quantity: 1,
        discount_amount: 0,
        tax_amount: 1.5,
        total: 15.0,
      },
    ],
    payments: [
      {
        id: 1,
        method: 'cash',
        amount: 49.5,
        currency: 'USD',
        tendered: 50.0,
        change: 0.5,
        created_at: '2026-03-05T09:22:00Z',
      },
    ],
    customer: {
      id: 1,
      name: 'John Doe',
      phone: '+1 555-1234',
      total_orders: 5,
      total_spent: 320.0,
    },
    created_at: '2026-03-05T09:22:00Z',
    updated_at: '2026-03-05T09:22:00Z',
  },
  {
    id: 2,
    order_number: 'POS-20260305-0002',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 78.0,
    tax_amount: 7.8,
    discount_amount: 5.0,
    shipping_cost: 0,
    total: 80.8,
    items: [
      {
        id: 201,
        product_id: 3,
        name: 'Running Sneakers',
        variant_name: '42',
        sku: 'RS-42',
        unit_price: 65.0,
        quantity: 1,
        discount_amount: 5.0,
        tax_amount: 6.0,
        total: 60.0,
      },
      {
        id: 202,
        product_id: 4,
        name: 'Athletic Socks (3-pack)',
        sku: 'AS-3PK',
        unit_price: 18.0,
        quantity: 1,
        discount_amount: 0,
        tax_amount: 1.8,
        total: 18.0,
      },
    ],
    payments: [
      {
        id: 2,
        method: 'card',
        amount: 80.8,
        currency: 'USD',
        created_at: '2026-03-05T10:05:00Z',
      },
    ],
    created_at: '2026-03-05T10:05:00Z',
    updated_at: '2026-03-05T10:05:00Z',
  },
  {
    id: 3,
    order_number: 'POS-20260305-0003',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 124.0,
    tax_amount: 12.4,
    discount_amount: 0,
    shipping_cost: 0,
    total: 136.4,
    items: [
      {
        id: 301,
        product_id: 5,
        name: 'Leather Belt',
        variant_name: 'Brown / M',
        sku: 'LB-BR-M',
        unit_price: 34.0,
        quantity: 1,
        discount_amount: 0,
        tax_amount: 3.4,
        total: 34.0,
      },
      {
        id: 302,
        product_id: 6,
        name: 'Cotton Polo Shirt',
        variant_name: 'Navy / XL',
        sku: 'CPS-NV-XL',
        unit_price: 45.0,
        quantity: 2,
        discount_amount: 0,
        tax_amount: 4.5,
        total: 90.0,
      },
    ],
    payments: [
      {
        id: 3,
        method: 'cash',
        amount: 136.4,
        currency: 'USD',
        tendered: 140.0,
        change: 3.6,
        created_at: '2026-03-05T11:30:00Z',
      },
    ],
    customer: {
      id: 2,
      name: 'Sarah Smith',
      phone: '+1 555-5678',
      total_orders: 12,
      total_spent: 890.0,
    },
    created_at: '2026-03-05T11:30:00Z',
    updated_at: '2026-03-05T11:30:00Z',
  },
  {
    id: 4,
    order_number: 'POS-20260305-0004',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 22.0,
    tax_amount: 2.2,
    discount_amount: 0,
    shipping_cost: 0,
    total: 24.2,
    items: [
      {
        id: 401,
        product_id: 7,
        name: 'Wireless Earbuds Case',
        sku: 'WEC-001',
        unit_price: 22.0,
        quantity: 1,
        discount_amount: 0,
        tax_amount: 2.2,
        total: 22.0,
      },
    ],
    payments: [
      {
        id: 4,
        method: 'card',
        amount: 24.2,
        currency: 'USD',
        created_at: '2026-03-05T12:15:00Z',
      },
    ],
    created_at: '2026-03-05T12:15:00Z',
    updated_at: '2026-03-05T12:15:00Z',
  },
  {
    id: 5,
    order_number: 'POS-20260305-0005',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 210.0,
    tax_amount: 21.0,
    discount_amount: 10.0,
    shipping_cost: 0,
    total: 221.0,
    items: [
      {
        id: 501,
        product_id: 8,
        name: 'Winter Jacket',
        variant_name: 'Black / L',
        sku: 'WJ-BLK-L',
        unit_price: 120.0,
        quantity: 1,
        discount_amount: 10.0,
        tax_amount: 11.0,
        total: 110.0,
      },
      {
        id: 502,
        product_id: 9,
        name: 'Wool Scarf',
        variant_name: 'Grey',
        sku: 'WS-GRY',
        unit_price: 35.0,
        quantity: 2,
        discount_amount: 0,
        tax_amount: 3.5,
        total: 70.0,
      },
      {
        id: 503,
        product_id: 1,
        name: 'Classic White T-Shirt',
        variant_name: 'M',
        sku: 'CWT-M',
        unit_price: 15.0,
        quantity: 2,
        discount_amount: 0,
        tax_amount: 1.5,
        total: 30.0,
      },
    ],
    payments: [
      {
        id: 5,
        method: 'cash',
        amount: 221.0,
        currency: 'USD',
        tendered: 230.0,
        change: 9.0,
        created_at: '2026-03-05T13:45:00Z',
      },
    ],
    customer: {
      id: 3,
      name: 'Mike Johnson',
      total_orders: 3,
      total_spent: 410.0,
    },
    created_at: '2026-03-05T13:45:00Z',
    updated_at: '2026-03-05T13:45:00Z',
  },
];

interface OrderLookupProps {
  onSelect: (order: Order) => void;
  className?: string;
}

export function OrderLookup({ onSelect, className }: OrderLookupProps) {
  const t = useTranslations('pos');
  const [query, setQuery] = useState('');
  const recentOrders = useMemo(
    () => MOCK_ORDERS.slice(0, 10),
    [],
  );

  const filteredOrders = useMemo(() => {
    if (!query.trim()) return null;
    const q = query.trim().toLowerCase();
    return MOCK_ORDERS.filter(
      (o) =>
        o.order_number.toLowerCase().includes(q) ||
        o.customer?.name.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSearch = useCallback(
    (value: string) => {
      setQuery(value);
    },
    [],
  );

  const displayOrders = filteredOrders ?? recentOrders;
  const showingSearch = filteredOrders !== null;

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Search input */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          placeholder={t('searchOrderPlaceholder')}
          className="h-14 pl-11 pr-12 text-lg"
          aria-label={t('searchOrderPlaceholder')}
          autoFocus
        />
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-1 top-1/2 h-12 w-12 -translate-y-1/2"
          aria-label={t('scanBarcode')}
        >
          <ScanLine className="h-5 w-5" />
        </Button>
      </div>

      {/* Section label */}
      <div className="flex items-center gap-2 px-1">
        {showingSearch ? (
          <Search className="h-4 w-4 text-muted-foreground" />
        ) : (
          <Clock className="h-4 w-4 text-muted-foreground" />
        )}
        <span className="text-sm font-medium text-muted-foreground">
          {showingSearch
            ? `${t('searchResults')} (${displayOrders.length})`
            : t('recentOrders')}
        </span>
      </div>

      <Separator />

      {/* Order list */}
      <ScrollArea className="max-h-[calc(100vh-20rem)] min-h-40">
        {displayOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <PackageOpen className="h-12 w-12 text-muted-foreground/50 mb-3" />
            <p className="text-lg font-medium text-muted-foreground">
              {t('orderNotFound')}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1">
              {t('orderNotFoundHint')}
            </p>
          </div>
        ) : (
          <div className="space-y-2 pr-3">
            {displayOrders.map((order) => (
              <Card
                key={order.id}
                className="cursor-pointer transition-colors hover:bg-accent/50 active:bg-accent"
                role="button"
                tabIndex={0}
                onClick={() => onSelect(order)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelect(order);
                  }
                }}
              >
                <CardContent className="flex items-center gap-4 p-4">
                  {/* Icon */}
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                    <ShoppingBag className="h-5 w-5 text-primary" />
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-base truncate">
                        {order.order_number}
                      </span>
                      <Badge variant="secondary" className="shrink-0 text-xs">
                        {order.items.length}{' '}
                        {order.items.length === 1
                          ? t('item')
                          : t('items')}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-sm text-muted-foreground truncate">
                        {order.customer?.name ?? t('walkInCustomer')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        • {formatDate(order.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Total + action */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-lg font-bold tabular-nums">
                      {formatUSD(order.total)}
                    </span>
                    <Button size="sm" variant="outline" className="h-9 text-xs">
                      {t('select')}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
