import { http, HttpResponse } from 'msw';

const API = 'http://localhost:8000/api';

// ── Mock Data ──

export const mockPOSProduct = {
  id: 1,
  slug: 'test-product',
  name: 'Test Product',
  short_description: 'A test product for POS',
  description: 'Detailed test description',
  sku: 'POS-001',
  barcode: '1234567890123',
  price: 29.99,
  compare_at_price: null,
  cost_price: 15.0,
  stock_quantity: 50,
  low_stock_threshold: 5,
  weight: null,
  is_active: true,
  is_featured: false,
  is_taxable: true,
  average_rating: 0,
  review_count: 0,
  images: [{ id: 1, url: '/images/pos-test.jpg', alt: 'Test', sort_order: 0, variant_id: null }],
  variants: [],
  brand: { id: 1, slug: 'test-brand', name: 'Test Brand', logo_url: null },
  category: { id: 1, slug: 'electronics', name: 'Electronics', description: null, image_url: null, parent_id: null },
  categories: [],
  tags: [],
  specifications: [],
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-15T00:00:00Z',
};

export const mockShift = {
  id: 1,
  user_id: 1,
  register_id: 1,
  opening_amount: 100.0,
  closing_amount: null,
  expected_amount: null,
  status: 'open',
  opened_at: '2025-01-15T08:00:00Z',
  closed_at: null,
  notes: null,
};

export const mockCurrencies = [
  { id: 1, code: 'USD', name: 'US Dollar', name_ar: 'دولار أمريكي', symbol: '$', symbol_ar: '$', decimal_digits: 2, is_base: true, is_active: true, format: '#,##0.00', position: 'before' },
  { id: 2, code: 'SYR', name: 'Syrian Pound', name_ar: 'ليرة سورية', symbol: 'S£', symbol_ar: 'ل.س', decimal_digits: 0, is_base: false, is_active: true, format: '#,##0', position: 'after' },
];

// ── Handlers ──

export const handlers = [
  // POS Products (barcode scan / search)
  http.get(`${API}/pos/products`, ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    const barcode = url.searchParams.get('barcode') || '';

    if (barcode === '1234567890123' || search.toLowerCase().includes('test')) {
      return HttpResponse.json({
        data: [mockPOSProduct],
        meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
      });
    }
    return HttpResponse.json({
      data: [],
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 0, from: 0, to: 0 },
    });
  }),

  http.get(`${API}/pos/products/:id`, () => {
    return HttpResponse.json({ data: mockPOSProduct });
  }),

  // POS Shift
  http.get(`${API}/pos/shifts/current`, () => {
    return HttpResponse.json({ data: mockShift });
  }),

  http.post(`${API}/pos/shifts/open`, () => {
    return HttpResponse.json({ data: mockShift }, { status: 201 });
  }),

  http.post(`${API}/pos/shifts/:id/close`, () => {
    return HttpResponse.json({ data: { ...mockShift, status: 'closed', closed_at: new Date().toISOString() } });
  }),

  // POS Orders
  http.post(`${API}/pos/orders`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({
      data: {
        id: 1,
        order_number: 'POS-001',
        ...body,
        status: 'completed',
        created_at: new Date().toISOString(),
      },
    }, { status: 201 });
  }),

  http.get(`${API}/pos/orders`, () => {
    return HttpResponse.json({
      data: [{
        id: 1, order_number: 'POS-001', status: 'completed',
        total: 65.98, item_count: 2, payment_method: 'cash',
        created_at: '2025-01-15T10:30:00Z',
      }],
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
    });
  }),

  // POS Customers
  http.get(`${API}/pos/customers`, ({ request }) => {
    const url = new URL(request.url);
    const search = url.searchParams.get('search') || '';
    if (search) {
      return HttpResponse.json({
        data: [{ id: 1, name: 'Walk-in Customer', email: null, phone: '+963912345678' }],
      });
    }
    return HttpResponse.json({ data: [] });
  }),

  // Currencies
  http.get(`${API}/v1/currencies`, () => {
    return HttpResponse.json({ data: mockCurrencies });
  }),

  http.get(`${API}/v1/currencies/rates`, () => {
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
  http.post(`${API}/pos/auth/login`, async ({ request }) => {
    const body = await request.json() as { email?: string; pin?: string };
    if (body.email || body.pin) {
      return HttpResponse.json({
        data: {
          user: { id: 1, name: 'POS Cashier', email: 'cashier@callme.sy', role: 'cashier' },
          access_token: 'mock-token-123',
          refresh_token: 'mock-refresh-123',
        },
      });
    }
    return HttpResponse.json({ message: 'Invalid credentials' }, { status: 401 });
  }),

  // Categories (for POS product grid)
  http.get(`${API}/pos/categories`, () => {
    return HttpResponse.json({
      data: [
        { id: 1, slug: 'electronics', name: 'Electronics', product_count: 15 },
        { id: 2, slug: 'food', name: 'Food & Beverage', product_count: 30 },
      ],
    });
  }),
];
