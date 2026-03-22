import { db } from './index';
import { orderApi } from '@/lib/api';
import { useSyncStore } from '@/stores/syncStore';

const MAX_RETRIES = 5;

export async function syncPendingOrders(): Promise<void> {
  const { setSyncing, setPendingCount, setLastSync } = useSyncStore.getState();
  
  const pending = await db.pendingOrders.where('status').equals('pending').toArray();
  if (pending.length === 0) return;

  setSyncing(true);
  let synced = 0;

  for (const order of pending) {
    try {
      await db.pendingOrders.update(order.id!, { status: 'syncing' });
      await orderApi.createOrder(order.payload as unknown as Parameters<typeof orderApi.createOrder>[0]);
      await db.pendingOrders.update(order.id!, { status: 'synced' });
      synced++;
    } catch (error) {
      const retries = (order.retries || 0) + 1;
      const status = retries >= MAX_RETRIES ? 'failed' : 'pending';
      await db.pendingOrders.update(order.id!, {
        status,
        retries,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }

  const remaining = await db.pendingOrders.where('status').equals('pending').count();
  setPendingCount(remaining);
  setSyncing(false);
  if (synced > 0) setLastSync(new Date().toISOString());
}

export async function cacheProducts(products: any[]): Promise<void> {
  await db.products.clear();
  await db.products.bulkPut(products);
}

export async function cacheCategories(categories: any[]): Promise<void> {
  await db.categories.clear();
  await db.categories.bulkPut(categories);
}

export async function getPendingCount(): Promise<number> {
  return db.pendingOrders.where('status').anyOf(['pending', 'failed']).count();
}
