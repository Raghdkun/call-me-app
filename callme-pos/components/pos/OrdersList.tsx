'use client';

import { useState, useMemo, useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn, formatUSD, formatDate, formatTime } from '@/lib/utils';
import {
  Search,
  ShoppingBag,
  PackageOpen,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
  Filter,
} from 'lucide-react';
import { OrderDetail } from './OrderDetail';
import type { Order } from '@/types';

// ── Mock data ──
const MOCK_ORDERS: Order[] = [
  {
    id: 1,
    order_number: 'POS-20260314-0001',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 45.0,
    tax_amount: 4.5,
    discount_amount: 0,
    shipping_cost: 0,
    total: 49.5,
    items: [
      { id: 101, product_id: 1, name: 'Classic White T-Shirt', variant_name: 'L', sku: 'CWT-L', unit_price: 15.0, quantity: 2, discount_amount: 0, tax_amount: 1.5, total: 30.0 },
      { id: 102, product_id: 2, name: 'Slim Fit Jeans', variant_name: '32', sku: 'SFJ-32', unit_price: 15.0, quantity: 1, discount_amount: 0, tax_amount: 1.5, total: 15.0 },
    ],
    payments: [{ id: 1, method: 'cash', amount: 49.5, currency: 'USD', tendered: 50.0, change: 0.5, created_at: '2026-03-14T09:22:00Z' }],
    customer: { id: 1, name: 'John Doe', phone: '+1 555-1234', total_orders: 5, total_spent: 320.0 },
    created_at: '2026-03-14T09:22:00Z',
    updated_at: '2026-03-14T09:22:00Z',
  },
  {
    id: 2,
    order_number: 'POS-20260314-0002',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 78.0,
    tax_amount: 7.8,
    discount_amount: 5.0,
    shipping_cost: 0,
    total: 80.8,
    items: [
      { id: 201, product_id: 3, name: 'Running Sneakers', variant_name: '42', sku: 'RS-42', unit_price: 65.0, quantity: 1, discount_amount: 5.0, tax_amount: 6.0, total: 60.0 },
      { id: 202, product_id: 4, name: 'Athletic Socks (3-pack)', sku: 'AS-3PK', unit_price: 18.0, quantity: 1, discount_amount: 0, tax_amount: 1.8, total: 18.0 },
    ],
    payments: [{ id: 2, method: 'card', amount: 80.8, currency: 'USD', created_at: '2026-03-14T10:05:00Z' }],
    created_at: '2026-03-14T10:05:00Z',
    updated_at: '2026-03-14T10:05:00Z',
  },
  {
    id: 3,
    order_number: 'POS-20260313-0003',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 124.0,
    tax_amount: 12.4,
    discount_amount: 0,
    shipping_cost: 0,
    total: 136.4,
    items: [
      { id: 301, product_id: 5, name: 'Leather Belt', variant_name: 'Brown / M', sku: 'LB-BR-M', unit_price: 34.0, quantity: 1, discount_amount: 0, tax_amount: 3.4, total: 34.0 },
      { id: 302, product_id: 6, name: 'Cotton Polo Shirt', variant_name: 'Navy / XL', sku: 'CPS-NV-XL', unit_price: 45.0, quantity: 2, discount_amount: 0, tax_amount: 4.5, total: 90.0 },
    ],
    payments: [{ id: 3, method: 'cash', amount: 136.4, currency: 'USD', tendered: 140.0, change: 3.6, created_at: '2026-03-13T11:30:00Z' }],
    customer: { id: 2, name: 'Sarah Smith', phone: '+1 555-5678', total_orders: 12, total_spent: 890.0 },
    created_at: '2026-03-13T11:30:00Z',
    updated_at: '2026-03-13T11:30:00Z',
  },
  {
    id: 4,
    order_number: 'POS-20260313-0004',
    status: 'refunded',
    payment_status: 'refunded',
    subtotal: 22.0,
    tax_amount: 2.2,
    discount_amount: 0,
    shipping_cost: 0,
    total: 24.2,
    items: [
      { id: 401, product_id: 7, name: 'Wireless Earbuds Case', sku: 'WEC-001', unit_price: 22.0, quantity: 1, discount_amount: 0, tax_amount: 2.2, total: 22.0 },
    ],
    payments: [{ id: 4, method: 'card', amount: 24.2, currency: 'USD', created_at: '2026-03-13T12:15:00Z' }],
    created_at: '2026-03-13T12:15:00Z',
    updated_at: '2026-03-13T12:15:00Z',
  },
  {
    id: 5,
    order_number: 'POS-20260312-0005',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 210.0,
    tax_amount: 21.0,
    discount_amount: 10.0,
    shipping_cost: 0,
    total: 221.0,
    items: [
      { id: 501, product_id: 8, name: 'Winter Jacket', variant_name: 'Black / L', sku: 'WJ-BLK-L', unit_price: 120.0, quantity: 1, discount_amount: 10.0, tax_amount: 11.0, total: 110.0 },
      { id: 502, product_id: 9, name: 'Wool Scarf', variant_name: 'Grey', sku: 'WS-GRY', unit_price: 35.0, quantity: 2, discount_amount: 0, tax_amount: 3.5, total: 70.0 },
      { id: 503, product_id: 1, name: 'Classic White T-Shirt', variant_name: 'M', sku: 'CWT-M', unit_price: 15.0, quantity: 2, discount_amount: 0, tax_amount: 1.5, total: 30.0 },
    ],
    payments: [{ id: 5, method: 'cash', amount: 221.0, currency: 'USD', tendered: 230.0, change: 9.0, created_at: '2026-03-12T13:45:00Z' }],
    customer: { id: 3, name: 'Mike Johnson', total_orders: 3, total_spent: 410.0 },
    created_at: '2026-03-12T13:45:00Z',
    updated_at: '2026-03-12T13:45:00Z',
  },
  {
    id: 6,
    order_number: 'POS-20260312-0006',
    status: 'completed',
    payment_status: 'partially_refunded',
    subtotal: 95.0,
    tax_amount: 9.5,
    discount_amount: 0,
    shipping_cost: 0,
    total: 104.5,
    items: [
      { id: 601, product_id: 10, name: 'Denim Jacket', variant_name: 'M', sku: 'DJ-M', unit_price: 75.0, quantity: 1, discount_amount: 0, tax_amount: 7.5, total: 75.0 },
      { id: 602, product_id: 11, name: 'Canvas Tote Bag', sku: 'CTB-001', unit_price: 20.0, quantity: 1, discount_amount: 0, tax_amount: 2.0, total: 20.0 },
    ],
    payments: [{ id: 6, method: 'cash', amount: 104.5, currency: 'USD', tendered: 110.0, change: 5.5, created_at: '2026-03-12T14:20:00Z' }],
    customer: { id: 4, name: 'Emily Davis', phone: '+1 555-9012', total_orders: 8, total_spent: 620.0 },
    created_at: '2026-03-12T14:20:00Z',
    updated_at: '2026-03-12T14:20:00Z',
  },
  {
    id: 7,
    order_number: 'POS-20260311-0007',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 55.0,
    tax_amount: 5.5,
    discount_amount: 0,
    shipping_cost: 0,
    total: 60.5,
    items: [
      { id: 701, product_id: 12, name: 'Sports Water Bottle', sku: 'SWB-001', unit_price: 15.0, quantity: 1, discount_amount: 0, tax_amount: 1.5, total: 15.0 },
      { id: 702, product_id: 13, name: 'Yoga Mat', sku: 'YM-001', unit_price: 40.0, quantity: 1, discount_amount: 0, tax_amount: 4.0, total: 40.0 },
    ],
    payments: [{ id: 7, method: 'card', amount: 60.5, currency: 'USD', created_at: '2026-03-11T15:10:00Z' }],
    created_at: '2026-03-11T15:10:00Z',
    updated_at: '2026-03-11T15:10:00Z',
  },
  {
    id: 8,
    order_number: 'POS-20260310-0008',
    status: 'refunded',
    payment_status: 'refunded',
    subtotal: 180.0,
    tax_amount: 18.0,
    discount_amount: 15.0,
    shipping_cost: 0,
    total: 183.0,
    items: [
      { id: 801, product_id: 14, name: 'Formal Dress Shirt', variant_name: 'White / L', sku: 'FDS-WH-L', unit_price: 55.0, quantity: 2, discount_amount: 10.0, tax_amount: 5.0, total: 100.0 },
      { id: 802, product_id: 15, name: 'Silk Tie', variant_name: 'Navy', sku: 'ST-NV', unit_price: 35.0, quantity: 2, discount_amount: 5.0, tax_amount: 3.25, total: 65.0 },
      { id: 803, product_id: 16, name: 'Cufflinks Set', sku: 'CL-SET', unit_price: 15.0, quantity: 1, discount_amount: 0, tax_amount: 1.5, total: 15.0 },
    ],
    payments: [{ id: 8, method: 'card', amount: 183.0, currency: 'USD', created_at: '2026-03-10T10:30:00Z' }],
    customer: { id: 5, name: 'Robert Wilson', total_orders: 2, total_spent: 183.0 },
    created_at: '2026-03-10T10:30:00Z',
    updated_at: '2026-03-10T10:30:00Z',
  },
  {
    id: 9,
    order_number: 'POS-20260309-0009',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 42.0,
    tax_amount: 4.2,
    discount_amount: 0,
    shipping_cost: 0,
    total: 46.2,
    items: [
      { id: 901, product_id: 17, name: 'Graphic Print T-Shirt', variant_name: 'XL', sku: 'GPT-XL', unit_price: 22.0, quantity: 1, discount_amount: 0, tax_amount: 2.2, total: 22.0 },
      { id: 902, product_id: 18, name: 'Baseball Cap', variant_name: 'Black', sku: 'BC-BLK', unit_price: 20.0, quantity: 1, discount_amount: 0, tax_amount: 2.0, total: 20.0 },
    ],
    payments: [{ id: 9, method: 'cash', amount: 46.2, currency: 'USD', tendered: 50.0, change: 3.8, created_at: '2026-03-09T16:45:00Z' }],
    created_at: '2026-03-09T16:45:00Z',
    updated_at: '2026-03-09T16:45:00Z',
  },
  {
    id: 10,
    order_number: 'POS-20260309-0010',
    status: 'completed',
    payment_status: 'paid',
    subtotal: 310.0,
    tax_amount: 31.0,
    discount_amount: 20.0,
    shipping_cost: 0,
    total: 321.0,
    items: [
      { id: 1001, product_id: 19, name: 'Premium Hoodie', variant_name: 'Grey / L', sku: 'PH-GRY-L', unit_price: 85.0, quantity: 2, discount_amount: 10.0, tax_amount: 8.0, total: 160.0 },
      { id: 1002, product_id: 20, name: 'Cargo Pants', variant_name: 'Olive / 34', sku: 'CP-OLV-34', unit_price: 70.0, quantity: 2, discount_amount: 10.0, tax_amount: 6.5, total: 130.0 },
      { id: 1003, product_id: 18, name: 'Baseball Cap', variant_name: 'Navy', sku: 'BC-NV', unit_price: 20.0, quantity: 1, discount_amount: 0, tax_amount: 2.0, total: 20.0 },
    ],
    payments: [
      { id: 10, method: 'cash', amount: 200.0, currency: 'USD', tendered: 200.0, change: 0, created_at: '2026-03-09T09:00:00Z' },
      { id: 11, method: 'card', amount: 121.0, currency: 'USD', created_at: '2026-03-09T09:00:00Z' },
    ],
    customer: { id: 6, name: 'Lisa Anderson', phone: '+1 555-3456', total_orders: 15, total_spent: 1520.0 },
    created_at: '2026-03-09T09:00:00Z',
    updated_at: '2026-03-09T09:00:00Z',
  },
];

