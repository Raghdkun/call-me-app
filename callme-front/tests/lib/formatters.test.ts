import { describe, it, expect, vi } from 'vitest';
import {
  formatPrice,
  formatDate,
  formatRelativeTime,
  orderStatusColor,
  debounce,
} from '@/lib/utils';
import type { Currency } from '@/types/theme';

const usdCurrency: Currency = {
  code: 'USD',
  name: 'US Dollar',
  symbol: '$',
  position: 'before',
  decimal_digits: 2,
  space_between: false,
};

const syrCurrency: Currency = {
  code: 'SYR',
  name: 'Syrian Pound',
  symbol: 'ل.س',
  position: 'after',
  decimal_digits: 0,
  space_between: true,
};

describe('formatPrice', () => {
  it('formats USD price with symbol before', () => {
    const result = formatPrice(29.99, usdCurrency, 'en');
    expect(result).toBe('$29.99');
  });

  it('formats SYR price with symbol after and space', () => {
    const result = formatPrice(14500, syrCurrency, 'en');
    expect(result).toContain('14,500');
    expect(result).toContain('ل.س');
  });

  it('formats with Arabic locale', () => {
    const result = formatPrice(1000, usdCurrency, 'ar');
    expect(result).toContain('$');
  });

  it('respects decimal digits', () => {
    const result = formatPrice(100, syrCurrency, 'en');
    // SYR has 0 decimal digits, so no decimal separator in the number part
    // The symbol ل.س contains a dot, so check the number part only
    const numberPart = result.replace('ل.س', '').trim();
    expect(numberPart).not.toContain('.');
  });

  it('formats zero amount', () => {
    const result = formatPrice(0, usdCurrency, 'en');
    expect(result).toBe('$0.00');
  });
});

describe('formatDate', () => {
  it('formats date in English', () => {
    const result = formatDate('2024-06-15T12:00:00Z', 'en');
    expect(result).toBeTruthy();
    expect(typeof result).toBe('string');
  });

  it('formats date in Arabic', () => {
    const result = formatDate('2024-06-15T12:00:00Z', 'ar');
    // Arabic date should contain Arabic numerals or month names
    expect(result).toBeTruthy();
  });

  it('accepts Date object', () => {
    const date = new Date(2024, 5, 15); // June 15, 2024 in local timezone
    const result = formatDate(date, 'en');
    expect(result).toBeTruthy();
    expect(result).toContain('2024');
  });
});

describe('orderStatusColor', () => {
  const statuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];

  statuses.forEach((status) => {
    it(`returns color class for ${status}`, () => {
      const result = orderStatusColor(status);
      expect(result).toContain('bg-');
      expect(result).toContain('text-');
    });
  });

  it('returns gray for unknown status', () => {
    const result = orderStatusColor('nonexistent');
    expect(result).toContain('gray');
  });
});

describe('debounce', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('delays function execution', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 300);

    debounced();
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(300);
    expect(fn).toHaveBeenCalledOnce();
  });

  it('resets delay on subsequent calls', () => {
    const fn = vi.fn();
    const debounced = debounce(fn, 300);

    debounced();
    vi.advanceTimersByTime(200);
    debounced(); // Reset timer
    vi.advanceTimersByTime(200);
    expect(fn).not.toHaveBeenCalled();

    vi.advanceTimersByTime(100);
    expect(fn).toHaveBeenCalledOnce();
  });
});
