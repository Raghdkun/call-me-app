import { create } from 'zustand';

interface SyncState {
  pendingCount: number;
  isSyncing: boolean;
  lastSyncAt: string | null;
  isOnline: boolean;
}

interface SyncActions {
  setPendingCount: (n: number) => void;
  setSyncing: (v: boolean) => void;
  setLastSync: (date: string) => void;
  setOnline: (v: boolean) => void;
}

export const useSyncStore = create<SyncState & SyncActions>()((set) => ({
  pendingCount: 0,
  isSyncing: false,
  lastSyncAt: null,
  isOnline: true,

  setPendingCount: (n) => set({ pendingCount: n }),
  setSyncing: (v) => set({ isSyncing: v }),
  setLastSync: (date) => set({ lastSyncAt: date }),
  setOnline: (v) => set({ isOnline: v }),
}));