type StatusFilter = 'all' | 'completed' | 'refunded';
type DateFilter = 'today' | 'week' | 'custom';

const ORDERS_PER_PAGE = 5;

function getStatusBadge(status: Order['status'], paymentStatus: Order['payment_status'], t: ReturnType<typeof useTranslations>) {
  if (paymentStatus === 'partially_refunded') {
    return (
      <Badge variant="outline" className="border-amber-500 text-amber-600 bg-amber-500/10 text-xs">
        {t('partiallyRefunded')}
      </Badge>
    );
  }
  switch (status) {
    case 'completed':
      return (
        <Badge variant="outline" className="border-green-500 text-green-600 bg-green-500/10 text-xs">
          {t('completed')}
        </Badge>
      );
    case 'refunded':
      return (
        <Badge variant="outline" className="border-red-500 text-red-600 bg-red-500/10 text-xs">
          {t('refunded')}
        </Badge>
      );
    default:
      return (
        <Badge variant="secondary" className="text-xs">
          {status}
        </Badge>
      );
  }
}

function isToday(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  return d.toDateString() === now.toDateString();
}

function isThisWeek(dateStr: string): boolean {
  const d = new Date(dateStr);
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  return d >= startOfWeek;
}

interface OrdersListProps {
  className?: string;
}

