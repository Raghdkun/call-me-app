import Dexie, { type Table } from 'dexie';
import type { CachedProduct, CachedCategory, CachedCustomer, PendingOrder, SyncQueueItem } from '@/types';

class POSDatabase extends Dexie {
  products!: Table<CachedProduct>;
  categories!: Table<CachedCategory>;
  pendingOrders!: Table<PendingOrder>;
  customers!: Table<CachedCustomer>;
  syncQueue!: Table<SyncQueueItem>;
  settings!: Table<{ key: string; value: string }>;

  constructor() {
    super('callme-pos');
    this.version(1).stores({
      products: 'id, sku, barcode, name, category_id',
      categories: 'id, sort_order',
      pendingOrders: '++id, status, created_at',
      customers: 'id, phone, email',
      syncQueue: '++id, type, status, created_at',
      settings: 'key',
    });
  }
}

export const db = new POSDatabase();
