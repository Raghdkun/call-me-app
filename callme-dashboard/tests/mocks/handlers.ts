import { http, HttpResponse } from 'msw';

const API = 'http://localhost:8000/api/v1';

// ── Mock Data ──

export const mockDashboardStats = {
  total_sales: 125430.5,
  total_orders: 842,
  total_customers: 1250,
  total_products: 356,
  sales_change: 12.5,
  orders_change: 8.3,
  customers_change: 15.2,
  products_change: 3.1,
};

export const mockProducts = [
  {
    id: 1, slug: 'test-product', name: 'Test Product', short_description: 'Test',
    description: 'Test description', sku: 'TEST-001', price: 29.99,
    compare_at_price: null, cost_price: 15.0, stock_quantity: 100,
    low_stock_threshold: 10, weight: 0.5, is_active: true, is_featured: false,
    average_rating: 4.5, review_count: 12, brand_id: 1, category_id: 1,
    images: [], variants: [], specifications: [], tags: [],
    brand: { id: 1, slug: 'test-brand', name: 'Test Brand', logo_url: null },
    category: { id: 1, slug: 'electronics', name: 'Electronics', description: null, image_url: null, parent_id: null },
    created_at: '2025-01-01T00:00:00Z', updated_at: '2025-01-15T00:00:00Z',
  },
];

export const mockOrders = [
  {
    id: 1, order_number: 'ORD-001', user_id: 1, status: 'completed',
    payment_status: 'paid', payment_method: 'stripe', subtotal: 59.98,
    discount: 0, shipping_cost: 5, tax: 6.0, total: 70.98,
    shipping_address: { line1: '123 Main St', city: 'Damascus', country: 'SY', postal_code: '00000' },
    items: [], notes: null, tracking_number: null,
    created_at: '2025-01-15T10:00:00Z', updated_at: '2025-01-15T12:00:00Z',
  },
];

export const mockCustomers = [
  {
    id: 1, name: 'John Doe', email: 'john@example.com', phone: '+963912345678',
    avatar: null, orders_count: 5, total_spent: 349.95,
    created_at: '2025-01-01T00:00:00Z',
  },
];

export const mockCurrencies = [
  { id: 1, code: 'USD', name: 'US Dollar', name_ar: 'دولار أمريكي', symbol: '$', symbol_ar: '$', decimal_digits: 2, is_base: true, is_active: true, format: '#,##0.00', position: 'before' },
  { id: 2, code: 'SYR', name: 'Syrian Pound', name_ar: 'ليرة سورية', symbol: 'S£', symbol_ar: 'ل.س', decimal_digits: 0, is_base: false, is_active: true, format: '#,##0', position: 'after' },
];

// ── Handlers ──

export const handlers = [
  // Dashboard stats
  http.get(`${API}/dashboard/stats`, () => {
    return HttpResponse.json({ data: mockDashboardStats });
  }),

  http.get(`${API}/dashboard/sales-chart`, () => {
    return HttpResponse.json({
      data: [
        { date: '2025-01-01', total: 1200 },
        { date: '2025-01-02', total: 1500 },
        { date: '2025-01-03', total: 980 },
      ],
    });
  }),

  http.get(`${API}/dashboard/top-products`, () => {
    return HttpResponse.json({
      data: [
        { id: 1, name: 'Test Product', total_sold: 42, revenue: 1259.58 },
      ],
    });
  }),

  // Products CRUD
  http.get(`${API}/products`, () => {
    return HttpResponse.json({
      data: mockProducts,
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
    });
  }),

  http.get(`${API}/products/:id`, () => {
    return HttpResponse.json({ data: mockProducts[0] });
  }),

  http.post(`${API}/products`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ data: { ...mockProducts[0], ...body, id: 2 } }, { status: 201 });
  }),

  http.put(`${API}/products/:id`, async ({ request }) => {
    const body = await request.json() as Record<string, unknown>;
    return HttpResponse.json({ data: { ...mockProducts[0], ...body } });
  }),

  http.delete(`${API}/products/:id`, () => {
    return HttpResponse.json({ message: 'Product deleted' });
  }),

  // Orders
  http.get(`${API}/orders`, () => {
    return HttpResponse.json({
      data: mockOrders,
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
    });
  }),

  http.get(`${API}/orders/:id`, () => {
    return HttpResponse.json({ data: mockOrders[0] });
  }),

  // Customers
  http.get(`${API}/customers`, () => {
    return HttpResponse.json({
      data: mockCustomers,
      meta: { current_page: 1, last_page: 1, per_page: 20, total: 1, from: 1, to: 1 },
    });
  }),

  // Categories
  http.get(`${API}/categories`, () => {
    return HttpResponse.json({
      data: [
        { id: 1, slug: 'electronics', name: 'Electronics', description: null, image_url: null, parent_id: null, product_count: 42 },
        { id: 2, slug: 'clothing', name: 'Clothing', description: null, image_url: null, parent_id: null, product_count: 38 },
      ],
    });
  }),

  // Currencies
  http.get(`${API}/currencies`, () => {
    return HttpResponse.json({ data: mockCurrencies });
  }),

  http.get(`${API}/currencies/rates`, () => {
    return HttpResponse.json({
      data: { base: 'USD', rates: { SYR: 14500, USD: 1 }, source: 'market', fetched_at: new Date().toISOString() },
    });
  }),

  // Auth
  http.get(`${API}/user`, () => {
    return HttpResponse.json({
      data: { id: 1, name: 'Admin User', email: 'admin@callme.sy', phone: null, avatar: null, role: { id: 1, name: 'admin' } },
    });
  }),
];