export function OrdersList({ className }: OrdersListProps) {
  const t = useTranslations('pos');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [dateFilter, setDateFilter] = useState<DateFilter>('today');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [page, setPage] = useState(1);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  const filteredOrders = useMemo(() => {
    let orders = MOCK_ORDERS;

    // Search filter
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      orders = orders.filter(
        (o) =>
          o.order_number.toLowerCase().includes(q) ||
          o.customer?.name.toLowerCase().includes(q),
      );
    }

    // Status filter
    if (statusFilter === 'completed') {
      orders = orders.filter((o) => o.status === 'completed' && o.payment_status === 'paid');
    } else if (statusFilter === 'refunded') {
      orders = orders.filter(
        (o) => o.status === 'refunded' || o.payment_status === 'partially_refunded' || o.payment_status === 'refunded',
      );
    }

    // Date filter
    if (dateFilter === 'today') {
      orders = orders.filter((o) => isToday(o.created_at));
    } else if (dateFilter === 'week') {
      orders = orders.filter((o) => isThisWeek(o.created_at));
    } else if (dateFilter === 'custom' && (customFrom || customTo)) {
      orders = orders.filter((o) => {
        const d = new Date(o.created_at);
        if (customFrom && d < new Date(customFrom)) return false;
        if (customTo) {
          const end = new Date(customTo);
          end.setHours(23, 59, 59, 999);
          if (d > end) return false;
        }
        return true;
      });
    }

    return orders;
  }, [search, statusFilter, dateFilter, customFrom, customTo]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / ORDERS_PER_PAGE));
  const pagedOrders = useMemo(
    () => filteredOrders.slice((page - 1) * ORDERS_PER_PAGE, page * ORDERS_PER_PAGE),
    [filteredOrders, page],
  );

  const handleStatusChange = useCallback((value: string) => {
    setStatusFilter(value as StatusFilter);
    setPage(1);
  }, []);

  const handleDateChange = useCallback((value: string) => {
    setDateFilter(value as DateFilter);
    setPage(1);
  }, []);

  return (
    <div className={cn('flex flex-col gap-4', className)}>
      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder={t('searchOrderPlaceholder')}
          className="h-14 pl-11 text-lg"
          aria-label={t('searchOrderPlaceholder')}
        />
      </div>

      {/* Date filter */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <CalendarDays className="h-4 w-4" />
          <span>{t('dateRange')}</span>
        </div>
        <Tabs value={dateFilter} onValueChange={handleDateChange}>
          <TabsList className="h-11">
            <TabsTrigger value="today" className="h-9 px-4 text-sm">
              {t('today')}
            </TabsTrigger>
            <TabsTrigger value="week" className="h-9 px-4 text-sm">
              {t('thisWeek')}
            </TabsTrigger>
            <TabsTrigger value="custom" className="h-9 px-4 text-sm">
              {t('custom')}
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {dateFilter === 'custom' && (
          <div className="flex items-center gap-2">
            <Input
              type="date"
              value={customFrom}
              onChange={(e) => {
                setCustomFrom(e.target.value);
                setPage(1);
              }}
              className="h-11 w-auto min-w-[10rem]"
              aria-label={t('from') || 'From'}
            />
            <span className="text-sm text-muted-foreground">–</span>
            <Input
              type="date"
              value={customTo}
              onChange={(e) => {
                setCustomTo(e.target.value);
                setPage(1);
              }}
              className="h-11 w-auto min-w-[10rem]"
              aria-label={t('to') || 'To'}
            />
          </div>
        )}
      </div>

      {/* Status filter tabs */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
          <Filter className="h-4 w-4" />
          <span>{t('status')}</span>
        </div>
        <Tabs value={statusFilter} onValueChange={handleStatusChange}>
          <TabsList className="h-11">
            <TabsTrigger value="all" className="h-9 px-4 text-sm">
              {t('all')}
            </TabsTrigger>
            <TabsTrigger value="completed" className="h-9 px-4 text-sm">
              {t('completed')}
            </TabsTrigger>
            <TabsTrigger value="refunded" className="h-9 px-4 text-sm">
              {t('refunded')}
            </TabsTrigger>
          </TabsList>
        </Tabs>
        <span className="text-sm text-muted-foreground ml-auto">
          {filteredOrders.length} {t('orders')}
        </span>
      </div>

      <Separator />

      {/* Orders list */}
      <ScrollArea className="flex-1 min-h-0">
        {pagedOrders.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <PackageOpen className="h-14 w-14 text-muted-foreground/50 mb-4" />
            <p className="text-lg font-medium text-muted-foreground">
              {t('noOrdersFound')}
            </p>
            <p className="text-sm text-muted-foreground/70 mt-1 max-w-xs">
              {t('noOrdersFoundHint')}
            </p>
          </div>
        ) : (
          <div className="space-y-2 pr-1">
            {pagedOrders.map((order) => (
              <Card
                key={order.id}
                className="cursor-pointer transition-colors hover:bg-accent/50 active:bg-accent"
                role="button"
                tabIndex={0}
                onClick={() => setSelectedOrder(order)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedOrder(order);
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
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-base truncate">
                        {order.order_number}
                      </span>
                      {getStatusBadge(order.status, order.payment_status, t)}
                    </div>
                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                      <span className="text-sm text-muted-foreground truncate">
                        {order.customer?.name ?? t('walkInCustomer')}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        • {formatDate(order.created_at)} {formatTime(order.created_at)}
                      </span>
                    </div>
                  </div>

                  {/* Right side */}
                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-lg font-bold tabular-nums">
                      {formatUSD(order.total)}
                    </span>
                    <Badge variant="secondary" className="text-xs">
                      {order.items.length}{' '}
                      {order.items.length === 1 ? t('item') : t('items')}
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </ScrollArea>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <Button
            variant="outline"
            size="sm"
            className="h-10 gap-1"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            {t('previous')}
          </Button>
          <span className="text-sm text-muted-foreground tabular-nums">
            {t('pageOf', { current: page, total: totalPages })}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="h-10 gap-1"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            {t('next')}
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      )}

      {/* Order detail dialog */}
      <Dialog
        open={selectedOrder !== null}
        onOpenChange={(open) => {
          if (!open) setSelectedOrder(null);
        }}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-hidden p-0">
          {selectedOrder && (
            <OrderDetail
              order={selectedOrder}
              onClose={() => setSelectedOrder(null)}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
