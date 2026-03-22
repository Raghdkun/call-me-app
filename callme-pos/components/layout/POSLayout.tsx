'use client';

import { ReactNode } from 'react';
import { POSHeader } from './POSHeader';
import { useOnlineStatus } from '@/hooks/useOfflineSync';

export function POSLayout({ children }: { children: ReactNode }) {
  useOnlineStatus(); // Initialize online status tracking

  return (
    <div className="flex h-screen flex-col overflow-hidden">
      <POSHeader />
      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
