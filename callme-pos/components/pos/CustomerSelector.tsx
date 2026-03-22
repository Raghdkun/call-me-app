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
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Search, UserCheck, User } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Customer } from '@/types';

// ── Mock customer data (replace with API) ──
const MOCK_CUSTOMERS: Customer[] = [
  { id: 1, name: 'Ahmed Hassan', email: 'ahmed@example.com', phone: '+963 912 345 678', total_orders: 15, total_spent: 450.0, loyalty_points: 120 },
  { id: 2, name: 'Sara Mohammad', email: 'sara@example.com', phone: '+963 933 456 789', total_orders: 8, total_spent: 230.0, loyalty_points: 60 },
  { id: 3, name: 'Omar Ali', email: 'omar@example.com', phone: '+963 944 567 890', total_orders: 3, total_spent: 85.0, loyalty_points: 20 },
  { id: 4, name: 'Fatima Khalil', phone: '+963 955 678 901', total_orders: 22, total_spent: 780.0, loyalty_points: 200 },
];

interface CustomerSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (customer: Customer) => void;
  className?: string;
}

export function CustomerSelector({ open, onOpenChange, onSelect, className }: CustomerSelectorProps) {
  const t = useTranslations('pos');
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return MOCK_CUSTOMERS;
    const q = search.toLowerCase().trim();
    return MOCK_CUSTOMERS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.email?.toLowerCase().includes(q) ||
        c.phone?.includes(q),
    );
  }, [search]);

  const handleOpenChange = (val: boolean) => {
    if (!val) setSearch('');
    onOpenChange(val);
  };

  const getInitials = (name: string) =>
    name
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className={cn('max-w-md', className)}>
        <DialogHeader>
          <DialogTitle>{t('selectCustomer')}</DialogTitle>
          <DialogDescription>{t('addCustomer')}</DialogDescription>
        </DialogHeader>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('searchCustomers')}
            className="pl-10"
          />
        </div>

        <ScrollArea className="max-h-75">
          <div className="space-y-1">
            {/* Walk-in customer option */}
            <button
              type="button"
              onClick={() => {
                onSelect({
                  id: 0,
                  name: t('walkInCustomer'),
                  total_orders: 0,
                  total_spent: 0,
                });
                handleOpenChange(false);
              }}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-accent transition-colors"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                <User className="h-4 w-4 text-muted-foreground" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{t('walkInCustomer')}</p>
              </div>
            </button>

            {/* Customer results */}
            {filtered.map((customer) => (
              <button
                key={customer.id}
                type="button"
                onClick={() => onSelect(customer)}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-accent transition-colors"
              >
                <Avatar className="h-9 w-9">
                  <AvatarFallback className="text-xs">
                    {getInitials(customer.name)}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{customer.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {customer.phone && <span>{customer.phone}</span>}
                    {customer.email && <span className="truncate">{customer.email}</span>}
                  </div>
                </div>
                <UserCheck className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100" />
              </button>
            ))}

            {filtered.length === 0 && search.trim() && (
              <p className="py-4 text-center text-sm text-muted-foreground">
                {t('noCustomerFound')}
              </p>
            )}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
