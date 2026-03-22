'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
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
  Image,
  Layers,
  Settings,
  Shield,
  BarChart3,
  Palette,
  Bell,
  ChevronDown,
  Globe,
  Tag,
  CreditCard,
  Truck,
  Receipt,
  ToggleLeft,
  Languages,
  Coins,
  Mail,
  type LucideIcon,
} from 'lucide-react';
import React from 'react';

interface NavItem {
  titleKey: string;
  href?: string;
  icon: LucideIcon;
  permission?: string;
  children?: { titleKey: string; href: string; permission?: string }[];
}

const navigation: NavItem[] = [
  { titleKey: 'dashboard', href: '/', icon: LayoutDashboard },
  {
    titleKey: 'products',
    icon: Package,
    permission: 'products.view',
    children: [
      { titleKey: 'allProducts', href: '/products', permission: 'products.view' },
      { titleKey: 'categories', href: '/categories', permission: 'categories.view' },
      { titleKey: 'brands', href: '/brands', permission: 'brands.view' },
      { titleKey: 'collections', href: '/collections', permission: 'collections.view' },
    ],
  },
  { titleKey: 'orders', href: '/orders', icon: ShoppingCart, permission: 'orders.view' },
  { titleKey: 'customers', href: '/customers', icon: Users, permission: 'customers.view' },
  {
    titleKey: 'inventory',
    icon: Warehouse,
    permission: 'inventory.view',
    children: [
      { titleKey: 'stockLevels', href: '/inventory', permission: 'inventory.view' },
      { titleKey: 'movements', href: '/inventory/movements', permission: 'inventory.view' },
    ],
  },
  { titleKey: 'coupons', href: '/coupons', icon: Ticket, permission: 'coupons.view' },
  { titleKey: 'reviews', href: '/reviews', icon: Star, permission: 'reviews.view' },
  {
    titleKey: 'cms',
    icon: FileText,
    permission: 'cms.view',
    children: [
      { titleKey: 'banners', href: '/cms/banners', permission: 'cms.view' },
      { titleKey: 'sliders', href: '/cms/sliders', permission: 'cms.view' },
      { titleKey: 'pages', href: '/cms/pages', permission: 'cms.view' },
      { titleKey: 'landingPage', href: '/cms/landing', permission: 'cms.view' },
      { titleKey: 'media', href: '/cms/media', permission: 'cms.view' },
    ],
  },
  {
    titleKey: 'reports',
    icon: BarChart3,
    permission: 'reports.view',
    children: [
      { titleKey: 'overview', href: '/reports', permission: 'reports.view' },
      { titleKey: 'sales', href: '/reports/sales', permission: 'reports.view' },
      { titleKey: 'products', href: '/reports/products', permission: 'reports.view' },
      { titleKey: 'customers', href: '/reports/customers', permission: 'reports.view' },
    ],
  },
  {
    titleKey: 'usersAndRoles',
    icon: Shield,
    permission: 'users.view',
    children: [
      { titleKey: 'users', href: '/users', permission: 'users.view' },
      { titleKey: 'roles', href: '/roles', permission: 'roles.view' },
    ],
  },
  {
    titleKey: 'settings',
    icon: Settings,
    permission: 'settings.view',
    children: [
      { titleKey: 'general', href: '/settings', permission: 'settings.view' },
      { titleKey: 'payment', href: '/settings/payment', permission: 'settings.view' },
      { titleKey: 'shipping', href: '/settings/shipping', permission: 'settings.view' },
      { titleKey: 'tax', href: '/settings/tax', permission: 'settings.view' },
      { titleKey: 'features', href: '/settings/features', permission: 'settings.view' },
      { titleKey: 'currencies', href: '/settings/currencies', permission: 'settings.view' },
      { titleKey: 'localization', href: '/settings/localization', permission: 'settings.view' },
      { titleKey: 'notifications', href: '/settings/notifications', permission: 'settings.view' },
      { titleKey: 'email', href: '/settings/email', permission: 'settings.view' },
    ],
  },
  {
    titleKey: 'theme',
    icon: Palette,
    permission: 'theme.view',
    children: [
      { titleKey: 'themeEditor', href: '/theme', permission: 'theme.view' },
      { titleKey: 'appMetadata', href: '/theme/metadata', permission: 'theme.view' },
    ],
  },
  { titleKey: 'notifications', href: '/notifications', icon: Bell },
];

