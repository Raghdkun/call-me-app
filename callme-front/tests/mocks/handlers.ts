import { http, HttpResponse } from 'msw';

const API = 'http://localhost:8000/api/v1';

// ── Mock Data ──

export const mockProduct = {
  id: 1,
  slug: 'test-product',
  name: 'Test Product',
  short_description: 'A test product',
  description: 'Detailed description of the test product',
  brand: { id: 1, slug: 'test-brand', name: 'Test Brand', logo_url: null, description: null },
  category: { id: 1, slug: 'electronics', name: 'Electronics', description: null, image_url: null, parent_id: null },
  categories: [{ id: 1, slug: 'electronics', name: 'Electronics', description: null, image_url: null, parent_id: null }],
  images: [{ id: 1, url: '/images/test.jpg', alt: 'Test product', sort_order: 0, variant_id: null }],
  variants: [],
  specifications: [{ key: 'Color', value: 'Blue' }],
  tags: ['electronics', 'sale'],
  price: 29.99,
  compare_at_price: 49.99,
  cost_price: 15.0,
  sku: 'TEST-001',
  stock_quantity: 100,
  low_stock_threshold: 10,
  weight: 0.5,
  is_active: true,
  is_featured: true,
  average_rating: 4.5,
  review_count: 12,
  meta_title: null,
  meta_description: null,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-15T00:00:00Z',
};

export const mockCartItem = {
  id: 1,
  product_id: 1,
  variant_id: null,
  product_name: 'Test Product',
  variant_name: null,
  image_url: '/images/test.jpg',
  price: 29.99,
  quantity: 2,
  stock_quantity: 100,
  slug: 'test-product',
};

export const mockCategories = [
  { id: 1, slug: 'electronics', name: 'Electronics', description: null, image_url: null, parent_id: null, product_count: 42 },
  { id: 2, slug: 'clothing', name: 'Clothing', description: null, image_url: null, parent_id: null, product_count: 38 },
  { id: 3, slug: 'home', name: 'Home & Garden', description: null, image_url: null, parent_id: null, product_count: 25 },
];

export const mockCurrencies = [
  { id: 1, code: 'USD', name: 'US Dollar', name_ar: 'دولار أمريكي', symbol: '$', symbol_ar: '$', decimal_digits: 2, is_base: true, is_active: true, format: '#,##0.00', position: 'before' },
  { id: 2, code: 'SYR', name: 'Syrian Pound', name_ar: 'ليرة سورية', symbol: 'S£', symbol_ar: 'ل.س', decimal_digits: 0, is_base: false, is_active: true, format: '#,##0', position: 'after' },
];

// ── Handlers ──

export const handlers = [
  // Products
  http.get(`${API}/products`, () => {
    return HttpResponse.json({
      data: [mockProduct],
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
    });
  }),

  http.get(`${API}/products/:slug`, () => {
    return HttpResponse.json({ data: mockProduct });
  }),

  // Categories
  http.get(`${API}/categories`, () => {
    return HttpResponse.json({ data: mockCategories });
  }),

  // Cart
  http.get(`${API}/cart`, () => {
    return HttpResponse.json({
      data: {
        items: [mockCartItem],
        subtotal: 59.98,
        discount: 0,
        shipping: 0,
        tax: 5.998,
        total: 65.978,
        coupon: null,
        item_count: 2,
      },
    });
  }),

  http.post(`${API}/cart/items`, () => {
    return HttpResponse.json({ data: mockCartItem }, { status: 201 });
  }),

  // Wishlist
  http.get(`${API}/wishlist`, () => {
    return HttpResponse.json({ data: [mockProduct] });
  }),

  // Currencies
  http.get(`${API}/currencies`, () => {
    return HttpResponse.json({ data: mockCurrencies });
  }),

  http.get(`${API}/currencies/rates`, () => {
    return HttpResponse.json({
      data: {
        base: 'USD',
        rates: { SYR: 14500, USD: 1 },
        source: 'market',
        fetched_at: new Date().toISOString(),
      },
    });
  }),

  // Auth
  http.get(`${API}/user`, () => {
    return HttpResponse.json({
      data: {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
        phone: '+963912345678',
        avatar: null,
      },
    });
  }),

  // Search
  http.get(`${API}/search`, ({ request }) => {
    const url = new URL(request.url);
    const q = url.searchParams.get('q') || '';
    if (q) {
      return HttpResponse.json({
        data: [mockProduct],
        meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
      });
    }
    return HttpResponse.json({
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
    });
  }),
];
