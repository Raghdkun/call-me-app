'use client';

import { useTranslations } from 'next-intl';
import { useSyncStore } from '@/stores/syncStore';
import { Wifi, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export function ConnectionStatus() {
  const t = useTranslations('pos');
  const { isOnline } = useSyncStore();

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-sm font-medium',
        isOnline ? 'text-green-600' : 'text-red-600'
      )}
    >
      {isOnline ? (
        <Wifi className="h-4 w-4" />
      ) : (
        <WifiOff className="h-4 w-4" />
      )}
      <span className="hidden sm:inline">
        {isOnline ? t('onlineMode') : t('offlineMode')}
      </span>
    </div>
  );
}
