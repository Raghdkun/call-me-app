import { describe, it, expect } from 'vitest';
import {
  formatCurrency,
  formatNumber,
  formatPercent,
  truncate,
  slugify,
  orderStatusColor,
  paymentStatusColor,
  stockStatusColor,
  cn,
} from '@/lib/utils';

describe('Dashboard Utils', () => {
  describe('cn', () => {
    it('merges class names', () => {
      expect(cn('px-2', 'py-1')).toBe('px-2 py-1');
    });

    it('handles conditional classes', () => {
      expect(cn('base', false && 'hidden', 'end')).toBe('base end');
    });

    it('merges tailwind conflicts', () => {
      expect(cn('px-2', 'px-4')).toBe('px-4');
    });
  });

  describe('formatCurrency', () => {
    it('formats USD amount', () => {
      const result = formatCurrency(1234.56);
      expect(result).toContain('1,234.56');
      expect(result).toContain('$');
    });

    it('formats with different currency', () => {
      const result = formatCurrency(500, 'EUR');
      expect(result).toContain('500');
      expect(result).toContain('€');
    });

    it('formats zero', () => {
      const result = formatCurrency(0);
      expect(result).toContain('0');
    });
  });

  describe('formatNumber', () => {
    it('formats number with comma separators', () => {
      expect(formatNumber(1234567)).toBe('1,234,567');
    });

    it('formats small numbers', () => {
      expect(formatNumber(42)).toBe('42');
    });
  });

  describe('formatPercent', () => {
    it('formats positive percent with + prefix', () => {
      expect(formatPercent(12.5)).toBe('+12.5%');
    });

    it('formats negative percent', () => {
      expect(formatPercent(-5.3)).toBe('-5.3%');
    });

    it('formats zero percent', () => {
      expect(formatPercent(0)).toBe('+0.0%');
    });
  });

  describe('truncate', () => {
    it('returns string if within length', () => {
      expect(truncate('hello', 10)).toBe('hello');
    });

    it('truncates long strings with ellipsis', () => {
      expect(truncate('hello world', 5)).toBe('hello...');
    });
  });

  describe('slugify', () => {
    it('converts to lowercase kebab-case', () => {
      expect(slugify('Hello World')).toBe('hello-world');
    });

    it('removes special characters', () => {
      expect(slugify('Product #1 (New!)')).toBe('product-1-new');
    });

    it('handles multiple spaces', () => {
      expect(slugify('hello   world')).toBe('hello-world');
    });

    it('trims leading/trailing dashes', () => {
      expect(slugify('  hello  ')).toBe('hello');
    });
  });

  describe('orderStatusColor', () => {
    it('returns color for pending', () => {
      const result = orderStatusColor('pending');
      expect(result).toContain('yellow');
    });

    it('returns color for delivered', () => {
      const result = orderStatusColor('delivered');
      expect(result).toContain('green');
    });

    it('returns color for cancelled', () => {
      const result = orderStatusColor('cancelled');
      expect(result).toContain('red');
    });

    it('returns default for unknown status', () => {
      const result = orderStatusColor('unknown');
      expect(result).toContain('gray');
    });
  });

  describe('paymentStatusColor', () => {
    it('returns green for paid', () => {
      const result = paymentStatusColor('paid');
      expect(result).toContain('green');
    });

    it('returns yellow for pending', () => {
      const result = paymentStatusColor('pending');
      expect(result).toContain('yellow');
    });

    it('returns red for failed', () => {
      const result = paymentStatusColor('failed');
      expect(result).toContain('red');
    });

    it('returns default for unknown', () => {
      const result = paymentStatusColor('unknown');
      expect(result).toContain('gray');
    });
  });

  describe('stockStatusColor', () => {
    it('returns red for zero stock', () => {
      const result = stockStatusColor(0);
      expect(result).toContain('red');
    });

    it('returns yellow for low stock', () => {
      const result = stockStatusColor(5);
      expect(result).toContain('yellow');
    });

    it('returns green for adequate stock', () => {
      const result = stockStatusColor(50);
      expect(result).toContain('green');
    });

    it('respects custom threshold', () => {
      const result = stockStatusColor(15, 20);
      expect(result).toContain('yellow');
    });
  });
});
