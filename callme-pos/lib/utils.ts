import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatUSD(amount: number): string {
  return `$${amount.toFixed(2)}`;
}

export function formatSYR(amount: number): string {
  return `${amount.toLocaleString()} ل.س`;
}

export function generateOrderNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const seq = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `POS-${date}-${seq}`;
}

export function generateOfflineOrderNumber(): string {
  const now = new Date();
  const date = now.toISOString().slice(0, 10).replace(/-/g, '');
  const seq = String(Math.floor(Math.random() * 9999)).padStart(4, '0');
  return `OFF-${date}-${seq}`;
}

export function generateCartItemId(): string {
  return `item_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function calculateTax(subtotal: number, taxRate: number = 0.10): number {
  return Math.round(subtotal * taxRate * 100) / 100;
}

export function debounce<T extends (...args: any[]) => any>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  return ((...args: Parameters<T>) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

export function formatDate(date: string | Date, locale: string = 'en'): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(date: string | Date): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return d.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatDuration(startDate: string, endDate?: string): string {
  const start = new Date(startDate);
  const end = endDate ? new Date(endDate) : new Date();
  const diffMs = end.getTime() - start.getTime();
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return `${hours}h ${minutes}m`;
}

export function getProductImage(product: { images?: { url: string; is_primary: boolean }[]; image_url?: string }): string {
  if (product.images?.length) {
    const primary = product.images.find(img => img.is_primary);
    return (primary ?? product.images[0]).url;
  }
  return product.image_url ?? '/placeholder-product.png';
}

export function getStockStatus(quantity: number, threshold: number = 10): 'in_stock' | 'low_stock' | 'out_of_stock' {
  if (quantity <= 0) return 'out_of_stock';
  if (quantity <= threshold) return 'low_stock';
  return 'in_stock';
}

export function getStockColor(quantity: number, threshold: number = 10): string {
  const status = getStockStatus(quantity, threshold);
  switch (status) {
    case 'in_stock': return 'text-green-600 bg-green-100';
    case 'low_stock': return 'text-yellow-600 bg-yellow-100';
    case 'out_of_stock': return 'text-red-600 bg-red-100';
  }
}
