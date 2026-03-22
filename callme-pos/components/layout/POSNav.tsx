'use client';

import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Monitor,
  ShoppingCart,
  PauseCircle,
  RotateCcw,
  Package,
  BarChart3,
  Clock,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface POSNavProps {
  onNavigate?: () => void;
}

export function POSNav({ onNavigate }: POSNavProps) {
  const t = useTranslations('pos');
  const locale = useLocale();
  const pathname = usePathname();

  const links = [
    { href: `/${locale}`, icon: Monitor, label: t('terminal') },
    { href: `/${locale}/orders`, icon: ShoppingCart, label: t('todaysOrders') },
    { href: `/${locale}/orders/held`, icon: PauseCircle, label: t('heldOrders') },
    { href: `/${locale}/returns`, icon: RotateCcw, label: t('return') },
    { href: `/${locale}/inventory`, icon: Package, label: t('inventory') },
    { href: `/${locale}/reports`, icon: BarChart3, label: t('reports') },
    { href: `/${locale}/shift/history`, icon: Clock, label: t('shiftHistory') },
  ];

  return (
    <nav className="flex flex-col gap-1 p-2" aria-label="POS navigation">
      {links.map(({ href, icon: Icon, label }) => {
        const isActive =
          pathname === href ||
          (href !== `/${locale}` && pathname.startsWith(href));

        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={isActive ? 'page' : undefined}
            className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
              isActive
                ? 'bg-accent text-accent-foreground'
                : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
            )}
          >
            <Icon className="h-5 w-5 shrink-0" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