function NavItemComponent({ item, isCollapsed }: { item: NavItem; isCollapsed: boolean }) {
  const pathname = usePathname();
  const t = useTranslations('sidebar');
  const { hasPermission } = usePermission();
  const [isOpen, setIsOpen] = React.useState(false);

  const isActive = item.href
    ? pathname === item.href
    : item.children?.some((c) => pathname === c.href || pathname.startsWith(c.href + '/'));

  // Auto-open if child is active
  React.useEffect(() => {
    if (isActive && item.children) setIsOpen(true);
  }, [isActive, item.children]);

  // Check permission (after all hooks)
  if (item.permission && !hasPermission(item.permission)) return null;

  if (item.children) {
    const visibleChildren = item.children.filter((c) => !c.permission || hasPermission(c.permission));
    if (visibleChildren.length === 0) return null;

    if (isCollapsed) {
      return (
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href={visibleChildren[0].href}
              className={cn(
                'flex h-9 w-9 items-center justify-center rounded-md transition-colors mx-auto',
                isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
            >
              <item.icon className="h-4 w-4" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">{t(item.titleKey)}</TooltipContent>
        </Tooltip>
      );
    }

    return (
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <CollapsibleTrigger asChild>
          <button
            className={cn(
              'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
              isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            )}
          >
            <item.icon className="h-4 w-4 shrink-0" />
            <span className="flex-1 text-left">{t(item.titleKey)}</span>
            <ChevronDown className={cn('h-4 w-4 transition-transform', isOpen && 'rotate-180')} />
          </button>
        </CollapsibleTrigger>
        <CollapsibleContent className="pl-7 mt-1 space-y-1">
          {visibleChildren.map((child) => {
            const childActive = pathname === child.href || pathname.startsWith(child.href + '/');
            return (
              <Link
                key={child.href}
                href={child.href}
                className={cn(
                  'flex items-center rounded-md px-3 py-1.5 text-sm transition-colors',
                  childActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                )}
              >
                {t(child.titleKey)}
              </Link>
            );
          })}
        </CollapsibleContent>
      </Collapsible>
    );
  }

  if (isCollapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href={item.href!}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-md transition-colors mx-auto',
              isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
            )}
          >
            <item.icon className="h-4 w-4" />
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">{t(item.titleKey)}</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Link
      href={item.href!}
      className={cn(
        'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
        isActive ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
      )}
    >
      <item.icon className="h-4 w-4 shrink-0" />
      <span>{t(item.titleKey)}</span>
    </Link>
  );
}

export function Sidebar() {
  const { isCollapsed } = useSidebarStore();
  const t = useTranslations('sidebar');

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col border-r bg-sidebar transition-all duration-300 h-screen sticky top-0',
        isCollapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Logo */}
      <div className={cn('flex h-14 items-center border-b px-4', isCollapsed && 'justify-center px-2')}>
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground font-bold text-sm">{t('logoShort')}</div>
          {!isCollapsed && <span className="text-lg font-bold text-sidebar-foreground">{t('logoFull')}</span>}
        </Link>
      </div>

      {/* Navigation */}
      <ScrollArea className="flex-1 px-3 py-4">
        <nav className="space-y-1">
          {navigation.map((item) => (
            <NavItemComponent key={item.titleKey} item={item} isCollapsed={isCollapsed} />
          ))}
        </nav>
      </ScrollArea>
    </aside>
  );
}
