'use client';
import { useEffect } from 'react';
import { useSyncStore } from '@/stores/syncStore';

export function useOnlineStatus() {
  const { isOnline, setOnline } = useSyncStore();

  useEffect(() => {
    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);

    setOnline(navigator.onLine);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [setOnline]);

  return isOnline;
}

export function useSyncStatus() {
  const { pendingCount, isSyncing, lastSyncAt } = useSyncStore();
  return { pendingCount, isSyncing, lastSyncAt };
}
