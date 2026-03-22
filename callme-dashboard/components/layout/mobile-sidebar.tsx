'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useSidebarStore } from '@/stores/sidebarStore';
import { usePermission } from '@/hooks/usePermission';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  Warehouse,
  Ticket,
  Star,
  FileText,
  Settings,
  Shield,
  BarChart3,
  Palette,
  Bell,
  type LucideIcon,
} from 'lucide-react';

interface MobileNavItem {
  titleKey: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
}

const mobileNav: MobileNavItem[] = [
  { titleKey: 'dashboard', href: '/', icon: LayoutDashboard },
  { titleKey: 'products', href: '/products', icon: Package, permission: 'products.view' },
  { titleKey: 'orders', href: '/orders', icon: ShoppingCart, permission: 'orders.view' },
  { titleKey: 'customers', href: '/customers', icon: Users, permission: 'customers.view' },
  { titleKey: 'inventory', href: '/inventory', icon: Warehouse, permission: 'inventory.view' },
  { titleKey: 'coupons', href: '/coupons', icon: Ticket, permission: 'coupons.view' },
  { titleKey: 'reviews', href: '/reviews', icon: Star, permission: 'reviews.view' },
  { titleKey: 'cms', href: '/cms/banners', icon: FileText, permission: 'cms.view' },
  { titleKey: 'reports', href: '/reports', icon: BarChart3, permission: 'reports.view' },
  { titleKey: 'users', href: '/users', icon: Shield, permission: 'users.view' },
  { titleKey: 'settings', href: '/settings', icon: Settings, permission: 'settings.view' },
  { titleKey: 'theme', href: '/theme', icon: Palette, permission: 'theme.view' },
  { titleKey: 'notifications', href: '/notifications', icon: Bell },
];

export function MobileSidebar() {
  const pathname = usePathname();
  const t = useTranslations('sidebar');
  const { isMobileOpen, closeMobile } = useSidebarStore();
  const { hasPermission } = usePermission();

  return (
    <Sheet open={isMobileOpen} onOpenChange={(open) => !open && closeMobile()}>
      <SheetContent side="left" className="w-72 p-0">
        {/* Logo */}
        <div className="flex h-14 items-center border-b px-4">
          <Link href="/" className="flex items-center gap-2" onClick={closeMobile}>
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">{t('logoShort')}</div>
            <span className="text-lg font-bold">{t('logoFull')}</span>
          </Link>
        </div>

        {/* Navigation */}
        <ScrollArea className="flex-1 px-3 py-4">
          <nav className="space-y-1">
            {mobileNav
              .filter((item) => !item.permission || hasPermission(item.permission))
              .map((item) => {
                const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={closeMobile}
                    className={cn(
                      'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                      isActive
                        ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                        : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                    )}
                  >
                    <item.icon className="h-4 w-4 shrink-0" />
                    <span>{t(item.titleKey)}</span>
                  </Link>
                );
              })}
          </nav>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
