'use client';

import { Menu, PanelLeftClose, PanelLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from './theme-toggle';
import { UserNav } from './user-nav';
import { NotificationBell } from './notification-bell';
import { useSidebarStore } from '@/stores/sidebarStore';
import { Separator } from '@/components/ui/separator';
import { Breadcrumbs } from './breadcrumbs';

export function TopBar() {
  const { isCollapsed, toggle, openMobile } = useSidebarStore();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Mobile menu button */}
      <Button variant="ghost" size="icon" className="lg:hidden h-9 w-9" onClick={openMobile}>
        <Menu className="h-5 w-5" />
        <span className="sr-only">Toggle menu</span>
      </Button>

      {/* Desktop collapse toggle */}
      <Button variant="ghost" size="icon" className="hidden lg:flex h-9 w-9" onClick={toggle}>
        {isCollapsed ? <PanelLeft className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
        <span className="sr-only">Toggle sidebar</span>
      </Button>

      <Separator orientation="vertical" className="h-6 hidden lg:block" />

      {/* Breadcrumbs */}
      <div className="flex-1 hidden sm:block">
        <Breadcrumbs />
      </div>

      {/* Right side */}
      <div className="ml-auto flex items-center gap-2">
        <NotificationBell />
        <ThemeToggle />
        <UserNav />
      </div>
    </header>
  );
}
