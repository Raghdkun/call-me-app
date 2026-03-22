# Call Me — Testing & QA

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Testing Strategy](#testing-strategy)
3. [Laravel Backend Testing](#laravel-backend-testing)
4. [Go Auth Service Testing](#go-auth-service-testing)
5. [Next.js Frontend Testing](#nextjs-frontend-testing)
6. [Flutter Mobile Testing](#flutter-mobile-testing)
7. [End-to-End Testing](#end-to-end-testing)
8. [API Testing](#api-testing)
9. [Performance Testing](#performance-testing)
10. [QA Checklists](#qa-checklists)
11. [Implementation Tasks](#implementation-tasks)

---

## Overview

Comprehensive testing across all services ensures stability and prevents regressions. Every feature implementation should include corresponding tests as defined in this document.

---

## Testing Strategy

### Testing Pyramid

```
          /  E2E Tests  \              ← Few, critical flows
         / Integration    \            ← API contracts, DB
        / Unit Tests        \          ← Many, fast, isolated
       ──────────────────────
```

### Coverage Targets

| Service | Unit | Integration | E2E | Target Coverage |
|---------|:----:|:-----------:|:---:|:---------------:|
| Laravel Backend | ✅ | ✅ | ✅ | 80% |
| Go Auth Service | ✅ | ✅ | — | 85% |
| Next.js Frontend | ✅ | ✅ | ✅ | 70% |
| Next.js Dashboard | ✅ | ✅ | ✅ | 70% |
| Next.js POS | ✅ | ✅ | ✅ | 75% |
| Flutter Mobile | ✅ | ✅ | ✅ | 75% |

### Test Environment

```
docker-compose.test.yml → Ephemeral DBs, seeded data, isolated network
```

---

## Laravel Backend Testing

### Framework: Pest PHP

```bash
composer require pestphp/pest --dev
composer require pestphp/pest-plugin-laravel --dev
php artisan pest:install
```

### Directory Structure

```
callme-backend/tests/
├── Unit/
│   ├── Models/
│   │   ├── ProductTest.php
│   │   ├── OrderTest.php
│   │   ├── CartTest.php
│   │   ├── CouponTest.php
│   │   └── CustomerTest.php
│   ├── Services/
│   │   ├── ProductServiceTest.php
│   │   ├── OrderServiceTest.php
│   │   ├── CartServiceTest.php
│   │   ├── PaymentServiceTest.php
│   │   ├── InventoryServiceTest.php
│   │   ├── CouponServiceTest.php
│   │   └── ShippingServiceTest.php
│   └── Helpers/
│       ├── PriceFormatterTest.php
│       └── SlugGeneratorTest.php
├── Feature/
│   ├── Api/
│   │   ├── ProductApiTest.php
│   │   ├── CategoryApiTest.php
│   │   ├── BrandApiTest.php
│   │   ├── CartApiTest.php
│   │   ├── OrderApiTest.php
│   │   ├── PaymentApiTest.php
│   │   ├── ReviewApiTest.php
│   │   ├── WishlistApiTest.php
│   │   ├── CouponApiTest.php
│   │   ├── InventoryApiTest.php
│   │   ├── SearchApiTest.php
│   │   ├── CmsApiTest.php
│   │   ├── SettingsApiTest.php
│   │   ├── ThemeApiTest.php
│   │   ├── PosApiTest.php
│   │   ├── ShippingApiTest.php
│   │   └── ReportApiTest.php
│   ├── Middleware/
│   │   ├── AuthMiddlewareTest.php
│   │   └── PermissionMiddlewareTest.php
│   ├── Events/
│   │   ├── OrderEventsTest.php
│   │   └── InventoryEventsTest.php
│   └── Jobs/
│       ├── ProcessPaymentJobTest.php
│       ├── SendOrderConfirmationTest.php
│       └── SyncInventoryJobTest.php
└── Pest.php
```

### Example Tests

```php
// tests/Feature/Api/ProductApiTest.php
use App\Models\Product;
use App\Models\Category;

describe('Product API', function () {
    
    describe('GET /api/products', function () {
        it('returns paginated products', function () {
            Product::factory()->count(25)->create();
            
            $response = $this->getJson('/api/products');
            
            $response->assertOk()
                ->assertJsonStructure([
                    'success',
                    'data' => [
                        '*' => ['id', 'name', 'slug', 'price', 'images', 'category'],
                    ],
                    'meta' => ['current_page', 'per_page', 'total'],
                ])
                ->assertJsonCount(15, 'data'); // default per_page
        });
        
        it('filters by category', function () {
            $category = Category::factory()->create();
            Product::factory()->count(5)->create(['category_id' => $category->id]);
            Product::factory()->count(3)->create(); // other category
            
            $response = $this->getJson("/api/products?category={$category->slug}");
            
            $response->assertOk()
                ->assertJsonCount(5, 'data');
        });
        
        it('filters by price range', function () {
            Product::factory()->create(['price' => 50]);
            Product::factory()->create(['price' => 150]);
            Product::factory()->create(['price' => 250]);
            
            $response = $this->getJson('/api/products?min_price=100&max_price=200');
            
            $response->assertOk()
                ->assertJsonCount(1, 'data');
        });
        
        it('searches by keyword', function () {
            Product::factory()->create(['name' => 'iPhone 15 Pro Max']);
            Product::factory()->create(['name' => 'Samsung Galaxy S24']);
            
            $response = $this->getJson('/api/products?search=iphone');
            
            $response->assertOk()
                ->assertJsonCount(1, 'data');
        });
    });
    
    describe('GET /api/products/{slug}', function () {
        it('returns product detail with variants', function () {
            $product = Product::factory()
                ->hasVariants(3)
                ->hasImages(4)
                ->hasSpecifications(5)
                ->create();
            
            $response = $this->getJson("/api/products/{$product->slug}");
            
            $response->assertOk()
                ->assertJsonStructure([
                    'data' => [
                        'id', 'name', 'slug', 'description', 'price',
                        'variants' => [['id', 'sku', 'price', 'stock', 'options']],
                        'images' => [['id', 'url', 'alt']],
                        'specifications' => [['key', 'value']],
                        'category', 'brand', 'reviews_avg', 'reviews_count',
                    ],
                ]);
        });
        
        it('returns 404 for non-existent product', function () {
            $this->getJson('/api/products/non-existent')
                ->assertNotFound();
        });
    });
});

// tests/Feature/Api/OrderApiTest.php
describe('Order API', function () {
    
    beforeEach(function () {
        $this->user = createAuthenticatedUser();
    });
    
    describe('POST /api/orders', function () {
        it('creates order from cart', function () {
            $cart = createCartWithItems($this->user, 3);
            
            $response = $this->actingAs($this->user)
                ->postJson('/api/orders', [
                    'address_id' => $this->user->addresses->first()->id,
                    'shipping_method' => 'standard',
                    'payment_method' => 'cod',
                    'notes' => 'Please call before delivery',
                ]);
            
            $response->assertCreated()
                ->assertJsonPath('data.status', 'pending')
                ->assertJsonPath('data.payment_method', 'cod')
                ->assertJsonCount(3, 'data.items');
            
            // Cart should be cleared
            expect($this->user->cart->items)->toBeEmpty();
        });
        
        it('decrements inventory on order creation', function () {
            $variant = ProductVariant::factory()->create(['stock' => 10]);
            addToCart($this->user, $variant, 3);
            
            $this->actingAs($this->user)
                ->postJson('/api/orders', [
                    'address_id' => $this->user->addresses->first()->id,
                    'shipping_method' => 'standard',
                    'payment_method' => 'cod',
                ]);
            
            expect($variant->fresh()->stock)->toBe(7);
        });
        
        it('rejects order when item out of stock', function () {
            $variant = ProductVariant::factory()->create(['stock' => 0]);
            addToCart($this->user, $variant, 1);
            
            $response = $this->actingAs($this->user)
                ->postJson('/api/orders', [
                    'address_id' => $this->user->addresses->first()->id,
                    'shipping_method' => 'standard',
                    'payment_method' => 'cod',
                ]);
            
            $response->assertUnprocessable();
        });
    });
    
    describe('PATCH /api/orders/{id}/status', function () {
        it('updates order status (admin)', function () {
            $admin = createAuthenticatedUser('admin');
            $order = Order::factory()->create(['status' => 'confirmed']);
            
            $response = $this->actingAs($admin)
                ->patchJson("/api/orders/{$order->id}/status", [
                    'status' => 'processing',
                ]);
            
            $response->assertOk()
                ->assertJsonPath('data.status', 'processing');
        });
        
        it('prevents invalid status transitions', function () {
            $admin = createAuthenticatedUser('admin');
            $order = Order::factory()->create(['status' => 'delivered']);
            
            $response = $this->actingAs($admin)
                ->patchJson("/api/orders/{$order->id}/status", [
                    'status' => 'pending', // can't go backward
                ]);
            
            $response->assertUnprocessable();
        });
    });
});

// tests/Unit/Services/CouponServiceTest.php
describe('CouponService', function () {
    
    it('applies percentage discount', function () {
        $coupon = Coupon::factory()->create([
            'type' => 'percentage',
            'value' => 10,
            'min_order_amount' => 100,
        ]);
        $service = new CouponService();
        
        $discount = $service->calculateDiscount($coupon, 500);
        
        expect($discount)->toBe(50.0);
    });
    
    it('applies fixed discount', function () {
        $coupon = Coupon::factory()->create([
            'type' => 'fixed',
            'value' => 25,
        ]);
        $service = new CouponService();
        
        $discount = $service->calculateDiscount($coupon, 500);
        
        expect($discount)->toBe(25.0);
    });
    
    it('caps discount at max_discount', function () {
        $coupon = Coupon::factory()->create([
            'type' => 'percentage',
            'value' => 50,
            'max_discount' => 100,
        ]);
        $service = new CouponService();
        
        $discount = $service->calculateDiscount($coupon, 500);
        
        expect($discount)->toBe(100.0); // capped
    });
    
    it('rejects expired coupon', function () {
        $coupon = Coupon::factory()->create([
            'ends_at' => now()->subDay(),
        ]);
        $service = new CouponService();
        
        expect(fn() => $service->validate($coupon, 100))
            ->toThrow(CouponExpiredException::class);
    });
    
    it('rejects coupon below min order', function () {
        $coupon = Coupon::factory()->create([
            'min_order_amount' => 100,
        ]);
        $service = new CouponService();
        
        expect(fn() => $service->validate($coupon, 50))
            ->toThrow(MinOrderAmountException::class);
    });
    
    it('rejects coupon exceeding usage limit', function () {
        $coupon = Coupon::factory()->create([
            'usage_limit' => 5,
            'usage_count' => 5,
        ]);
        $service = new CouponService();
        
        expect(fn() => $service->validate($coupon, 100))
            ->toThrow(CouponUsageLimitException::class);
    });
});
```

### Running Tests

```bash
# All tests
php artisan test

# With coverage
php artisan test --coverage --min=80

# Specific feature
php artisan test --filter=ProductApiTest

# Parallel
php artisan test --parallel
```

---

## Go Auth Service Testing

### Framework: Standard `testing` + `testify`

```
callme-auth/tests/
├── unit/
│   ├── jwt_test.go
│   ├── password_test.go
│   ├── token_rotation_test.go
│   └── permission_test.go
├── integration/
│   ├── auth_handler_test.go
│   ├── user_handler_test.go
│   ├── role_handler_test.go
│   └── token_refresh_test.go
└── testutil/
    ├── db.go
    ├── fixtures.go
    └── helpers.go
```

### Example Tests

```go
// tests/integration/auth_handler_test.go
func TestRegister(t *testing.T) {
    db := testutil.SetupTestDB(t)
    defer testutil.TeardownTestDB(t, db)
    
    handler := NewAuthHandler(db)
    
    t.Run("successful registration", func(t *testing.T) {
        body := `{
            "email": "test@example.com",
            "password": "SecurePass123!",
            "first_name": "John",
            "last_name": "Doe"
        }`
        
        req := httptest.NewRequest(http.MethodPost, "/api/auth/register", strings.NewReader(body))
        req.Header.Set("Content-Type", "application/json")
        rec := httptest.NewRecorder()
        
        handler.Register(rec, req)
        
        assert.Equal(t, http.StatusCreated, rec.Code)
        
        var response map[string]interface{}
        json.Unmarshal(rec.Body.Bytes(), &response)
        assert.NotEmpty(t, response["access_token"])
        assert.NotEmpty(t, response["refresh_token"])
    })
    
    t.Run("duplicate email", func(t *testing.T) {
        body := `{
            "email": "test@example.com",
            "password": "SecurePass123!",
            "first_name": "Jane",
            "last_name": "Doe"
        }`
        
        req := httptest.NewRequest(http.MethodPost, "/api/auth/register", strings.NewReader(body))
        rec := httptest.NewRecorder()
        
        handler.Register(rec, req)
        
        assert.Equal(t, http.StatusConflict, rec.Code)
    })
    
    t.Run("weak password", func(t *testing.T) {
        body := `{
            "email": "weak@example.com",
            "password": "123",
            "first_name": "Weak",
            "last_name": "Password"
        }`
        
        req := httptest.NewRequest(http.MethodPost, "/api/auth/register", strings.NewReader(body))
        rec := httptest.NewRecorder()
        
        handler.Register(rec, req)
        
        assert.Equal(t, http.StatusUnprocessableEntity, rec.Code)
    })
}

func TestLogin(t *testing.T) {
    db := testutil.SetupTestDB(t)
    defer testutil.TeardownTestDB(t, db)
    
    testutil.SeedUser(db, "login@example.com", "SecurePass123!")
    handler := NewAuthHandler(db)
    
    t.Run("valid credentials", func(t *testing.T) {
        body := `{"email": "login@example.com", "password": "SecurePass123!"}`
        req := httptest.NewRequest(http.MethodPost, "/api/auth/login", strings.NewReader(body))
        rec := httptest.NewRecorder()
        
        handler.Login(rec, req)
        
        assert.Equal(t, http.StatusOK, rec.Code)
    })
    
    t.Run("invalid password", func(t *testing.T) {
        body := `{"email": "login@example.com", "password": "wrong"}`
        req := httptest.NewRequest(http.MethodPost, "/api/auth/login", strings.NewReader(body))
        rec := httptest.NewRecorder()
        
        handler.Login(rec, req)
        
        assert.Equal(t, http.StatusUnauthorized, rec.Code)
    })
}
```

### Running Tests

```bash
# All tests
go test ./... -v

# With coverage
go test ./... -coverprofile=coverage.out
go tool cover -html=coverage.out

# Race detection
go test ./... -race
```

---

## Next.js Frontend Testing

### Frameworks

- **Vitest:** Unit tests (fast, Vite-based)
- **React Testing Library:** Component tests
- **Playwright:** E2E tests
- **MSW (Mock Service Worker):** API mocking

### Directory Structure

```
callme-front/
├── tests/
│   ├── unit/
│   │   ├── hooks/
│   │   │   ├── useCart.test.ts
│   │   │   └── useAuth.test.ts
│   │   └── utils/
│   │       ├── formatPrice.test.ts
│   │       └── validators.test.ts
│   ├── components/
│   │   ├── ProductCard.test.tsx
│   │   ├── CartItem.test.tsx
│   │   ├── SearchBar.test.tsx
│   │   ├── AddToCartButton.test.tsx
│   │   └── VariantSelector.test.tsx
│   ├── pages/
│   │   ├── HomePage.test.tsx
│   │   ├── ProductDetailPage.test.tsx
│   │   └── CartPage.test.tsx
│   ├── e2e/
│   │   ├── shopping-flow.spec.ts
│   │   ├── checkout-flow.spec.ts
│   │   ├── search.spec.ts
│   │   └── auth-flow.spec.ts
│   └── mocks/
│       ├── handlers.ts
│       ├── server.ts
│       └── data/
│           ├── products.ts
│           └── orders.ts
├── vitest.config.ts
└── playwright.config.ts
```

### Example Tests

```typescript
// tests/components/ProductCard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { ProductCard } from '@/components/products/ProductCard';
import { mockProduct } from '../mocks/data/products';

describe('ProductCard', () => {
  const product = mockProduct();
  
  it('renders product info correctly', () => {
    render(<ProductCard product={product} />);
    
    expect(screen.getByText(product.name)).toBeInTheDocument();
    expect(screen.getByText(`$${product.price}`)).toBeInTheDocument();
    expect(screen.getByAltText(product.name)).toHaveAttribute('src');
  });
  
  it('shows sale price when on sale', () => {
    const saleProduct = mockProduct({ compare_at_price: 999, price: 799 });
    render(<ProductCard product={saleProduct} />);
    
    expect(screen.getByText('$799')).toBeInTheDocument();
    expect(screen.getByText('$999')).toHaveClass('line-through');
    expect(screen.getByText('-20%')).toBeInTheDocument();
  });
  
  it('shows out of stock badge', () => {
    const oosProduct = mockProduct({ in_stock: false });
    render(<ProductCard product={oosProduct} />);
    
    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
  });
  
  it('navigates to product detail on click', () => {
    const { container } = render(<ProductCard product={product} />);
    const link = container.querySelector('a');
    
    expect(link).toHaveAttribute('href', `/products/${product.slug}`);
  });
  
  it('calls onAddToWishlist when heart icon clicked', async () => {
    const onAdd = vi.fn();
    render(<ProductCard product={product} onAddToWishlist={onAdd} />);
    
    fireEvent.click(screen.getByLabelText('Add to wishlist'));
    
    expect(onAdd).toHaveBeenCalledWith(product.id);
  });
});

// tests/e2e/shopping-flow.spec.ts (Playwright)
import { test, expect } from '@playwright/test';

test.describe('Shopping Flow', () => {
  test('browse → add to cart → checkout', async ({ page }) => {
    // Browse products
    await page.goto('/');
    await page.click('text=Shop Now');
    
    // Search for product
    await page.fill('[placeholder="Search products..."]', 'iPhone');
    await page.waitForSelector('[data-testid="product-card"]');
    
    // Open product detail
    await page.click('[data-testid="product-card"]:first-child');
    await expect(page).toHaveURL(/\/products\//);
    
    // Select variant
    await page.click('text=256GB');
    await page.click('text=Space Black');
    
    // Add to cart
    await page.click('text=Add to Cart');
    await expect(page.locator('[data-testid="cart-badge"]')).toHaveText('1');
    
    // Go to cart
    await page.click('[data-testid="cart-icon"]');
    await expect(page).toHaveURL('/cart');
    
    // Verify cart
    await expect(page.locator('[data-testid="cart-item"]')).toHaveCount(1);
    
    // Proceed to checkout
    await page.click('text=Proceed to Checkout');
    
    // Login (if not authenticated)
    await page.fill('[name="email"]', 'test@example.com');
    await page.fill('[name="password"]', 'password123');
    await page.click('text=Sign In');
    
    // Select address
    await page.click('[data-testid="address-card"]:first-child');
    await page.click('text=Continue');
    
    // Select shipping
    await page.click('text=Standard Shipping');
    await page.click('text=Continue');
    
    // Select payment (COD)
    await page.click('text=Cash on Delivery');
    
    // Place order
    await page.click('text=Place Order');
    
    // Confirmation
    await expect(page).toHaveURL(/\/order-confirm/);
    await expect(page.locator('text=Order Confirmed')).toBeVisible();
  });
});
```

### Running Tests

```bash
# Unit + component tests
pnpm test

# With coverage
pnpm test -- --coverage

# E2E tests
pnpm exec playwright test

# E2E with UI
pnpm exec playwright test --ui
```

---

## Flutter Mobile Testing

### Frameworks

- **flutter_test:** Unit + Widget tests
- **bloc_test:** BLoC testing
- **mocktail:** Mocking
- **integration_test:** Integration tests

### Example Tests

```dart
// test/unit/blocs/cart_bloc_test.dart
import 'package:bloc_test/bloc_test.dart';
import 'package:mocktail/mocktail.dart';

class MockCartRepository extends Mock implements CartRepository {}

void main() {
  late CartBloc cartBloc;
  late MockCartRepository mockRepo;

  setUp(() {
    mockRepo = MockCartRepository();
    cartBloc = CartBloc(mockRepo);
  });

  tearDown(() => cartBloc.close());

  group('CartBloc', () {
    blocTest<CartBloc, CartState>(
      'emits [CartLoading, CartLoaded] when LoadCart succeeds',
      build: () {
        when(() => mockRepo.getCart())
            .thenAnswer((_) async => Right(mockCart));
        return cartBloc;
      },
      act: (bloc) => bloc.add(LoadCart()),
      expect: () => [
        CartLoading(),
        CartLoaded(cart: mockCart),
      ],
    );

    blocTest<CartBloc, CartState>(
      'emits [CartLoading, CartError] when LoadCart fails',
      build: () {
        when(() => mockRepo.getCart())
            .thenAnswer((_) async => Left(ServerFailure('Network error')));
        return cartBloc;
      },
      act: (bloc) => bloc.add(LoadCart()),
      expect: () => [
        CartLoading(),
        CartError(message: 'Network error'),
      ],
    );

    blocTest<CartBloc, CartState>(
      'adds item to cart and reloads',
      build: () {
        when(() => mockRepo.addToCart(any(), any()))
            .thenAnswer((_) async => Right(unit));
        when(() => mockRepo.getCart())
            .thenAnswer((_) async => Right(mockCartWithItem));
        return cartBloc;
      },
      act: (bloc) => bloc.add(AddToCart(productId: '1', variantId: '1a', quantity: 1)),
      expect: () => [
        CartLoading(),
        CartLoaded(cart: mockCartWithItem),
      ],
    );
  });
}

// test/widget/screens/product_card_test.dart
void main() {
  testWidgets('ProductCard displays product info', (tester) async {
    final product = Product(
      id: '1',
      name: 'iPhone 15',
      price: 999.0,
      imageUrl: 'https://example.com/iphone.jpg',
      inStock: true,
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: ProductCard(product: product),
        ),
      ),
    );

    expect(find.text('iPhone 15'), findsOneWidget);
    expect(find.text('\$999.00'), findsOneWidget);
  });

  testWidgets('ProductCard shows out of stock label', (tester) async {
    final product = Product(
      id: '1',
      name: 'iPhone 15',
      price: 999.0,
      imageUrl: 'https://example.com/iphone.jpg',
      inStock: false,
    );

    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: ProductCard(product: product),
        ),
      ),
    );

    expect(find.text('Out of Stock'), findsOneWidget);
  });
}
```

### Running Tests

```bash
# All tests
flutter test

# With coverage
flutter test --coverage

# Integration tests
flutter test integration_test/

# Specific file
flutter test test/unit/blocs/cart_bloc_test.dart
```

---

## End-to-End Testing

### Dashboard E2E (Playwright)

```typescript
// callme-dashboard/tests/e2e/product-management.spec.ts
test.describe('Product Management', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsAdmin(page);
  });
  
  test('create new product', async ({ page }) => {
    await page.goto('/products/new');
    
    await page.fill('[name="name"]', 'Test Phone XL');
    await page.fill('[name="description"]', 'A great phone');
    await page.fill('[name="price"]', '599.99');
    await page.selectOption('[name="category_id"]', { label: 'Smartphones' });
    await page.selectOption('[name="brand_id"]', { label: 'Samsung' });
    
    // Upload image
    await page.setInputFiles('input[type="file"]', 'tests/fixtures/product.jpg');
    
    // Add variant
    await page.click('text=Add Variant');
    await page.fill('[name="variants.0.sku"]', 'TEST-XL-BLK');
    await page.fill('[name="variants.0.price"]', '599.99');
    await page.fill('[name="variants.0.stock"]', '50');
    
    // Save
    await page.click('text=Save Product');
    
    await expect(page.locator('text=Product created')).toBeVisible();
  });
  
  test('bulk delete products', async ({ page }) => {
    await page.goto('/products');
    
    // Select multiple
    await page.click('[data-testid="select-all"]');
    await page.click('text=Delete Selected');
    
    // Confirm
    await page.click('text=Confirm');
    
    await expect(page.locator('text=Products deleted')).toBeVisible();
  });
});
```

### POS E2E (Playwright)

```typescript
// callme-pos/tests/e2e/sale-flow.spec.ts
test.describe('POS Sale Flow', () => {
  test.beforeEach(async ({ page }) => {
    await loginAsCashier(page);
    await openShift(page, 500); // $500 starting cash
  });
  
  test('complete cash sale', async ({ page }) => {
    // Search product
    await page.fill('[data-testid="search-bar"]', 'iPhone');
    await page.click('[data-testid="product-card"]:first-child');
    
    // Verify cart
    await expect(page.locator('[data-testid="cart-items"]')).toHaveCount(1);
    
    // Pay
    await page.click('text=PAY NOW');
    await page.click('text=Cash');
    await page.fill('[data-testid="tendered-amount"]', '1500');
    await page.click('text=Complete Payment');
    
    // Receipt
    await expect(page.locator('text=Payment Successful')).toBeVisible();
    await expect(page.locator('[data-testid="change-amount"]')).toBeVisible();
  });
});
```

---

## API Testing

### Postman/Insomnia Collection

Maintain a Postman collection with all API endpoints organized by resource:

```
Call Me API Collection/
├── Auth/
│   ├── POST Register
│   ├── POST Login
│   ├── POST Refresh Token
│   ├── POST Logout
│   └── GET Profile
├── Products/
│   ├── GET List Products
│   ├── GET Product Detail
│   ├── POST Create Product (Admin)
│   ├── PUT Update Product (Admin)
│   └── DELETE Delete Product (Admin)
├── Cart/
│   ├── GET Get Cart
│   ├── POST Add to Cart
│   ├── PUT Update Cart Item
│   └── DELETE Remove from Cart
├── Orders/
│   ├── GET List Orders
│   ├── GET Order Detail
│   ├── POST Create Order
│   └── PATCH Update Status (Admin)
├── ... (all other resources)
└── Environments/
    ├── Development
    ├── Staging
    └── Production
```

### API Contract Tests

```bash
# Validate response schemas match documentation
# Use ajv or zod for JSON schema validation in tests
```

---

## Performance Testing

### Load Testing with k6

```javascript
// tests/performance/load-test.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Ramp up
    { duration: '3m', target: 50 },   // Steady
    { duration: '1m', target: 200 },  // Spike
    { duration: '2m', target: 200 },  // Hold spike
    { duration: '1m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% under 500ms
    http_req_failed: ['rate<0.01'],    // <1% error rate
  },
};

export default function () {
  // Product listing
  const products = http.get('https://api.callme.com/api/products');
  check(products, { 'products 200': (r) => r.status === 200 });
  
  // Product detail
  const detail = http.get('https://api.callme.com/api/products/iphone-15-pro');
  check(detail, { 'detail 200': (r) => r.status === 200 });
  
  // Search
  const search = http.get('https://api.callme.com/api/search?q=samsung');
  check(search, { 'search 200': (r) => r.status === 200 });
  
  sleep(1);
}
```

### Performance Targets

| Metric | Target | Critical |
|--------|:------:|:--------:|
| API response (p95) | < 200ms | < 500ms |
| Page load (FCP) | < 1.5s | < 3s |
| Page load (LCP) | < 2.5s | < 4s |
| Time to Interactive | < 3.5s | < 5s |
| Database query | < 50ms | < 200ms |
| WebSocket latency | < 100ms | < 300ms |
| Mobile app startup | < 2s | < 4s |
| Search response | < 100ms | < 300ms |

---

## QA Checklists

### Pre-Release Checklist

- [ ] All unit tests pass
- [ ] All integration tests pass
- [ ] All E2E tests pass
- [ ] Code coverage meets threshold
- [ ] No critical/high security vulnerabilities (npm audit, composer audit)
- [ ] Performance benchmarks pass
- [ ] Responsive design tested (mobile, tablet, desktop)
- [ ] Dark mode tested
- [ ] Accessibility audit (Lighthouse score ≥ 90)
- [ ] Cross-browser testing (Chrome, Firefox, Safari, Edge)
- [ ] PWA install tested
- [ ] Offline mode tested (POS)
- [ ] Payment flow tested (Stripe test mode)
- [ ] Email notifications tested
- [ ] Push notifications tested
- [ ] WebSocket events tested
- [ ] Database migrations tested (up + down)
- [ ] Backup/restore tested
- [ ] Error pages tested (404, 500)
- [ ] Rate limiting tested
- [ ] CORS configuration verified

### Feature-Specific QA

#### Product Management

- [ ] Create product with all fields
- [ ] Create product with multiple variants
- [ ] Upload and reorder images
- [ ] Set specifications
- [ ] Assign categories, brands, collections, tags
- [ ] Bulk import (CSV/JSON)
- [ ] Product search and filters
- [ ] Product detail page renders correctly
- [ ] Variant selection updates price/stock
- [ ] Out-of-stock handling

#### Order Flow

- [ ] Cart add/update/remove
- [ ] Coupon application
- [ ] Address selection/creation
- [ ] Map-based address picking
- [ ] Shipping method selection + rate calculation
- [ ] COD payment
- [ ] Stripe card payment
- [ ] Order confirmation email
- [ ] Order status updates
- [ ] Order history display
- [ ] Refund processing

#### POS

- [ ] Shift open/close with cash reconciliation
- [ ] Product search + barcode scan
- [ ] Cart operations
- [ ] Cash payment with change
- [ ] Card payment
- [ ] Receipt printing
- [ ] Offline mode (cash sale without internet)
- [ ] Sync on reconnect
- [ ] Return processing

---

## Implementation Tasks

### Phase 1: Test Infrastructure

- [ ] Configure Pest PHP for Laravel
- [ ] Configure Vitest for Next.js apps
- [ ] Configure Playwright for E2E
- [ ] Configure bloc_test for Flutter
- [ ] Create test database docker service
- [ ] Create model factories (Laravel)
- [ ] Create mock data fixtures (TS)
- [ ] Create test fixtures (Flutter)
- [ ] MSW setup for API mocking
- [ ] CI test pipeline

### Phase 2: Backend Tests

- [ ] Product API tests (CRUD, filters, search)
- [ ] Category/Brand API tests
- [ ] Cart API tests
- [ ] Order API tests (creation, status flow)
- [ ] Payment service tests
- [ ] Coupon service tests
- [ ] Inventory service tests
- [ ] Shipping service tests
- [ ] Auth middleware tests
- [ ] Permission middleware tests
- [ ] Event/Job tests
- [ ] CMS API tests
- [ ] POS API tests

### Phase 3: Auth Service Tests

- [ ] Registration tests
- [ ] Login tests
- [ ] Token refresh tests
- [ ] Password reset tests
- [ ] Permission checks tests
- [ ] Role management tests
- [ ] Rate limiting tests
- [ ] Integration tests

### Phase 4: Frontend Tests

- [ ] Component tests (ProductCard, CartItem, etc.)
- [ ] Hook tests (useCart, useAuth)
- [ ] Utility tests (formatters, validators)
- [ ] Page tests (Home, Product, Cart)
- [ ] E2E shopping flow
- [ ] E2E checkout flow
- [ ] E2E search flow
- [ ] E2E auth flow

### Phase 5: Dashboard & POS Tests

- [ ] Dashboard component tests
- [ ] Dashboard E2E (product CRUD, order management)
- [ ] POS component tests
- [ ] POS E2E (sale flow, shift management)
- [ ] POS offline mode tests

### Phase 6: Mobile Tests

- [ ] BLoC unit tests (all BLoCs)
- [ ] Repository tests
- [ ] Widget tests (key widgets)
- [ ] Integration tests (shopping flow)

### Phase 7: Performance & Security

- [ ] k6 load tests
- [ ] Lighthouse audits
- [ ] Security audit (npm audit, composer audit)
- [ ] OWASP checks
- [ ] Penetration testing (optional)
