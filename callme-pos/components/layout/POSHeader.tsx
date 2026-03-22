'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslations, useLocale } from 'next-intl';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { useShiftStore } from '@/stores/shiftStore';
import { ConnectionStatus } from './ConnectionStatus';
import { SyncStatus } from './SyncStatus';
import { POSNav } from './POSNav';
import { ExchangeRateIndicator } from '@/components/pos/ExchangeRateIndicator';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Menu, LogOut, X } from 'lucide-react';
import { ThemeToggle } from '@/components/ui/theme-toggle';
import { cn } from '@/lib/utils';

export function POSHeader() {
  const t = useTranslations('pos');
  const locale = useLocale();
  const { user, logout } = useAuth();
  const { isShiftOpen } = useShiftStore();
  const [clock, setClock] = useState('');
  const [navOpen, setNavOpen] = useState(false);
  const navPanelRef = useRef<HTMLDivElement>(null);

  const shiftOpen = isShiftOpen();

  const closeNav = useCallback(() => setNavOpen(false), []);

  useEffect(() => {
    const updateClock = () => {
      setClock(
        new Date().toLocaleTimeString(locale, {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const interval = setInterval(updateClock, 1000);
    return () => clearInterval(interval);
  }, [locale]);

  // Escape key closes mobile nav
  useEffect(() => {
    if (!navOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeNav();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [navOpen, closeNav]);

  // Focus the nav panel when opened
  useEffect(() => {
    if (navOpen && navPanelRef.current) {
      navPanelRef.current.focus();
    }
  }, [navOpen]);

  const initials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : '??';

  return (
    <>
      <header className="flex h-14 shrink-0 items-center justify-between border-b bg-card px-4 shadow-sm">
        {/* Left: Menu + Nav links */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11"
            onClick={() => setNavOpen((prev) => !prev)}
            aria-label={t('toggleMenu')}
            aria-expanded={navOpen}
          >
            {navOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
          <nav className="hidden items-center gap-1 md:flex">
            <Link
              href={`/${locale}/orders`}
              className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {t('todaysOrders')}
            </Link>
            <Link
              href={`/${locale}/returns`}
              className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {t('return')}
            </Link>
            <Link
              href={`/${locale}/inventory`}
              className="rounded-md px-3 py-2.5 text-sm font-medium transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              {t('inventory')}
            </Link>
          </nav>
        </div>

        {/* Center: Clock + Shift indicator + Exchange Rate */}
        <div className="flex items-center gap-4">
          <span className="font-mono text-sm tabular-nums" suppressHydrationWarning>{clock}</span>
          <div className="flex items-center gap-1.5 text-sm font-medium" suppressHydrationWarning>
            <span
              className={cn(
                'h-2.5 w-2.5 rounded-full',
                shiftOpen ? 'bg-green-500' : 'bg-red-500'
              )}
              aria-hidden="true"
              suppressHydrationWarning
            />
            <span className="sr-only sm:not-sr-only" suppressHydrationWarning>
              {shiftOpen ? t('shiftOpen') : t('shiftClosed')}
            </span>
          </div>
          <div className="hidden md:block">
            <ExchangeRateIndicator />
          </div>
        </div>

        {/* Right: Connection, Sync, User, Logout */}
        <div className="flex items-center gap-2 sm:gap-3">
          <ConnectionStatus />
          <SyncStatus />
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8">
              <AvatarFallback className="text-xs">{initials}</AvatarFallback>
            </Avatar>
            <span className="hidden text-sm font-medium lg:inline">
              {user?.name}
            </span>
          </div>
          <ThemeToggle className="h-9 w-9" />
          <Button
            variant="ghost"
            size="icon"
            className="h-11 w-11"
            onClick={() => logout()}
            aria-label={t('logoutButton')}
          >
            <LogOut className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Mobile nav overlay */}
      {navOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/20 transition-opacity"
          onClick={closeNav}
          aria-hidden="true"
        >
          <div
            ref={navPanelRef}
            role="dialog"
            aria-modal="true"
            aria-label={t('toggleMenu')}
            tabIndex={-1}
            className="absolute left-0 top-14 bottom-0 w-64 border-r bg-background shadow-lg animate-in slide-in-from-left duration-200 rtl:left-auto rtl:right-0 rtl:border-l rtl:border-r-0 rtl:slide-in-from-right outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <POSNav onNavigate={closeNav} />
          </div>
        </div>
      )}
    </>
  );
}
