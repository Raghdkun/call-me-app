'use client';

import { useSyncStore } from '@/stores/syncStore';
import { RefreshCw, Cloud } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

export function SyncStatus() {
  const { pendingCount, isSyncing } = useSyncStore();

  if (pendingCount === 0 && !isSyncing) return null;

  return (
    <div className="flex items-center gap-1.5">
      {isSyncing ? (
        <RefreshCw className="h-4 w-4 animate-spin text-blue-500" />
      ) : (
        <Cloud className="h-4 w-4 text-yellow-500" />
      )}
      {pendingCount > 0 && (
        <Badge variant="warning" className="text-xs">
          {pendingCount}
        </Badge>
      )}
    </div>
  );
}
