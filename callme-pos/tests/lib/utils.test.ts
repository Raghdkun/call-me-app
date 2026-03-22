import { describe, it, expect } from 'vitest';
import {
  cn,
  formatUSD,
  formatSYR,
  generateOrderNumber,
  generateOfflineOrderNumber,
  generateCartItemId,
  calculateTax,
  getStockStatus,
  getStockColor,
  getProductImage,
  formatDuration,
} from '@/lib/utils';

describe('POS Utils', () => {
  describe('cn', () => {
    it('merges class names', () => {
      expect(cn('px-2', 'py-1')).toBe('px-2 py-1');
    });

    it('handles conditional classes', () => {
      expect(cn('base', false && 'hidden')).toBe('base');
    });

    it('resolves tailwind conflicts', () => {
      expect(cn('p-2', 'p-4')).toBe('p-4');
    });
  });

  describe('formatUSD', () => {
    it('formats integer amount', () => {
      expect(formatUSD(10)).toBe('$10.00');
    });

    it('formats decimal amount', () => {
      expect(formatUSD(29.99)).toBe('$29.99');
    });

    it('formats zero', () => {
      expect(formatUSD(0)).toBe('$0.00');
    });

    it('formats large amount', () => {
      expect(formatUSD(1234.5)).toBe('$1234.50');
    });
  });

  describe('formatSYR', () => {
    it('formats amount with SYR symbol', () => {
      const result = formatSYR(14500);
      expect(result).toContain('14,500');
      expect(result).toContain('ل.س');
    });

    it('formats zero', () => {
      const result = formatSYR(0);
      expect(result).toContain('0');
      expect(result).toContain('ل.س');
    });
  });

  describe('generateOrderNumber', () => {
    it('starts with POS- prefix', () => {
      const num = generateOrderNumber();
      expect(num).toMatch(/^POS-/);
    });

    it('has date component', () => {
      const num = generateOrderNumber();
      const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
      expect(num).toContain(today);
    });

    it('generates unique numbers', () => {
      const nums = new Set(Array.from({ length: 20 }, () => generateOrderNumber()));
      // At least some should be unique (random component)
      expect(nums.size).toBeGreaterThan(1);
    });
  });

  describe('generateOfflineOrderNumber', () => {
    it('starts with OFF- prefix', () => {
      const num = generateOfflineOrderNumber();
      expect(num).toMatch(/^OFF-/);
    });
  });

  describe('generateCartItemId', () => {
    it('starts with item_ prefix', () => {
      const id = generateCartItemId();
      expect(id).toMatch(/^item_/);
    });

    it('generates unique IDs', () => {
      const ids = new Set(Array.from({ length: 10 }, () => generateCartItemId()));
      expect(ids.size).toBe(10);
    });
  });

  describe('calculateTax', () => {
    it('calculates default 10% tax', () => {
      expect(calculateTax(100)).toBe(10);
    });

    it('calculates custom tax rate', () => {
      expect(calculateTax(100, 0.05)).toBe(5);
    });

    it('rounds to 2 decimal places', () => {
      expect(calculateTax(33.33)).toBe(3.33);
    });

    it('handles zero subtotal', () => {
      expect(calculateTax(0)).toBe(0);
    });
  });

  describe('getStockStatus', () => {
    it('returns out_of_stock for 0', () => {
      expect(getStockStatus(0)).toBe('out_of_stock');
    });

    it('returns out_of_stock for negative', () => {
      expect(getStockStatus(-1)).toBe('out_of_stock');
    });

    it('returns low_stock at threshold', () => {
      expect(getStockStatus(10)).toBe('low_stock');
    });

    it('returns low_stock below threshold', () => {
      expect(getStockStatus(5)).toBe('low_stock');
    });

    it('returns in_stock above threshold', () => {
      expect(getStockStatus(50)).toBe('in_stock');
    });

    it('uses custom threshold', () => {
      expect(getStockStatus(15, 20)).toBe('low_stock');
      expect(getStockStatus(25, 20)).toBe('in_stock');
    });
  });

  describe('getStockColor', () => {
    it('returns green for in_stock', () => {
      expect(getStockColor(50)).toContain('green');
    });

    it('returns yellow for low_stock', () => {
      expect(getStockColor(5)).toContain('yellow');
    });

    it('returns red for out_of_stock', () => {
      expect(getStockColor(0)).toContain('red');
    });
  });

  describe('getProductImage', () => {
    it('returns primary image if available', () => {
      const product = {
        images: [
          { url: '/img/secondary.jpg', is_primary: false },
          { url: '/img/primary.jpg', is_primary: true },
        ],
      };
      expect(getProductImage(product)).toBe('/img/primary.jpg');
    });

    it('returns first image if no primary', () => {
      const product = {
        images: [
          { url: '/img/first.jpg', is_primary: false },
          { url: '/img/second.jpg', is_primary: false },
        ],
      };
      expect(getProductImage(product)).toBe('/img/first.jpg');
    });

    it('returns image_url fallback', () => {
      const product = { images: [], image_url: '/fallback.jpg' };
      expect(getProductImage(product)).toBe('/fallback.jpg');
    });

    it('returns placeholder when no images', () => {
      const product = { images: [] };
      expect(getProductImage(product)).toBe('/placeholder-product.png');
    });
  });

  describe('formatDuration', () => {
    it('formats duration between two dates', () => {
      const start = '2024-01-01T08:00:00Z';
      const end = '2024-01-01T14:30:00Z';
      expect(formatDuration(start, end)).toBe('6h 30m');
    });

    it('formats zero duration', () => {
      const date = '2024-01-01T08:00:00Z';
      expect(formatDuration(date, date)).toBe('0h 0m');
    });
  });
});
