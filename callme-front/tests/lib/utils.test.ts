import { describe, it, expect } from 'vitest';
import { calcDiscount, productUrl, categoryUrl, brandUrl, truncate, cn, buildQueryString } from '@/lib/utils';

describe('calcDiscount', () => {
  it('calculates correct discount percentage', () => {
    expect(calcDiscount(29.99, 49.99)).toBe(40);
  });

  it('returns 0 when no compare price', () => {
    expect(calcDiscount(29.99, 0)).toBe(0);
  });

  it('returns 0 when compare_at <= price', () => {
    expect(calcDiscount(50, 50)).toBe(0);
    expect(calcDiscount(50, 30)).toBe(0);
  });

  it('rounds to nearest integer', () => {
    expect(calcDiscount(33, 100)).toBe(67);
  });
});

describe('productUrl', () => {
  it('generates correct product URL', () => {
    expect(productUrl('test-product')).toBe('/products/test-product');
  });
});

describe('categoryUrl', () => {
  it('generates correct category URL', () => {
    expect(categoryUrl('electronics')).toBe('/categories/electronics');
  });
});

describe('brandUrl', () => {
  it('generates correct brand URL', () => {
    expect(brandUrl('nike')).toBe('/brands/nike');
  });
});

describe('truncate', () => {
  it('truncates long strings', () => {
    expect(truncate('Hello World!', 5)).toBe('Hello…');
  });

  it('does not truncate short strings', () => {
    expect(truncate('Hi', 10)).toBe('Hi');
  });
});

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('text-sm', 'font-bold')).toBe('text-sm font-bold');
  });

  it('handles conditional classes', () => {
    expect(cn('base', false && 'hidden', 'visible')).toBe('base visible');
  });

  it('deduplicates conflicting Tailwind classes', () => {
    expect(cn('text-sm', 'text-lg')).toBe('text-lg');
  });
});

describe('buildQueryString', () => {
  it('builds query string from params', () => {
    const result = buildQueryString({ page: 1, search: 'test', empty: '' });
    expect(result).toContain('page=1');
    expect(result).toContain('search=test');
    expect(result).not.toContain('empty');
  });

  it('joins array values with commas', () => {
    const result = buildQueryString({ brands: ['nike', 'adidas'] });
    expect(result).toBe('brands=nike%2Cadidas');
  });

  it('skips null and undefined', () => {
    const result = buildQueryString({ a: null, b: undefined, c: 'ok' });
    expect(result).toBe('c=ok');
  });
});
