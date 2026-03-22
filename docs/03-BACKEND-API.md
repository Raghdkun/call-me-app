# Call Me — Laravel 12 Backend API

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Project Structure](#project-structure)
3. [API Endpoints](#api-endpoints)
4. [Models & Relationships](#models--relationships)
5. [Services Layer](#services-layer)
6. [Events & Broadcasting](#events--broadcasting)
7. [Queue Jobs](#queue-jobs)
8. [Middleware](#middleware)
9. [Error Handling](#error-handling)
10. [Configuration](#configuration)
11. [Implementation Tasks](#implementation-tasks)

---

## Overview

The Laravel 12 backend serves as the primary business logic layer for the Call Me platform. It exposes a RESTful API consumed by all frontend apps (web, dashboard, POS, mobile). It integrates with the centralized Auth Service for authentication, uses PostgreSQL for data storage, Redis for caching/queues, NATS for inter-service messaging, and Laravel Reverb for real-time WebSocket communication.

### Key Responsibilities

- Product catalog management (CRUD, variants, categories, brands)
- Order processing and lifecycle management
- Inventory tracking and alerts
- Payment processing (Stripe, COD)
- CMS and content management
- Theme/metadata management across apps
- Real-time events via Laravel Reverb
- Push notification dispatching (FCM)
- File/media management
- Shipping and tax calculations
- Analytics and reporting data
- Search and filtering

---

## Project Structure

```
callme-api/
├── app/
│   ├── Console/
│   │   └── Commands/
│   │       ├── SyncInventoryCommand.php
│   │       ├── CleanExpiredCartsCommand.php
│   │       └── GenerateReportsCommand.php
│   ├── Events/
│   │   ├── OrderCreated.php
│   │   ├── OrderStatusUpdated.php
│   │   ├── InventoryUpdated.php
│   │   ├── ProductUpdated.php
│   │   ├── LowStockAlert.php
│   │   ├── PaymentReceived.php
│   │   ├── NewNotification.php
│   │   └── POSOrderCompleted.php
│   ├── Exceptions/
│   │   └── Handler.php
│   ├── Http/
│   │   ├── Controllers/
│   │   │   └── Api/
│   │   │       └── V1/
│   │   │           ├── ProductController.php
│   │   │           ├── CategoryController.php
│   │   │           ├── BrandController.php
│   │   │           ├── OrderController.php
│   │   │           ├── CartController.php
│   │   │           ├── CheckoutController.php
│   │   │           ├── PaymentController.php
│   │   │           ├── CustomerController.php
│   │   │           ├── ReviewController.php
│   │   │           ├── WishlistController.php
│   │   │           ├── AddressController.php
│   │   │           ├── CouponController.php
│   │   │           ├── ShippingController.php
│   │   │           ├── InventoryController.php
│   │   │           ├── CmsController.php
│   │   │           ├── BannerController.php
│   │   │           ├── SliderController.php
│   │   │           ├── PageController.php
│   │   │           ├── MediaController.php
│   │   │           ├── SettingsController.php
│   │   │           ├── ThemeController.php
│   │   │           ├── NotificationController.php
│   │   │           ├── ReportController.php
│   │   │           ├── SearchController.php
│   │   │           ├── CollectionController.php
│   │   │           ├── FeatureToggleController.php
│   │   │           ├── TranslationController.php
│   │   │           ├── CurrencyController.php
│   │   │           └── Pos/
│   │   │               ├── PosProductController.php
│   │   │               ├── PosOrderController.php
│   │   │               ├── PosShiftController.php
│   │   │               └── PosReportController.php
│   │   ├── Middleware/
│   │   │   ├── AuthFromAuthService.php
│   │   │   ├── CheckPermission.php
│   │   │   ├── CheckRole.php
│   │   │   ├── CheckFeature.php
│   │   │   ├── SetLocale.php
│   │   │   ├── ForceJsonResponse.php
│   │   │   └── TrackApiUsage.php
│   │   ├── Requests/
│   │   │   ├── Product/
│   │   │   │   ├── StoreProductRequest.php
│   │   │   │   └── UpdateProductRequest.php
│   │   │   ├── Order/
│   │   │   │   ├── StoreOrderRequest.php
│   │   │   │   └── UpdateOrderStatusRequest.php
│   │   │   ├── Cart/
│   │   │   │   └── AddToCartRequest.php
│   │   │   └── ...
│   │   └── Resources/
│   │       ├── ProductResource.php
│   │       ├── ProductCollection.php
│   │       ├── OrderResource.php
│   │       ├── CategoryResource.php
│   │       ├── BrandResource.php
│   │       ├── CartResource.php
│   │       ├── ReviewResource.php
│   │       ├── BannerResource.php
│   │       ├── CollectionResource.php
│   │       └── ...
│   ├── Models/
│   │   ├── Product.php
│   │   ├── ProductVariant.php
│   │   ├── ProductImage.php
│   │   ├── ProductSpecification.php
│   │   ├── Category.php
│   │   ├── Brand.php
│   │   ├── Collection.php
│   │   ├── CollectionProduct.php
│   │   ├── Order.php
│   │   ├── OrderItem.php
│   │   ├── OrderStatusHistory.php
│   │   ├── Cart.php
│   │   ├── CartItem.php
│   │   ├── Customer.php
│   │   ├── Address.php
│   │   ├── Review.php
│   │   ├── Wishlist.php
│   │   ├── Coupon.php
│   │   ├── CouponUsage.php
│   │   ├── ShippingZone.php
│   │   ├── ShippingRate.php
│   │   ├── TaxRule.php
│   │   ├── Payment.php
│   │   ├── Refund.php
│   │   ├── Inventory.php
│   │   ├── InventoryMovement.php
│   │   ├── Banner.php
│   │   ├── Slider.php
│   │   ├── SliderItem.php
│   │   ├── Page.php
│   │   ├── PageBlock.php
│   │   ├── Media.php
│   │   ├── Setting.php
│   │   ├── ThemeConfig.php
│   │   ├── AppMetadata.php
│   │   ├── Notification.php
│   │   ├── FeatureToggle.php
│   │   ├── Translation.php
│   │   ├── Currency.php
│   │   ├── ExchangeRate.php
│   │   ├── ExchangeRateHistory.php
│   │   ├── CurrencyConversion.php
│   │   ├── PosShift.php
│   │   ├── PosTransaction.php
│   │   └── Tag.php
│   ├── Notifications/
│   │   ├── OrderConfirmation.php
│   │   ├── OrderStatusChanged.php
│   │   ├── LowStockNotification.php
│   │   ├── WelcomeNotification.php
│   │   └── PromotionNotification.php
│   ├── Observers/
│   │   ├── ProductObserver.php
│   │   ├── OrderObserver.php
│   │   └── InventoryObserver.php
│   ├── Policies/
│   │   ├── ProductPolicy.php
│   │   ├── OrderPolicy.php
│   │   ├── CustomerPolicy.php
│   │   └── SettingsPolicy.php
│   ├── Providers/
│   │   ├── AppServiceProvider.php
│   │   ├── EventServiceProvider.php
│   │   └── AuthServiceProvider.php
│   ├── Services/
│   │   ├── ProductService.php
│   │   ├── OrderService.php
│   │   ├── CartService.php
│   │   ├── PaymentService.php
│   │   ├── StripeService.php
│   │   ├── InventoryService.php
│   │   ├── ShippingService.php
│   │   ├── TaxService.php
│   │   ├── CouponService.php
│   │   ├── MediaService.php
│   │   ├── SearchService.php
│   │   ├── NotificationService.php
│   │   ├── FcmService.php
│   │   ├── ThemeService.php
│   │   ├── CmsService.php
│   │   ├── ReportService.php
│   │   ├── NatsService.php
│   │   ├── CacheService.php
│   │   ├── FeatureToggleService.php
│   │   ├── TranslationService.php
│   │   ├── CurrencyService.php
│   │   └── AuthClientService.php
│   └── Jobs/
│       ├── ProcessOrder.php
│       ├── SendOrderConfirmation.php
│       ├── SyncInventory.php
│       ├── GenerateDailyReport.php
│       ├── ProcessRefund.php
│       ├── SendPushNotification.php
│       ├── PublishNatsEvent.php
│       └── ProcessMediaUpload.php
├── config/
│   ├── auth-service.php
│   ├── stripe.php
│   ├── fcm.php
│   ├── nats.php
│   ├── media.php
│   └── callme.php
├── database/
│   ├── factories/
│   ├── migrations/
│   └── seeders/
│       ├── DatabaseSeeder.php
│       ├── CategorySeeder.php
│       ├── BrandSeeder.php
│       ├── ProductSeeder.php
│       ├── SettingsSeeder.php
│       └── ThemeSeeder.php
├── routes/
│   ├── api.php
│   ├── channels.php
│   └── console.php
├── storage/
├── tests/
│   ├── Feature/
│   │   ├── ProductTest.php
│   │   ├── OrderTest.php
│   │   ├── CartTest.php
│   │   ├── PaymentTest.php
│   │   ├── InventoryTest.php
│   │   └── ...
│   └── Unit/
│       ├── Services/
│       ├── Models/
│       └── ...
├── Dockerfile
├── Dockerfile.dev
├── .env.example
├── composer.json
└── phpunit.xml
```

---

## API Endpoints

### Products

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/products` | List products (paginated, filterable) | ❌ | — |
| GET | `/api/v1/products/{slug}` | Get product by slug | ❌ | — |
| POST | `/api/v1/products` | Create product | ✅ | `products.create` |
| PUT | `/api/v1/products/{id}` | Update product | ✅ | `products.update` |
| DELETE | `/api/v1/products/{id}` | Soft delete product | ✅ | `products.delete` |
| POST | `/api/v1/products/{id}/images` | Upload product images | ✅ | `products.update` |
| DELETE | `/api/v1/products/{id}/images/{imageId}` | Delete product image | ✅ | `products.update` |
| POST | `/api/v1/products/{id}/variants` | Add product variant | ✅ | `products.update` |
| PUT | `/api/v1/products/{id}/variants/{variantId}` | Update variant | ✅ | `products.update` |
| DELETE | `/api/v1/products/{id}/variants/{variantId}` | Delete variant | ✅ | `products.update` |
| POST | `/api/v1/products/import` | Bulk import (CSV/JSON) | ✅ | `products.import` |
| GET | `/api/v1/products/export` | Export products | ✅ | `products.export` |

### Product Filters (Query Parameters)

```
GET /api/v1/products?
  category={slug}&
  brand={slug}&
  collection={slug}&
  search={query}&
  min_price={number}&
  max_price={number}&
  in_stock={boolean}&
  sort_by={name|price|created_at|popularity}&
  sort_order={asc|desc}&
  tags={tag1,tag2}&
  specs[storage]=128GB&
  specs[color]=black&
  page={number}&
  per_page={number}
```

### Categories

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/categories` | List categories (tree) | ❌ | — |
| GET | `/api/v1/categories/{slug}` | Get category | ❌ | — |
| POST | `/api/v1/categories` | Create category | ✅ | `products.create` |
| PUT | `/api/v1/categories/{id}` | Update category | ✅ | `products.update` |
| DELETE | `/api/v1/categories/{id}` | Delete category | ✅ | `products.delete` |

### Brands

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/brands` | List brands | ❌ | — |
| GET | `/api/v1/brands/{slug}` | Get brand | ❌ | — |
| POST | `/api/v1/brands` | Create brand | ✅ | `products.create` |
| PUT | `/api/v1/brands/{id}` | Update brand | ✅ | `products.update` |
| DELETE | `/api/v1/brands/{id}` | Delete brand | ✅ | `products.delete` |

### Collections

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/collections` | List collections | ❌ | — |
| GET | `/api/v1/collections/{slug}` | Get collection with products | ❌ | — |
| POST | `/api/v1/collections` | Create collection | ✅ | `products.create` |
| PUT | `/api/v1/collections/{id}` | Update collection | ✅ | `products.update` |
| DELETE | `/api/v1/collections/{id}` | Delete collection | ✅ | `products.delete` |
| POST | `/api/v1/collections/{id}/products` | Add products to collection | ✅ | `products.update` |
| DELETE | `/api/v1/collections/{id}/products/{productId}` | Remove from collection | ✅ | `products.update` |

### Cart

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/api/v1/cart` | Get cart | ✅ |
| POST | `/api/v1/cart/items` | Add item to cart | ✅ |
| PUT | `/api/v1/cart/items/{id}` | Update cart item quantity | ✅ |
| DELETE | `/api/v1/cart/items/{id}` | Remove item from cart | ✅ |
| DELETE | `/api/v1/cart` | Clear cart | ✅ |
| POST | `/api/v1/cart/coupon` | Apply coupon | ✅ |
| DELETE | `/api/v1/cart/coupon` | Remove coupon | ✅ |

### Orders

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/orders` | List orders (customer: own, admin: all) | ✅ | — |
| GET | `/api/v1/orders/{id}` | Get order details | ✅ | — |
| POST | `/api/v1/orders` | Create order (checkout) | ✅ | — |
| PUT | `/api/v1/orders/{id}/status` | Update order status | ✅ | `orders.update` |
| POST | `/api/v1/orders/{id}/cancel` | Cancel order | ✅ | — |
| POST | `/api/v1/orders/{id}/refund` | Refund order | ✅ | `orders.refund` |
| GET | `/api/v1/orders/{id}/tracking` | Get tracking info | ✅ | — |
| GET | `/api/v1/orders/{id}/invoice` | Download invoice PDF | ✅ | — |

### Order Statuses

```
pending → confirmed → processing → shipped → delivered → completed
    │         │           │          │          │
    ├── cancelled         │          │          └── returned → refunded
    └── payment_failed    │          └── delivery_failed
                          └── on_hold
```

### Payments

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| POST | `/api/v1/payments/stripe/intent` | Create Stripe payment intent | ✅ |
| POST | `/api/v1/payments/stripe/confirm` | Confirm Stripe payment | ✅ |
| POST | `/api/v1/payments/webhook/stripe` | Stripe webhook handler | ❌* |

*Verified via Stripe signature

### Addresses

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/api/v1/addresses` | List user addresses | ✅ |
| POST | `/api/v1/addresses` | Create address | ✅ |
| PUT | `/api/v1/addresses/{id}` | Update address | ✅ |
| DELETE | `/api/v1/addresses/{id}` | Delete address | ✅ |
| PUT | `/api/v1/addresses/{id}/default` | Set as default | ✅ |

### Reviews

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/products/{id}/reviews` | List product reviews | ❌ | — |
| POST | `/api/v1/products/{id}/reviews` | Create review | ✅ | — |
| PUT | `/api/v1/reviews/{id}` | Update own review | ✅ | — |
| DELETE | `/api/v1/reviews/{id}` | Delete review | ✅ | — |
| PUT | `/api/v1/reviews/{id}/approve` | Approve/reject review | ✅ | `products.update` |

### Wishlist

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/api/v1/wishlist` | Get wishlist | ✅ |
| POST | `/api/v1/wishlist/{productId}` | Add to wishlist | ✅ |
| DELETE | `/api/v1/wishlist/{productId}` | Remove from wishlist | ✅ |

### Coupons

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/coupons` | List coupons | ✅ | `products.list` |
| POST | `/api/v1/coupons` | Create coupon | ✅ | `products.create` |
| PUT | `/api/v1/coupons/{id}` | Update coupon | ✅ | `products.update` |
| DELETE | `/api/v1/coupons/{id}` | Delete coupon | ✅ | `products.delete` |
| POST | `/api/v1/coupons/validate` | Validate coupon code | ✅ | — |

### Inventory

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/inventory` | List inventory | ✅ | `inventory.view` |
| PUT | `/api/v1/inventory/{productVariantId}` | Update stock | ✅ | `inventory.update` |
| POST | `/api/v1/inventory/adjustment` | Stock adjustment | ✅ | `inventory.update` |
| GET | `/api/v1/inventory/movements` | Stock movement history | ✅ | `inventory.view` |
| GET | `/api/v1/inventory/low-stock` | Low stock alerts | ✅ | `inventory.alerts` |

### CMS & Content

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/banners` | List active banners | ❌ | — |
| POST | `/api/v1/banners` | Create banner | ✅ | `cms.banners` |
| PUT | `/api/v1/banners/{id}` | Update banner | ✅ | `cms.banners` |
| DELETE | `/api/v1/banners/{id}` | Delete banner | ✅ | `cms.banners` |
| GET | `/api/v1/sliders` | List sliders | ❌ | — |
| POST | `/api/v1/sliders` | Create slider | ✅ | `cms.banners` |
| PUT | `/api/v1/sliders/{id}` | Update slider | ✅ | `cms.banners` |
| DELETE | `/api/v1/sliders/{id}` | Delete slider | ✅ | `cms.banners` |
| GET | `/api/v1/pages/{slug}` | Get CMS page | ❌ | — |
| POST | `/api/v1/pages` | Create page | ✅ | `cms.pages` |
| PUT | `/api/v1/pages/{id}` | Update page | ✅ | `cms.pages` |
| DELETE | `/api/v1/pages/{id}` | Delete page | ✅ | `cms.pages` |
| GET | `/api/v1/landing` | Get landing page data | ❌ | — |
| PUT | `/api/v1/landing` | Update landing page | ✅ | `cms.pages` |

### Media

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/media` | List media files | ✅ | `cms.media` |
| POST | `/api/v1/media/upload` | Upload file(s) | ✅ | `cms.media` |
| DELETE | `/api/v1/media/{id}` | Delete media | ✅ | `cms.media` |
| GET | `/api/v1/media/{id}/url` | Get signed URL | ✅ | — |

### Theme & Settings

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/settings` | Get all settings | ✅ | — |
| PUT | `/api/v1/settings` | Update settings | ✅ | `settings.general` |
| GET | `/api/v1/theme` | Get theme config | ❌ | — |
| PUT | `/api/v1/theme` | Update theme config | ✅ | `settings.theme` |
| GET | `/api/v1/app-metadata/{appId}` | Get app metadata | ❌ | — |
| PUT | `/api/v1/app-metadata/{appId}` | Update app metadata | ✅ | `settings.theme` |

### Feature Toggles

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/features` | List all feature toggles (public — filtered by app) | ❌ | — |
| GET | `/api/v1/features/{key}` | Get single feature toggle | ❌ | — |
| PUT | `/api/v1/features/{key}` | Enable/disable feature + config | ✅ | `settings.features` |
| PUT | `/api/v1/features` | Bulk update feature toggles | ✅ | `settings.features` |
| POST | `/api/v1/features/{key}/reset` | Reset feature to default | ✅ | `settings.features` |

#### Feature Toggle Response

```json
// GET /api/v1/features?app=web
{
  "success": true,
  "data": {
    "taxes": { "enabled": true, "config": { "default_rate": 0.08, "inclusive": false } },
    "coupons": { "enabled": true, "config": { "max_per_order": 1 } },
    "reviews": { "enabled": true, "config": { "require_approval": true } },
    "wishlist": { "enabled": true, "config": {} },
    "stripe": { "enabled": true, "config": {} },
    "cod": { "enabled": true, "config": { "extra_fee": 0 } },
    "newsletter": { "enabled": true, "config": {} },
    "multi_language": { "enabled": true, "config": { "default_locale": "en", "available_locales": ["en", "ar"] } }
  }
}
```

### Localization (i18n)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/translations/{type}/{id}` | Get translations for a resource | ❌ | — |
| PUT | `/api/v1/translations/{type}/{id}` | Update translations | ✅ | Resource permission |
| GET | `/api/v1/locales` | Get available locales | ❌ | — |

#### How Localization Works

- All API responses respect the `Accept-Language` header (`en`, `ar`)
- Translatable fields: product name, description, short_description, category name, brand name, page content, banner text, etc.
- Translations stored in the `translations` table (polymorphic)
- Fallback: if translation not found → returns default locale (EN)
- Laravel middleware `SetLocale` reads `Accept-Language` and sets `app()->setLocale()`

```php
// Middleware: SetLocale
class SetLocale
{
    public function handle(Request $request, Closure $next)
    {
        $locale = $request->header('Accept-Language', config('app.locale'));
        $locale = in_array($locale, config('app.available_locales')) ? $locale : config('app.fallback_locale');
        app()->setLocale($locale);
        return $next($request);
    }
}
```

```php
// Translatable trait on models
trait Translatable
{
    public function translations(): MorphMany
    {
        return $this->morphMany(Translation::class, 'translatable');
    }

    public function translate(string $field, ?string $locale = null): string
    {
        $locale = $locale ?? app()->getLocale();
        if ($locale === config('app.fallback_locale')) {
            return $this->$field;
        }
        return $this->translations
            ->where('locale', $locale)
            ->where('field', $field)
            ->first()?->value ?? $this->$field;
    }

    public function setTranslation(string $field, string $locale, string $value): void
    {
        $this->translations()->updateOrCreate(
            ['locale' => $locale, 'field' => $field],
            ['value' => $value]
        );
    }
}
```

### Notifications

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/api/v1/notifications` | List user notifications | ✅ |
| PUT | `/api/v1/notifications/{id}/read` | Mark as read | ✅ |
| PUT | `/api/v1/notifications/read-all` | Mark all as read | ✅ |
| POST | `/api/v1/notifications/register-device` | Register FCM token | ✅ |

### Search

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|:----:|
| GET | `/api/v1/search?q={query}` | Global search | ❌ |
| GET | `/api/v1/search/suggest?q={query}` | Search suggestions/autocomplete | ❌ |

### Shipping

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/shipping/zones` | List shipping zones | ✅ | `settings.shipping` |
| POST | `/api/v1/shipping/zones` | Create shipping zone | ✅ | `settings.shipping` |
| PUT | `/api/v1/shipping/zones/{id}` | Update zone | ✅ | `settings.shipping` |
| DELETE | `/api/v1/shipping/zones/{id}` | Delete zone | ✅ | `settings.shipping` |
| POST | `/api/v1/shipping/calculate` | Calculate shipping cost | ✅ | — |

### Currencies & Exchange Rates

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/currencies` | List active currencies | ❌ | — |
| GET | `/api/v1/currencies/{code}` | Get currency details | ❌ | — |
| GET | `/api/v1/currencies/convert` | Convert amount | ❌ | — |
| GET | `/api/v1/currencies/rates` | Get current exchange rates | ❌ | — |
| POST | `/api/v1/admin/currencies` | Create currency | ✅ | `settings.currencies` |
| PUT | `/api/v1/admin/currencies/{id}` | Update currency | ✅ | `settings.currencies` |
| DELETE | `/api/v1/admin/currencies/{id}` | Delete currency | ✅ | `settings.currencies` |
| PUT | `/api/v1/admin/currencies/{id}/base` | Set as base currency | ✅ | `settings.currencies` |
| GET | `/api/v1/admin/exchange-rates` | List all exchange rates | ✅ | `settings.currencies` |
| POST | `/api/v1/admin/exchange-rates` | Create/update rate | ✅ | `settings.currencies` |
| PUT | `/api/v1/admin/exchange-rates/{id}` | Update specific rate | ✅ | `settings.currencies` |
| DELETE | `/api/v1/admin/exchange-rates/{id}` | Delete rate | ✅ | `settings.currencies` |
| GET | `/api/v1/admin/exchange-rates/history` | Rate history (chart data) | ✅ | `settings.currencies` |
| POST | `/api/v1/admin/exchange-rates/sync` | Sync rates from external API | ✅ | `settings.currencies` |
| GET | `/api/v1/admin/currency-conversions` | Conversion audit log | ✅ | `reports.financial` |

#### Public Currency Convert

```
GET /api/v1/currencies/convert?
  from=USD&
  to=SYR&
  amount=100&
  source=market              // optional: 'market' | 'central_bank' | 'best'
```

**Response:**

```json
{
  "data": {
    "from": { "code": "USD", "symbol": "$", "name": "US Dollar" },
    "to": { "code": "SYR", "symbol": "ل.س", "name": "Syrian Pound" },
    "original_amount": 100.00,
    "converted_amount": 1450000,
    "rate": 14500.00000000,
    "buy_rate": 14400.00000000,
    "sell_rate": 14600.00000000,
    "source": "market",
    "source_name": "Open Market Rate",
    "inverse_rate": 0.00006897,
    "last_updated": "2026-03-03T10:00:00Z"
  }
}
```

#### Public Rates List

```
GET /api/v1/currencies/rates?
  base=USD&                   // optional, defaults to store base currency
  targets=SYR,EUR,SAR         // optional, defaults to all active  
```

**Response:**

```json
{
  "data": {
    "base": "USD",
    "rates": {
      "SYR": {
        "rate": 14500.00000000,
        "buy_rate": 14400.00000000,
        "sell_rate": 14600.00000000,
        "sources": [
          { "source": "market", "name": "Open Market Rate", "rate": 14500.0 },
          { "source": "central_bank", "name": "Central Bank of Syria", "rate": 13000.0 }
        ]
      },
      "EUR": { "rate": 0.92000000, "sources": [...] },
      "SAR": { "rate": 3.75000000, "sources": [...] }
    },
    "last_updated": "2026-03-03T10:00:00Z"
  }
}
```

#### Exchange Rate History (Chart Data)

```
GET /api/v1/admin/exchange-rates/history?
  base=USD&
  target=SYR&
  period=30d&                 // 7d, 30d, 90d, 1y, custom
  from=2026-02-01&            // for custom period
  to=2026-03-03&
  granularity=daily           // hourly, daily, weekly
```

**Response:**

```json
{
  "data": {
    "base": "USD",
    "target": "SYR",
    "period": "30d",
    "current_rate": 14500.0,
    "min_rate": 14200.0,
    "max_rate": 14800.0,
    "avg_rate": 14450.0,
    "change_percent": 2.11,
    "points": [
      { "date": "2026-02-03", "rate": 14200.0, "buy": 14100.0, "sell": 14300.0 },
      { "date": "2026-02-04", "rate": 14250.0, "buy": 14150.0, "sell": 14350.0 },
      "..."
    ]
  }
}
```

### Reports (Dashboard)

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/reports/sales` | Sales summary | ✅ | `reports.sales` |
| GET | `/api/v1/reports/revenue` | Revenue by period | ✅ | `reports.financial` |
| GET | `/api/v1/reports/products/top` | Top selling products | ✅ | `reports.products` |
| GET | `/api/v1/reports/customers` | Customer stats | ✅ | `reports.customers` |
| GET | `/api/v1/reports/inventory` | Inventory report | ✅ | `reports.products` |
| GET | `/api/v1/reports/dashboard` | Dashboard overview stats | ✅ | `dashboard.analytics` |

### POS Endpoints

| Method | Endpoint | Description | Auth | Permission |
|--------|----------|-------------|:----:|:----------:|
| GET | `/api/v1/pos/products` | Search POS products | ✅ | `pos.sell` |
| POST | `/api/v1/pos/orders` | Create POS order | ✅ | `pos.sell` |
| GET | `/api/v1/pos/orders` | List POS orders | ✅ | `pos.sell` |
| POST | `/api/v1/pos/orders/{id}/refund` | POS refund | ✅ | `pos.refund` |
| POST | `/api/v1/pos/shifts/open` | Open shift | ✅ | `pos.shift` |
| POST | `/api/v1/pos/shifts/close` | Close shift | ✅ | `pos.shift` |
| GET | `/api/v1/pos/shifts/current` | Get current shift | ✅ | `pos.sell` |
| GET | `/api/v1/pos/reports/daily` | Daily POS report | ✅ | `pos.reports` |

### Deep Link Verification & Resolution

These endpoints enable iOS Universal Links and Android App Links so the mobile app opens automatically when users tap web URLs on their devices.

| Method | Endpoint | Description | Auth | Notes |
|--------|----------|-------------|:----:|-------|
| GET | `/.well-known/apple-app-site-association` | iOS Universal Links verification | ❌ | Served by Nginx or Laravel route; must return `application/json` with no redirect |
| GET | `/.well-known/assetlinks.json` | Android App Links verification | ❌ | Served by Nginx or Laravel route; must return `application/json` |
| GET | `/api/v1/deep-link/resolve` | Resolve a web URL to mobile route params | ❌ | Query: `?url=https://callme.sy/products/my-slug` |
| GET | `/api/v1/products/resolve` | Resolve product slug → ID | ❌ | Query: `?slug=my-product-slug` |

#### Apple App Site Association (iOS)

Served at `https://callme.sy/.well-known/apple-app-site-association`:

```json
{
  "applinks": {
    "details": [
      {
        "appIDs": ["TEAM_ID.com.callme.app"],
        "components": [
          { "/": "/products/*", "comment": "Product detail pages" },
          { "/": "/categories/*", "comment": "Category pages" },
          { "/": "/collections/*", "comment": "Collection pages" },
          { "/": "/orders/*", "comment": "Order detail pages" },
          { "/": "/cart", "comment": "Cart page" },
          { "/": "/brands/*", "comment": "Brand pages" },
          { "/": "/search", "comment": "Search page" },
          { "/": "/account/*", "comment": "Account pages" }
        ]
      }
    ]
  }
}
```

#### Android Asset Links

Served at `https://callme.sy/.well-known/assetlinks.json`:

```json
[
  {
    "relation": ["delegate_permission/common.handle_all_urls"],
    "target": {
      "namespace": "android_app",
      "package_name": "com.callme.app",
      "sha256_cert_fingerprints": [
        "AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99:AA:BB:CC:DD:EE:FF:00:11:22:33:44:55:66:77:88:99"
      ]
    }
  }
]
```

#### DeepLinkController

```php
class DeepLinkController extends Controller
{
    /**
     * Resolve a web URL to mobile-friendly route parameters.
     * Mobile app calls this when it intercepts a deep link to get IDs from slugs.
     *
     * GET /api/v1/deep-link/resolve?url=https://callme.sy/products/my-slug
     */
    public function resolve(Request $request): JsonResponse
    {
        $request->validate(['url' => 'required|url']);

        $path = parse_url($request->url, PHP_URL_PATH);
        $segments = array_values(array_filter(explode('/', $path)));

        return match (true) {
            // /products/{slug}
            str_starts_with($path, '/products/') => $this->resolveProduct($segments[1] ?? ''),
            // /categories/{slug}
            str_starts_with($path, '/categories/') => $this->resolveCategory($segments[1] ?? ''),
            // /collections/{slug}
            str_starts_with($path, '/collections/') => $this->resolveCollection($segments[1] ?? ''),
            // /orders/{number}
            str_starts_with($path, '/orders/') => $this->resolveOrder($segments[1] ?? ''),
            // /brands/{slug}
            str_starts_with($path, '/brands/') => $this->resolveResource(Brand::class, $segments[1] ?? ''),
            // Fallback
            default => response()->json([
                'success' => true,
                'data' => ['route' => 'home', 'params' => []],
            ]),
        };
    }

    /**
     * Resolve a product slug to its ID.
     *
     * GET /api/v1/products/resolve?slug=my-product-slug
     */
    public function resolveProduct(string $slug): JsonResponse
    {
        $product = Product::where('slug', $slug)
            ->select('id', 'slug', 'name', 'status')
            ->firstOrFail();

        return response()->json([
            'success' => true,
            'data' => [
                'route' => 'product_detail',
                'params' => ['id' => $product->id, 'slug' => $product->slug],
                'name' => $product->translate('name'),
            ],
        ]);
    }

    private function resolveCategory(string $slug): JsonResponse
    {
        $category = Category::where('slug', $slug)->select('id', 'slug', 'name')->firstOrFail();
        return response()->json([
            'success' => true,
            'data' => ['route' => 'category', 'params' => ['id' => $category->id, 'slug' => $category->slug]],
        ]);
    }

    private function resolveCollection(string $slug): JsonResponse
    {
        $collection = Collection::where('slug', $slug)->select('id', 'slug', 'name')->firstOrFail();
        return response()->json([
            'success' => true,
            'data' => ['route' => 'collection', 'params' => ['id' => $collection->id, 'slug' => $collection->slug]],
        ]);
    }

    private function resolveOrder(string $number): JsonResponse
    {
        $order = Order::where('order_number', $number)->select('id', 'order_number')->firstOrFail();
        return response()->json([
            'success' => true,
            'data' => ['route' => 'order_detail', 'params' => ['id' => $order->id]],
        ]);
    }

    private function resolveResource(string $modelClass, string $slug): JsonResponse
    {
        $model = $modelClass::where('slug', $slug)->select('id', 'slug', 'name')->firstOrFail();
        return response()->json([
            'success' => true,
            'data' => ['route' => Str::snake(class_basename($modelClass)), 'params' => ['id' => $model->id, 'slug' => $model->slug]],
        ]);
    }
}
```

#### Nginx Configuration (Deep Link Serving)

```nginx
# Serve deep link verification files directly (no Laravel overhead)
location = /.well-known/apple-app-site-association {
    default_type application/json;
    alias /var/www/storage/deep-links/apple-app-site-association;
    add_header Cache-Control "public, max-age=3600";
}

location = /.well-known/assetlinks.json {
    default_type application/json;
    alias /var/www/storage/deep-links/assetlinks.json;
    add_header Cache-Control "public, max-age=3600";
}
```

---

## Models & Relationships

### Entity Relationship Diagram (Simplified)

```
Category (self-referencing: parent_id)
    └── has many → Product
Brand
    └── has many → Product
Product
    ├── has many → ProductVariant
    ├── has many → ProductImage
    ├── has many → ProductSpecification
    ├── has many → Review
    ├── belongs to many → Collection (pivot: collection_products)
    ├── belongs to many → Tag (pivot: product_tags)
    └── belongs to → Category, Brand
ProductVariant
    ├── has one → Inventory
    └── has many → CartItem, OrderItem
Collection
    └── belongs to many → Product
Order
    ├── has many → OrderItem
    ├── has many → OrderStatusHistory
    ├── has one → Payment
    ├── has many → Refund
    └── belongs to → Customer, Address
Cart
    ├── has many → CartItem
    └── belongs to → Customer
Customer (linked to Auth Service user by user_id)
    ├── has many → Order
    ├── has many → Address
    ├── has many → Review
    ├── has one → Cart
    └── has many → Wishlist
Coupon
    └── has many → CouponUsage
ShippingZone
    └── has many → ShippingRate
Banner, Slider, Page, Media → standalone CMS models
Setting, ThemeConfig, AppMetadata → configuration models
PosShift
    └── has many → PosTransaction
Notification → polymorphic notifiable
```

---

## Services Layer

### Service Pattern

Every controller delegates to a service class for business logic. Controllers only handle request validation and response formatting.

```php
// Controller
class ProductController extends Controller
{
    public function __construct(
        private ProductService $productService
    ) {}

    public function index(Request $request): JsonResponse
    {
        $products = $this->productService->list($request->validated());
        return ProductResource::collection($products)->response();
    }
}

// Service
class ProductService
{
    public function list(array $filters): LengthAwarePaginator
    {
        return Product::query()
            ->when($filters['category'] ?? null, fn($q, $cat) => $q->whereCategory($cat))
            ->when($filters['brand'] ?? null, fn($q, $brand) => $q->whereBrand($brand))
            ->when($filters['search'] ?? null, fn($q, $search) => $q->search($search))
            ->when($filters['min_price'] ?? null, fn($q, $min) => $q->where('price', '>=', $min))
            ->when($filters['max_price'] ?? null, fn($q, $max) => $q->where('price', '<=', $max))
            ->with(['images', 'category', 'brand', 'variants'])
            ->paginate($filters['per_page'] ?? 20);
    }
}
```

---

## Events & Broadcasting

### Laravel Reverb Configuration

```php
// config/broadcasting.php
'reverb' => [
    'driver' => 'reverb',
    'key' => env('REVERB_APP_KEY'),
    'secret' => env('REVERB_APP_SECRET'),
    'app_id' => env('REVERB_APP_ID'),
    'options' => [
        'host' => env('REVERB_HOST', '127.0.0.1'),
        'port' => env('REVERB_PORT', 8080),
        'scheme' => env('REVERB_SCHEME', 'https'),
    ],
],
```

### Broadcast Events

```php
// OrderCreated Event
class OrderCreated implements ShouldBroadcast
{
    use Dispatchable, InteractsWithSockets, SerializesModels;

    public function __construct(public Order $order) {}

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel("orders.{$this->order->customer->user_id}"),
            new PrivateChannel("dashboard.admin"),
        ];
    }

    public function broadcastWith(): array
    {
        return [
            'order_id' => $this->order->id,
            'order_number' => $this->order->order_number,
            'total' => $this->order->total,
            'status' => $this->order->status,
            'created_at' => $this->order->created_at,
        ];
    }
}
```

### Frontend Channel Authorization

```php
// routes/channels.php
Broadcast::channel('orders.{userId}', function ($user, $userId) {
    return $user->id === $userId;
});

Broadcast::channel('dashboard.admin', function ($user) {
    return $user->hasPermission('dashboard.view');
});

Broadcast::channel('pos.{storeId}', function ($user, $storeId) {
    return $user->hasPermission('pos.sell');
});
```

---

## Queue Jobs

| Job | Queue | Description | Trigger |
|-----|-------|-------------|---------|
| `ProcessOrder` | `orders` | Process new order (inventory, payment) | Order creation |
| `SendOrderConfirmation` | `notifications` | Send confirmation email | Order confirmed |
| `SyncInventory` | `inventory` | Sync stock across channels | Stock change |
| `GenerateDailyReport` | `reports` | Generate daily sales report | Daily cron |
| `ProcessRefund` | `payments` | Process Stripe refund | Refund request |
| `SendPushNotification` | `notifications` | Send FCM push notification | Various triggers |
| `PublishNatsEvent` | `default` | Publish event to NATS | Various triggers |
| `ProcessMediaUpload` | `media` | Optimize & resize uploaded images | File upload |

### Queue Configuration

```php
// config/queue.php
'redis' => [
    'driver' => 'redis',
    'connection' => 'queue',
    'queue' => env('REDIS_QUEUE', 'default'),
    'retry_after' => 90,
    'block_for' => null,
    'after_commit' => true,
],
```

---

## Middleware

### Auth From Auth Service

```php
class AuthFromAuthService
{
    public function handle(Request $request, Closure $next)
    {
        $token = $request->bearerToken();
        
        if (!$token) {
            return response()->json([
                'success' => false,
                'message' => 'Authentication required',
                'error_code' => 'UNAUTHENTICATED'
            ], 401);
        }

        // Validate JWT using public key (no HTTP call needed)
        $payload = JWTValidator::validate($token);
        
        // Attach user to request
        $request->merge(['auth_user' => $payload]);
        
        return $next($request);
    }
}
```

### Check Permission

```php
class CheckPermission
{
    public function handle(Request $request, Closure $next, string $permission)
    {
        $user = $request->get('auth_user');
        
        if (!in_array($permission, $user['permissions'])) {
            return response()->json([
                'success' => false,
                'message' => 'You do not have permission to perform this action',
                'error_code' => 'FORBIDDEN'
            ], 403);
        }

        return $next($request);
    }
}
```

### Check Feature (Feature Toggle Middleware)

```php
class CheckFeature
{
    public function __construct(private FeatureToggleService $features) {}

    public function handle(Request $request, Closure $next, string $featureKey)
    {
        if (!$this->features->isEnabled($featureKey)) {
            return response()->json([
                'success' => false,
                'message' => 'This feature is currently disabled',
                'error_code' => 'FEATURE_DISABLED'
            ], 403);
        }

        return $next($request);
    }
}

// Usage in routes:
// Route::middleware('feature:taxes')->group(function () { ... });
// Route::middleware('feature:reviews')->group(function () { ... });
// Route::middleware('feature:coupons')->group(function () { ... });
```

### Feature Toggle Service

```php
class FeatureToggleService
{
    public function isEnabled(string $key): bool
    {
        return Cache::remember(
            "feature:{$key}",
            now()->addHours(1),
            fn () => FeatureToggle::where('key', $key)->value('is_enabled') ?? false
        );
    }

    public function getConfig(string $key): array
    {
        $feature = Cache::remember(
            "feature_config:{$key}",
            now()->addHours(1),
            fn () => FeatureToggle::where('key', $key)->first()
        );
        return $feature?->config ?? [];
    }

    public function getAll(?string $app = null): array
    {
        $features = FeatureToggle::when($app, function ($q) use ($app) {
            $q->whereJsonContains('target_apps', $app);
        })->get();

        return $features->mapWithKeys(fn ($f) => [
            $f->key => ['enabled' => $f->is_enabled, 'config' => $f->config]
        ])->toArray();
    }

    public function toggle(string $key, bool $enabled): void
    {
        FeatureToggle::where('key', $key)->update(['is_enabled' => $enabled]);
        Cache::forget("feature:{$key}");
        Cache::forget("feature_config:{$key}");
        broadcast(new FeatureToggleUpdated($key, $enabled));
    }
}
```

### CurrencyService

```php
// app/Services/CurrencyService.php

class CurrencyService
{
    /**
     * Convert amount between currencies.
     * Stores conversion log for audit trail.
     */
    public function convert(
        float $amount,
        string $from,
        string $to,
        string $source = 'market',
        ?string $orderId = null
    ): array {
        if ($from === $to) {
            return ['converted' => $amount, 'rate' => 1.0, 'source' => $source];
        }

        $rate = $this->getRate($from, $to, $source);

        $converted = $this->applyConversion($amount, $rate, $to);

        // Log the conversion for reconciliation
        CurrencyConversion::create([
            'order_id' => $orderId,
            'from_currency_id' => Currency::where('code', $from)->value('id'),
            'to_currency_id' => Currency::where('code', $to)->value('id'),
            'original_amount' => $amount,
            'converted_amount' => $converted,
            'rate_used' => $rate->rate,
            'rate_source' => $rate->source,
            'conversion_type' => $orderId ? 'order' : 'display',
        ]);

        return [
            'converted' => $converted,
            'rate' => $rate->rate,
            'buy_rate' => $rate->buy_rate,
            'sell_rate' => $rate->sell_rate,
            'source' => $rate->source,
            'source_name' => $rate->source_name,
            'inverse_rate' => $rate->rate > 0 ? round(1 / $rate->rate, 8) : 0,
        ];
    }

    /**
     * Get exchange rate with Redis caching.
     * Supports multiple sources — returns highest-priority active rate.
     */
    public function getRate(string $from, string $to, string $source = 'best'): ExchangeRate
    {
        $cacheKey = "exchange_rate:{$from}:{$to}:{$source}";

        return Cache::remember($cacheKey, 300, function () use ($from, $to, $source) {
            $query = ExchangeRate::query()
                ->whereHas('baseCurrency', fn ($q) => $q->where('code', $from))
                ->whereHas('targetCurrency', fn ($q) => $q->where('code', $to))
                ->where('is_active', true)
                ->where(function ($q) {
                    $q->whereNull('valid_until')
                      ->orWhere('valid_until', '>', now());
                });

            if ($source !== 'best') {
                $query->where('source', $source);
            }

            return $query->orderByDesc('priority')->firstOrFail();
        });
    }

    /**
     * Get all rates for a base currency.
     */
    public function getAllRates(string $base = null): array
    {
        $base ??= $this->getBaseCurrency()->code;

        return Cache::remember("exchange_rates:all:{$base}", 300, function () use ($base) {
            return ExchangeRate::with(['baseCurrency', 'targetCurrency'])
                ->whereHas('baseCurrency', fn ($q) => $q->where('code', $base))
                ->where('is_active', true)
                ->orderByDesc('priority')
                ->get()
                ->groupBy('targetCurrency.code')
                ->map(fn ($rates) => [
                    'rate' => $rates->first()->rate,
                    'buy_rate' => $rates->first()->buy_rate,
                    'sell_rate' => $rates->first()->sell_rate,
                    'sources' => $rates->map(fn ($r) => [
                        'source' => $r->source,
                        'name' => $r->source_name,
                        'rate' => $r->rate,
                    ])->values(),
                ])
                ->toArray();
        });
    }

    /**
     * Record rate snapshot for history/charts.
     * Called by scheduled job every hour.
     */
    public function recordRateSnapshot(): void
    {
        $activeRates = ExchangeRate::where('is_active', true)->get();

        foreach ($activeRates as $rate) {
            ExchangeRateHistory::create([
                'base_currency_id' => $rate->base_currency_id,
                'target_currency_id' => $rate->target_currency_id,
                'rate' => $rate->rate,
                'buy_rate' => $rate->buy_rate,
                'sell_rate' => $rate->sell_rate,
                'source' => $rate->source,
            ]);
        }
    }

    /**
     * Get rate history for charting.
     */
    public function getRateHistory(
        string $base,
        string $target,
        string $period = '30d',
        string $granularity = 'daily'
    ): array {
        $from = match($period) {
            '7d' => now()->subDays(7),
            '30d' => now()->subDays(30),
            '90d' => now()->subDays(90),
            '1y' => now()->subYear(),
            default => now()->subDays(30),
        };

        $points = ExchangeRateHistory::query()
            ->whereHas('baseCurrency', fn ($q) => $q->where('code', $base))
            ->whereHas('targetCurrency', fn ($q) => $q->where('code', $target))
            ->where('recorded_at', '>=', $from)
            ->orderBy('recorded_at')
            ->get();

        $stats = [
            'current_rate' => $points->last()?->rate,
            'min_rate' => $points->min('rate'),
            'max_rate' => $points->max('rate'),
            'avg_rate' => round($points->avg('rate'), 4),
            'change_percent' => $this->calcChangePercent($points),
        ];

        return array_merge($stats, ['points' => $points->toArray()]);
    }

    /**
     * Get the store's base currency.
     */
    public function getBaseCurrency(): Currency
    {
        return Cache::rememberForever('base_currency', fn () =>
            Currency::where('is_base', true)->firstOrFail()
        );
    }

    /**
     * Apply conversion with correct rounding per target currency.
     */
    private function applyConversion(float $amount, ExchangeRate $rate, string $toCurrency): float
    {
        $currency = Currency::where('code', $toCurrency)->first();
        $converted = $amount * $rate->rate;

        return round($converted, $currency->decimal_digits);
    }

    private function calcChangePercent($points): float
    {
        if ($points->count() < 2) return 0;
        $first = $points->first()->rate;
        $last = $points->last()->rate;
        return $first > 0 ? round((($last - $first) / $first) * 100, 2) : 0;
    }
}
```

---

## Error Handling

### Standardized Error Codes

| Error Code | HTTP Status | Description |
|------------|:-----------:|-------------|
| `VALIDATION_ERROR` | 422 | Input validation failed |
| `UNAUTHENTICATED` | 401 | Missing or invalid auth token |
| `FORBIDDEN` | 403 | Insufficient permissions |
| `NOT_FOUND` | 404 | Resource not found |
| `CONFLICT` | 409 | Resource conflict (duplicate) |
| `UNPROCESSABLE` | 422 | Business rule violation |
| `PAYMENT_FAILED` | 402 | Payment processing error |
| `RATE_LIMITED` | 429 | Too many requests |
| `INTERNAL_ERROR` | 500 | Server error |
| `SERVICE_UNAVAILABLE` | 503 | Dependency unavailable |
| `OUT_OF_STOCK` | 422 | Insufficient inventory |
| `FEATURE_DISABLED` | 403 | Feature is turned off via toggle |
| `COUPON_INVALID` | 422 | Coupon not applicable |
| `ORDER_NOT_CANCELLABLE` | 422 | Order cannot be cancelled |

### Error Handler

```php
class Handler extends ExceptionHandler
{
    public function render($request, Throwable $e)
    {
        if ($request->expectsJson()) {
            return $this->handleApiException($request, $e);
        }
        return parent::render($request, $e);
    }

    private function handleApiException($request, Throwable $e): JsonResponse
    {
        $response = [
            'success' => false,
            'message' => 'An error occurred',
            'error_code' => 'INTERNAL_ERROR',
            'timestamp' => now()->toISOString(),
        ];

        if ($e instanceof ValidationException) {
            $response['message'] = 'Validation failed';
            $response['error_code'] = 'VALIDATION_ERROR';
            $response['errors'] = $e->errors();
            return response()->json($response, 422);
        }

        if ($e instanceof ModelNotFoundException) {
            $response['message'] = 'Resource not found';
            $response['error_code'] = 'NOT_FOUND';
            return response()->json($response, 404);
        }

        // ... more exception types

        if (app()->environment('production')) {
            $response['message'] = 'Something went wrong. Please try again later.';
        } else {
            $response['message'] = $e->getMessage();
            $response['trace'] = $e->getTrace();
        }

        return response()->json($response, 500);
    }
}
```

---

## Configuration

### Environment Variables (.env.example)

```env
# App
APP_NAME="Call Me API"
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8080

# Database
DB_CONNECTION=pgsql
DB_HOST=postgres-main
DB_PORT=5433
DB_DATABASE=callme
DB_USERNAME=callme
DB_PASSWORD=secret

# Redis
REDIS_HOST=redis
REDIS_PORT=6379
REDIS_PASSWORD=null
REDIS_CACHE_DB=0
REDIS_SESSION_DB=1
REDIS_QUEUE_DB=2

# Queue
QUEUE_CONNECTION=redis

# Broadcasting (Reverb)
BROADCAST_CONNECTION=reverb
REVERB_APP_ID=callme
REVERB_APP_KEY=callme-key
REVERB_APP_SECRET=callme-secret
REVERB_HOST=0.0.0.0
REVERB_PORT=8085
REVERB_SCHEME=http

# Auth Service
AUTH_SERVICE_URL=http://callme-auth:8000
AUTH_SERVICE_API_KEY=internal-api-key
AUTH_JWT_PUBLIC_KEY=path/to/public.pem

# Stripe
STRIPE_KEY=pk_test_...
STRIPE_SECRET=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Firebase (FCM)
FCM_SERVER_KEY=your-fcm-key
FCM_PROJECT_ID=your-project-id

# NATS
NATS_URL=nats://nats:4222

# Storage
FILESYSTEM_DISK=local
MEDIA_MAX_SIZE=10240

# Cors
CORS_ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001,http://localhost:3002
```

### Laravel Packages (composer.json)

| Package | Purpose |
|---------|---------|
| `laravel/reverb` | WebSocket server |
| `laravel/sanctum` | API auth (backup/internal) |
| `stripe/stripe-php` | Stripe payments |
| `intervention/image` | Image processing |
| `spatie/laravel-permission` | Roles/permissions (optional, we use auth service) |
| `spatie/laravel-medialibrary` | Media management |
| `spatie/laravel-data` | DTOs |
| `spatie/laravel-query-builder` | Advanced query filtering |
| `barryvdh/laravel-dompdf` | Invoice PDF generation |
| `kreait/laravel-firebase` | Firebase Admin SDK (FCM) |
| `repat/laravel-nats` | NATS client |
| `phpunit/phpunit` | Testing |
| `pestphp/pest` | Testing (BDD-style) |

---

## Implementation Tasks

### Phase 1: Foundation (Priority: Critical)

- [ ] **Create Laravel 12 project** — `laravel new callme-api --database=pgsql`; confirm PHP 8.3+
- [ ] **Database connection** — configure `config/database.php` for PostgreSQL on port 5433 with `callme` database; create `DatabaseSeeder`, `SchemalessTest` to verify connection
- [ ] **Redis connections** — configure three Redis databases in `config/database.php`: `cache` (db 0), `session` (db 1), `queue` (db 2); set `CACHE_STORE=redis`, `SESSION_DRIVER=redis`, `QUEUE_CONNECTION=redis`
- [ ] **JWT validation middleware (`AuthFromAuthService`)** — validate RS256 JWT using the Go auth service's public key (`AUTH_JWT_PUBLIC_KEY` .env); extract `user_id`, `email`, `permissions[]` from payload; attach to `$request`; return 401 with `UNAUTHENTICATED` error code on failure; register in `bootstrap/app.php`
- [ ] **Permission middleware (`CheckPermission`)** — accept permission string via route middleware parameter; compare against `$request->auth_user['permissions']`; return 403 `FORBIDDEN` on mismatch; support `|` for OR logic (`CheckPermission:orders.view|orders.manage`)
- [ ] **Standardized JSON error handler** — extend `Handler`; map `ValidationException` → 422 `VALIDATION_ERROR` with field errors, `ModelNotFoundException` → 404 `NOT_FOUND`, `AuthenticationException` → 401, `AuthorizationException` → 403, `ThrottleRequestsException` → 429 `RATE_LIMITED`; include `timestamp` and `request_id` in every error response; hide stack traces in production
- [ ] **API response trait (`ApiResponse`)** — helper methods `success($data, $status = 200)`, `error($message, $code, $status)`, `paginated($paginator)` that wrap every response in `{ success, data, message, meta?, links? }` envelope
- [ ] **Base controller** — `App\Http\Controllers\Controller` uses `ApiResponse` trait; all controllers extend it
- [ ] **CORS configuration** — `config/cors.php`: allow origins `localhost:3000,3001,3002` and production domains; allow `Authorization`, `Accept-Language`, `X-Currency` headers; allow credentials
- [ ] **Docker setup** — `Dockerfile` (PHP 8.3-fpm + Nginx + Composer + extensions: pgsql, redis, gd, intl, bcmath); `docker-compose.yml` service `callme-api` on port 8080; health check endpoint `GET /api/health`
- [ ] **Environment variables** — create `.env.example` with all variables documented (DB, Redis, Reverb, Stripe, FCM, NATS, Auth, CORS); create `.env.testing` for test database
- [ ] **Pest testing setup** — `composer require pestphp/pest --dev`; configure `phpunit.xml` with `:memory:` SQLite for speed or separate PG test database; create `tests/Pest.php` with `uses(RefreshDatabase::class)` globally; create `TestCase` helper trait `actingAsUser($permissions = [])` that forges a valid JWT
- [ ] **All database migrations** — create migrations in order respecting foreign keys: `currencies`, `categories`, `brands`, `tags`, `products`, `product_variants`, `product_images`, `product_specifications`, `product_tags`, `collections`, `collection_products`, `customers`, `addresses`, `carts`, `cart_items`, `orders`, `order_items`, `order_status_histories`, `payments`, `refunds`, `coupons`, `coupon_usages`, `reviews`, `wishlists`, `inventory`, `inventory_movements`, `banners`, `sliders`, `slider_items`, `pages`, `page_blocks`, `media`, `settings`, `theme_configs`, `app_metadata`, `feature_toggles`, `translations`, `exchange_rates`, `exchange_rate_histories`, `currency_conversions`, `pos_shifts`, `pos_transactions`, `notifications`, `shipping_zones`, `shipping_rates`
- [ ] **Model factories** — create a factory for every model with realistic fake data (use `fake()->ar_SA` for Arabic content); products get 3 variants, 2 images; orders get 2–5 items
- [ ] **Run & verify migrations** — `php artisan migrate:fresh --seed` must complete cleanly; `php artisan migrate:rollback` for each migration individually must succeed
- [ ] **Initial seeders** — `CategorySeeder` (10 categories, 3 levels deep), `BrandSeeder` (5 brands), `SettingsSeeder` (default store settings, theme, metadata), `CurrencySeeder` (USD, SYR, EUR, SAR, AED, TRY with default exchange rates), `FeatureToggleSeeder` (all feature keys with defaults)

**Tests:**
- [ ] **Unit — JWT validation:** test valid token returns correct payload; expired token returns 401; malformed token returns 401; missing token returns 401
- [ ] **Unit — Permission middleware:** test user with correct permission passes; user missing permission gets 403; `|` OR logic allows any matching permission
- [ ] **Unit — API response trait:** test `success()` envelope shape; `error()` includes `error_code` and `timestamp`; `paginated()` includes `meta.current_page`, `meta.total`, `links`
- [ ] **Feature — Health check:** `GET /api/health` returns 200 with `{ status: 'ok', version, timestamp }`
- [ ] **Feature — Error handler:** `POST /api/v1/nonexistent` returns 404 JSON; trigger `ValidationException` returns 422 with field errors; trigger `ModelNotFoundException` returns 404 `NOT_FOUND`
- [ ] **Feature — CORS:** OPTIONS preflight returns correct headers; cross-origin request from allowed origin succeeds; disallowed origin is rejected
- [ ] **Migration integrity:** run `migrate:fresh` then `migrate:rollback` (full) without errors; verify all tables exist via `Schema::hasTable()` assertions

### Phase 2: Product Catalog

- [ ] **Product model** — fillable: `name`, `slug`, `description`, `short_description`, `price`, `compare_at_price`, `cost`, `sku`, `barcode`, `status` (enum: draft/active/archived), `is_featured`, `category_id`, `brand_id`, `weight`, `meta_title`, `meta_description`; uses `Translatable` trait for `name`, `description`, `short_description`, `meta_title`, `meta_description`; casts: `price` → decimal, `status` → enum; scopes: `active()`, `featured()`, `search($term)`; relationships: `category`, `brand`, `variants`, `images`, `specifications`, `reviews`, `collections`, `tags`
- [ ] **ProductVariant model** — `product_id`, `name`, `sku`, `price`, `compare_at_price`, `cost`, `weight`, `option1_name`, `option1_value`, `option2_name`, `option2_value`, `is_active`; unique constraint on `sku`
- [ ] **ProductImage model** — `product_id`, `url`, `alt`, `position` (sortable), `is_primary`
- [ ] **ProductSpecification model** — `product_id`, `key`, `value`; uses `Translatable` for `key`, `value`
- [ ] **Category model** — self-referencing `parent_id`; `name`, `slug`, `description`, `image`, `position`, `is_active`; uses `Translatable`; scopes: `root()`, `active()`; methods: `children()`, `parent()`, `ancestors()`, `descendants()`; recursive tree building via `getTree()` static method
- [ ] **Brand model** — `name`, `slug`, `logo`, `description`, `is_active`; uses `Translatable` for `name`, `description`
- [ ] **Tag model** — `name`, `slug`; pivot `product_tags` (`product_id`, `tag_id`)
- [ ] **Collection model** — `name`, `slug`, `description`, `image`, `type` (manual/automated), `rules` (JSON for automated), `is_active`; uses `Translatable`; pivot `collection_products`
- [ ] **ProductService** — `list(array $filters)`: pagination with category, brand, price range, search, status, featured, tags, collection filters via `spatie/laravel-query-builder`; `show(int $id)`: eager load `variants`, `images`, `specifications`, `category`, `brand`, `reviews`; `create(array $data)`: create product + variants + images in transaction; `update(int $id, array $data)`: sync variants, images; `delete(int $id)`: soft-delete check for open orders; `import(UploadedFile $file)`: CSV import via queued job; `export(array $filters)`: CSV export
- [ ] **ProductController** — `index` (paginated, filterable), `show`, `store`, `update`, `destroy`; admin routes: `POST /import`, `GET /export`; public routes: `GET /api/v1/products` (active only), `GET /api/v1/products/{slug}`
- [ ] **CategoryController** — `index` (flat + `?tree=true` for nested), `show` (with product count), `store`, `update`, `destroy` (prevent if has products without `?force=true`)
- [ ] **BrandController** — standard CRUD
- [ ] **CollectionController** — CRUD + `POST /{id}/products` (add products), `DELETE /{id}/products` (remove products)
- [ ] **API Resources** — `ProductResource`, `ProductListResource` (lightweight for lists), `ProductVariantResource`, `CategoryResource`, `BrandResource`, `CollectionResource`; all use `translate()` for translatable fields
- [ ] **Form Requests** — `StoreProductRequest`, `UpdateProductRequest` (slug unique excluding self), `StoreCategoryRequest`, `StoreBrandRequest`; all validate nested arrays for variants/images
- [ ] **Image upload** — accept multipart; store via `Storage::disk('public')`; create thumbnails (150×150, 400×400, 800×800) via `intervention/image` in queued `ProcessMediaUpload` job
- [ ] **Search with autocomplete** — `GET /api/v1/search?q=term&type=products,categories` using full-text search with `tsvector` PostgreSQL column or `ILIKE` fallback; return max 10 suggestions

**Tests:**
- [ ] **Unit — ProductService:** `list()` filters by category, brand, price range correctly; `create()` persists product with variants and images; `update()` syncs variants; `delete()` soft-deletes; `import()` creates products from CSV
- [ ] **Unit — Category tree:** `getTree()` returns correct nested structure; `ancestors()` returns path to root; `descendants()` returns all children recursively
- [ ] **Feature — Product CRUD (admin):** `POST /products` with valid data → 201; missing required fields → 422; duplicate SKU → 422; `PUT /products/{id}` updates correctly; `DELETE /products/{id}` → 200; non-existent → 404
- [ ] **Feature — Product list (public):** only active products returned; pagination meta correct; filter by `?category=`, `?brand=`, `?min_price=`, `?max_price=` works; `?search=` performs text search; sorting (`?sort=price`, `?sort=-created_at`) works
- [ ] **Feature — Category CRUD:** create nested category; `?tree=true` returns nested JSON; delete category with products returns 409 (or reassigns)
- [ ] **Feature — Brand CRUD:** standard CRUD assertions; slug auto-generation from name
- [ ] **Feature — Collection:** add/remove products; automated collection rules filter correctly
- [ ] **Feature — Image upload:** multipart upload creates thumbnails; invalid file type returns 422; position ordering preserved
- [ ] **Feature — Search:** autocomplete returns matching products and categories; empty query returns empty array; query with special characters handled safely

### Phase 3: Cart & Checkout

- [ ] **Cart model** — `user_id` (nullable for guests), `session_id` (for guest carts), `currency_code`; unique constraint on `user_id` (non-null); relationships: `items`, `customer`
- [ ] **CartItem model** — `cart_id`, `product_variant_id`, `quantity`, `unit_price`, `total_price`; relationship: `variant.product`
- [ ] **CartService** — `getOrCreate($userId, $sessionId)`: find existing cart or create new; `addItem($cart, $variantId, $qty)`: validate stock availability, update quantity if already in cart; `updateItem($cart, $itemId, $qty)`: validate stock; `removeItem($cart, $itemId)`; `clear($cart)`; `mergeCarts($guestSessionId, $userId)`: merge guest cart into user cart on login; `getCartTotal($cart)`: sum items + shipping + tax - discounts with currency conversion
- [ ] **CartController** — `GET /cart` (get current cart), `POST /cart/items` (add), `PUT /cart/items/{id}` (update qty), `DELETE /cart/items/{id}` (remove), `DELETE /cart` (clear); guest carts identified by `X-Session-ID` header
- [ ] **Address model** — `user_id`, `label` (home/work/other), `first_name`, `last_name`, `phone`, `street`, `street2`, `city`, `state`, `country`, `postal_code`, `is_default`, `lat`, `lng`
- [ ] **AddressController** — CRUD + `PUT /{id}/default` (set as default)
- [ ] **Coupon model** — `code` (unique), `type` (percentage/fixed), `value`, `min_order_amount`, `max_discount_amount`, `usage_limit`, `per_user_limit`, `starts_at`, `expires_at`, `is_active`, `applicable_products` (JSON), `applicable_categories` (JSON)
- [ ] **CouponService** — `validate($code, $cart, $userId)`: check active, not expired, within usage limits, meets minimum order, applicable to cart items; return discount amount; `apply($coupon, $order)`: create `CouponUsage` record; `calculateDiscount($coupon, $cartTotal)`: apply percentage or fixed
- [ ] **CouponController** — `POST /coupons/validate` (check + preview discount), admin CRUD behind `feature:coupons` middleware
- [ ] **Shipping models** — `ShippingZone` (`name`, `countries[]`, `cities[]`), `ShippingRate` (`zone_id`, `method`, `min_weight`, `max_weight`, `min_order`, `price`)
- [ ] **ShippingService** — `calculateRate($address, $cartWeight, $cartTotal)`: find matching zone → get cheapest qualifying rate; `getAvailableMethods($address, $cart)`
- [ ] **TaxService** — behind `feature:taxes` middleware; `calculateTax($items, $address)`: configurable tax rates per zone; return tax breakdown
- [ ] **CheckoutController** — `POST /checkout`: validate cart not empty → validate address → calculate shipping → apply coupon → calculate tax → create order in transaction → clear cart → dispatch `OrderCreated` event → return order; all steps atomic with DB transaction

**Tests:**
- [ ] **Unit — CartService:** `addItem` increases quantity for duplicate variant; `addItem` fails for out-of-stock variant (422); `mergeCarts` combines guest items with user cart; `getCartTotal` calculates correctly
- [ ] **Unit — CouponService:** valid coupon returns discount; expired coupon fails; usage limit enforced; min order amount enforced; per-user limit checked; percentage capped by `max_discount_amount`
- [ ] **Unit — ShippingService:** matching zone returns correct rate; no matching zone returns error; weight-based rate selection correct
- [ ] **Feature — Cart CRUD:** add item → 201; add same variant again increases qty; update qty to 0 removes item; clear empties cart; guest cart uses session ID
- [ ] **Feature — Checkout flow:** full checkout with valid cart → creates order + clears cart; checkout with empty cart → 422; checkout with out-of-stock item → 422; checkout with invalid coupon → 422; checkout with no address → 422
- [ ] **Feature — Address CRUD:** create address → 201; set default address updates others; delete non-default address succeeds
- [ ] **Feature — Guest cart merge:** guest adds items → logs in → guest cart merged into user cart

### Phase 4: Orders & Payments

- [ ] **Order model** — `order_number` (auto-generated: `CM-{YYYYMMDD}-{SEQ}`), `user_id`, `status` (enum: pending/confirmed/processing/shipped/delivered/cancelled/refunded), `subtotal`, `shipping_cost`, `tax_amount`, `discount_amount`, `total`, `currency_code`, `converted_total` (base currency amount), `exchange_rate_used`, `shipping_address_id`, `billing_address_id`, `notes`, `payment_method`, `coupon_id`; relationships: `items`, `statusHistory`, `payment`, `refunds`, `customer`, `coupon`
- [ ] **OrderItem model** — `order_id`, `product_variant_id`, `product_name`, `variant_name`, `sku`, `quantity`, `unit_price`, `total_price`; snapshot product data at order time (denormalized)
- [ ] **OrderStatusHistory model** — `order_id`, `from_status`, `to_status`, `changed_by_user_id`, `note`; auto-created on status transitions
- [ ] **OrderService** — `create($data)`: generate order number, create items (snapshot prices), deduct inventory, record currency conversion via `CurrencyService`, dispatch `OrderCreated` event; `updateStatus($order, $newStatus, $userId, $note)`: validate transition (defined state machine: pending→confirmed→processing→shipped→delivered; pending→cancelled; delivered→refunded), create history record, broadcast `OrderStatusChanged`; `cancel($order, $reason)`: validate cancellable, restore inventory, refund payment if paid; `getByUser($userId, $filters)`: list user orders with filtering/pagination; `getForAdmin($filters)`: list all orders with advanced filters (date range, status, customer, total range)
- [ ] **OrderController** — public: `GET /orders` (user's orders), `GET /orders/{id}`, `POST /orders/{id}/cancel`; admin: `GET /admin/orders`, `GET /admin/orders/{id}`, `PUT /admin/orders/{id}/status`, `GET /admin/orders/{id}/timeline`
- [ ] **StripeService** — `createPaymentIntent($order)`: create Stripe PaymentIntent with `amount`, `currency`, `metadata` (order_number); `confirmPayment($order, $paymentIntentId)`: verify status, update order payment; `handleWebhook($payload, $signature)`: verify signature, handle `payment_intent.succeeded`, `payment_intent.payment_failed`, `charge.refunded`; behind `feature:stripe` middleware
- [ ] **COD handling** — behind `feature:cod` middleware; `PaymentService::processCOD($order)`: create Payment record with status `pending`, no external calls
- [ ] **Payment model** — `order_id`, `method` (stripe/cod), `status` (pending/completed/failed/refunded), `amount`, `currency`, `stripe_payment_intent_id`, `stripe_charge_id`, `paid_at`
- [ ] **Refund model** — `order_id`, `payment_id`, `amount`, `reason`, `status` (pending/processed/failed), `stripe_refund_id`, `processed_at`
- [ ] **RefundService** — `create($order, $amount, $reason)`: validate refund amount ≤ paid amount; if Stripe, dispatch `ProcessRefund` job; if COD, mark immediately as processed; create refund record; `processStripeRefund($refund)`: call Stripe Refund API, update status
- [ ] **Order status transitions** — define allowed transitions in `OrderStateMachine` value object; `canTransition($from, $to)` method; used in `OrderService::updateStatus()` and `OrderPolicy::updateStatus()`
- [ ] **Invoice PDF generation** — `InvoiceService::generate($order)`: use `barryvdh/laravel-dompdf` with Blade template; store in `storage/invoices/`; return download URL; support AR/EN layouts; `GET /orders/{id}/invoice`
- [ ] **Order events** — `OrderCreated`: broadcast to user channel + admin dashboard; `OrderStatusChanged`: broadcast + push notification + email; `RefundProcessed`: broadcast + email

**Tests:**
- [ ] **Unit — OrderService:** `create()` deducts inventory, fires `OrderCreated`, generates correct order number; `updateStatus()` validates transitions (confirmed→shipped OK, confirmed→delivered fails); `cancel()` restores inventory
- [ ] **Unit — OrderStateMachine:** all valid transitions pass; all invalid transitions fail; covers every status enum value
- [ ] **Unit — StripeService:** `createPaymentIntent` calls Stripe with correct params (use Stripe mock); webhook signature verification passes/fails correctly
- [ ] **Unit — RefundService:** partial refund creates correct amount; full refund matches paid total; over-refund returns error
- [ ] **Feature — Order creation:** checkout → order created → Stripe intent returned → webhook confirms → order status = confirmed; COD checkout → order status = pending
- [ ] **Feature — Order lifecycle:** create → confirm → process → ship → deliver; verify `status_history` has all transitions; verify broadcasts sent (use `Event::fake()`)
- [ ] **Feature — Cancel order:** cancel pending order → inventory restored → status = cancelled; cancel confirmed order with payment → refund initiated; cancel shipped order → 422
- [ ] **Feature — Webhook handling:** valid `payment_intent.succeeded` → order confirmed + payment updated; invalid signature → 400; duplicate `payment_intent.succeeded` → idempotent (no error, no duplicate records)
- [ ] **Feature — Invoice PDF:** `GET /orders/{id}/invoice` returns 200 with PDF content-type; invoice contains correct order data
- [ ] **Feature — Admin order management:** list with filters (status, date range); update status with note; timeline endpoint returns chronological history

### Phase 5: Real-Time & Notifications

- [ ] **Install Laravel Reverb** — `composer require laravel/reverb`; configure `config/broadcasting.php` with `reverb` driver; set `BROADCAST_CONNECTION=reverb`; `REVERB_HOST`, `REVERB_PORT`, `REVERB_APP_KEY/SECRET/ID` in `.env`
- [ ] **Broadcast events** — `OrderCreated` (channels: `orders.{userId}`, `dashboard.admin`), `OrderStatusChanged` (same channels), `InventoryUpdated` (channel: `dashboard.admin`), `NewReview` (channel: `dashboard.admin`), `FeatureToggleUpdated` (channels: `features.dashboard`, `features.web`, `features.mobile`, `features.pos`), `ExchangeRateUpdated` (channels: `currencies.public`, `dashboard.admin`); all implement `ShouldBroadcast`, include `broadcastWith()` returning minimal payload
- [ ] **Channel authorization** — `routes/channels.php`: `orders.{userId}` → user ID matches; `dashboard.admin` → user has `dashboard.view`; `pos.{storeId}` → user has `pos.sell`; `currencies.public` → public channel (no auth); `features.*` → app-specific logic
- [ ] **FCM integration** — install `kreait/laravel-firebase`; `PushNotificationService::send($userId, $title, $body, $data)`: look up user's FCM tokens, send via Firebase Admin SDK; `sendToTopic($topic, $title, $body, $data)` for broadcast notifications; handle token refresh and invalid token cleanup
- [ ] **NotificationService** — `notify($userId, $type, $data)`: create database notification + send push + send email (based on user preferences); `markAsRead($notificationId)`; `getUnread($userId)`; `markAllRead($userId)`
- [ ] **In-app notifications** — use Laravel's `DatabaseNotification`; `NotificationController`: `GET /notifications` (paginated), `PUT /notifications/{id}/read`, `POST /notifications/mark-all-read`, `GET /notifications/unread-count`
- [ ] **Email notifications** — `OrderConfirmationMail`, `OrderStatusMail`, `WelcomeMail`, `PasswordResetMail`; Blade templates with AR/EN variants; queue all emails on `notifications` queue
- [ ] **NATS event publishing** — `PublishNatsEvent` job: publish events to NATS subjects for inter-service communication (e.g., `callme.orders.created`, `callme.inventory.updated`); used for POS sync, analytics pipeline, auth service sync

**Tests:**
- [ ] **Unit — PushNotificationService:** `send()` calls Firebase with correct payload; invalid token triggers cleanup; `sendToTopic()` uses correct topic path
- [ ] **Unit — NotificationService:** `notify()` creates database record + dispatches push job + dispatches email job
- [ ] **Feature — Broadcasting:** `OrderCreated` event broadcasting verified with `Event::fake()` + `Broadcast::assertPushed()`; channel auth returns 200 for authorized user, 403 for unauthorized
- [ ] **Feature — NotificationController:** `GET /notifications` returns paginated list; `PUT /{id}/read` marks as read; `unread-count` returns correct number; `mark-all-read` updates all
- [ ] **Feature — Email:** `OrderConfirmationMail` renders correctly with AR and EN locales; email is queued (not sent synchronously)
- [ ] **Feature — Webhook integration test:** simulate order creation → verify broadcast dispatched, push notification queued, email queued, NATS event published

### Phase 6: CMS & Content

- [ ] **Banner model** — `title`, `subtitle`, `image`, `link`, `position`, `is_active`, `starts_at`, `ends_at`; uses `Translatable` for `title`, `subtitle`; scope `active()`: is_active + within date range
- [ ] **BannerController** — admin CRUD + `PUT /banners/reorder` (bulk position update); public `GET /banners` (active only, ordered by position)
- [ ] **Slider model** — `name`, `is_active`; `SliderItem` model: `slider_id`, `title`, `subtitle`, `image`, `link`, `position`; uses `Translatable`
- [ ] **SliderController** — admin CRUD for sliders + items; public `GET /sliders/{id}` with items
- [ ] **Page model** — `title`, `slug`, `status` (draft/published), `meta_title`, `meta_description`; uses `Translatable`; `PageBlock` model: `page_id`, `type` (text/image/html/video), `content` (JSON), `position`
- [ ] **PageController** — admin CRUD with block management; public `GET /pages/{slug}` (published only, with blocks)
- [ ] **Landing page endpoint** — `GET /api/v1/landing`: aggregate banners, featured products, new arrivals, sliders, collections in one response; cache for 5 minutes; invalidate on relevant changes
- [ ] **MediaController** — `POST /media/upload` (multipart upload with type validation: image/jpeg,png,webp, max 10MB), `GET /media` (paginated library), `DELETE /media/{id}` (delete file + database record); organize files by date: `uploads/2026/02/filename.webp`
- [ ] **ProcessMediaUpload job** — queued on `media` queue: use `intervention/image` to create responsive sizes (thumbnail 150px, small 400px, medium 800px, large 1200px + original); convert to WebP; store all sizes; update media record with URLs

**Tests:**
- [ ] **Unit — Landing page:** aggregation returns correct structure; cache invalidation works on banner/product change
- [ ] **Unit — ProcessMediaUpload job:** creates all sizes; converts to WebP; stores files; updates media record
- [ ] **Feature — Banner CRUD:** create banner → 201; reorder updates positions; public endpoint returns only active banners within date range; expired banner excluded
- [ ] **Feature — Slider CRUD:** create slider with items; reorder items; public endpoint returns items in order
- [ ] **Feature — Page CRUD:** create page with blocks; publish page; `GET /pages/{slug}` returns published page with blocks; draft page returns 404 on public endpoint
- [ ] **Feature — Media upload:** upload valid image → 201 + URLs for all sizes; upload invalid type → 422; upload over size limit → 422; delete media removes all size files
- [ ] **Feature — Landing page endpoint:** returns banners, featured products, new arrivals, sliders; response cached; response includes correct data structure

### Phase 7: Theme & Settings

- [ ] **Setting model** — `key` (unique), `value` (JSON), `group` (general/store/shipping/tax/email/seo), `type` (string/boolean/number/json/image); `SettingsService` with `get($key, $default)`, `set($key, $value)`, `getGroup($group)`, `getBulk($keys[])`; cache all settings in Redis indefinitely; invalidate on update
- [ ] **SettingController** — `GET /settings` (grouped by group), `GET /settings/{key}`, `PUT /settings` (bulk update: `{ settings: [{key, value}, ...] }`); admin only; public `GET /api/v1/settings/public` returns whitelisted keys (store name, description, logo, social links, contact info, timezone, default locale, default currency)
- [ ] **ThemeConfig model** — `app` (web/dashboard/pos), `key`, `value`; `ThemeService` with `getForApp($app)`, `update($app, $configs[])`, `reset($app)`
- [ ] **ThemeController** — `GET /theme/{app}`, `PUT /theme/{app}` (bulk update), `POST /theme/{app}/reset` (restore defaults); public `GET /api/v1/theme/{app}` for client apps
- [ ] **AppMetadata model** — `app` (web/dashboard/pos/mobile), `metadata` (JSON: app name, icon URLs, theme colors, favicon URL, SEO defaults, social sharing image); `GET /api/v1/apps/{app}/metadata`
- [ ] **Settings seeder** — default settings: store name "Call Me", description, default currency USD, default locale en, timezone UTC, tax enabled, shipping zones, email templates; default theme configs for each app; default app metadata

**Tests:**
- [ ] **Unit — SettingsService:** `get()` returns cached value; `set()` updates and invalidates cache; `getGroup()` returns all settings for group; `getBulk()` returns multiple settings
- [ ] **Feature — Settings CRUD:** bulk update → all values persisted; public endpoint returns only whitelisted keys; non-admin request → 403
- [ ] **Feature — Theme:** get theme for app returns correct configs; update theme persists; reset restores defaults; different apps have isolated configs
- [ ] **Feature — AppMetadata:** get metadata returns correct structure per app; update metadata persists; defaults seeded correctly

### Phase 7.5: Feature Toggles

- [ ] **FeatureToggle model** — `key` (unique), `name`, `description`, `is_enabled` (boolean, default false), `config` (JSON, nullable), `target_apps` (JSON array: which apps this applies to, e.g. `["web","mobile","pos","dashboard"]`), `created_at`, `updated_at`
- [ ] **FeatureToggleService** — `isEnabled($key)`: check Redis cache first (`feature:{key}`, TTL 1 hour), fallback to DB; `getConfig($key)`: return config JSON for a toggle; `toggle($key, $enabled)`: update DB, clear cache, broadcast `FeatureToggleUpdated`; `getAll($app?)`: return all toggles optionally filtered by target app
- [ ] **FeatureToggleController** — `GET /api/v1/features` (list all, filterable by `?app=web`), `GET /api/v1/features/{key}` (single toggle), `PUT /api/v1/features/{key}` (toggle on/off + optional config update), `PUT /api/v1/features/bulk` (bulk update multiple toggles), `POST /api/v1/features/{key}/reset` (reset to default)
- [ ] **CheckFeature middleware** — `feature:{key}` route middleware; wrap route groups: `Route::middleware('feature:taxes')`, `Route::middleware('feature:reviews')`, `Route::middleware('feature:coupons')`, `Route::middleware('feature:wishlist')`, `Route::middleware('feature:cod')`, `Route::middleware('feature:stripe')`; return 403 `FEATURE_DISABLED` when off
- [ ] **Seed default toggles** — `taxes` (off), `coupons` (on), `reviews` (on), `wishlist` (on), `cod` (on), `stripe` (on), `multi_currency` (on), `pos` (on), `live_chat` (off), `ar_locale` (on), `push_notifications` (on), `sms_notifications` (off), `loyalty_program` (off), `gift_cards` (off)
- [ ] **Apply middleware** — wrap all route groups that depend on toggleable features; ensure `isEnabled()` check is fast via Redis
- [ ] **FeatureToggleUpdated event** — broadcast to `features.dashboard`, `features.web`, `features.mobile`, `features.pos` channels so all clients refresh toggles in real-time

**Tests:**
- [ ] **Unit — FeatureToggleService:** `isEnabled()` returns cached value; `toggle()` updates DB and clears cache; `getAll()` filters by app correctly
- [ ] **Feature — CheckFeature middleware:** request to `feature:reviews` protected route when reviews enabled → passes; when disabled → 403 `FEATURE_DISABLED`; toggle on/off and verify behavior changes
- [ ] **Feature — FeatureToggleController:** `GET /features` returns all toggles; `PUT /features/reviews` toggles value; `PUT /features/bulk` updates multiple; `POST /features/reviews/reset` restores default
- [ ] **Feature — Broadcasting:** toggling a feature dispatches `FeatureToggleUpdated` event to correct channels
- [ ] **Feature — Caching:** toggle once → subsequent `isEnabled()` reads from Redis (verify with cache spy); cache TTL respected

### Phase 7.6: Localization (i18n)

- [ ] **Translation model** — `translatable_type` (polymorphic), `translatable_id`, `locale` (en/ar), `field`, `value`; composite unique index on `(translatable_type, translatable_id, locale, field)`
- [ ] **Translatable trait** — `translate($field, $locale = null)`: get translation for field in given locale (default from `app()->getLocale()`); fallback to default locale if translation missing; `setTranslation($field, $locale, $value)`; `translations()` relationship; `scopeWithTranslations($query, $locale)` for eager loading
- [ ] **TranslationService** — `getTranslationsFor($model)`: all translations for a model; `bulkSetTranslations($model, $locale, $fields[])`: batch update; `deleteTranslations($model, $locale?)`: remove translations; `getModelsNeedingTranslation($modelClass, $locale)`: find models missing translations for a locale
- [ ] **TranslationController** — `GET /api/v1/translations/{type}/{id}` (all translations for a resource), `PUT /api/v1/translations/{type}/{id}/{locale}` (set translations for locale), `GET /api/v1/translations/missing?model=product&locale=ar` (list untranslated items)
- [ ] **SetLocale middleware** — read `Accept-Language` header (priority: exact match `ar` > prefix `ar-*` > default `en`); also support `?locale=ar` query parameter override; set `app()->setLocale($locale)` for the request; add `Content-Language` response header
- [ ] **Apply Translatable** — add trait + translations to: `Product`, `Category`, `Brand`, `Collection`, `Banner`, `SliderItem`, `Page`, `PageBlock` (content field), `ProductSpecification`
- [ ] **API Resources** — all resources use `$model->translate('name')` instead of `$model->name`; include `locale` in response meta
- [ ] **Seed Arabic translations** — translate all seeded categories, brands, and default content to Arabic; use realistic Arabic text
- [ ] **Config** — `config/app.php`: `'locale' => 'en'`, `'fallback_locale' => 'en'`, `'available_locales' => ['en', 'ar']`

**Tests:**
- [ ] **Unit — Translatable trait:** `translate('name', 'ar')` returns Arabic value; `translate('name')` uses current locale; missing translation falls back to default locale; `setTranslation()` creates/updates record
- [ ] **Unit — TranslationService:** `bulkSetTranslations()` creates multiple records; `getModelsNeedingTranslation()` returns only untranslated models
- [ ] **Feature — SetLocale middleware:** request with `Accept-Language: ar` returns Arabic content; `?locale=en` overrides header; response includes `Content-Language` header; default is English
- [ ] **Feature — TranslationController:** `PUT` sets translations correctly; `GET` returns all translations for model; `GET /missing` returns untranslated models
- [ ] **Feature — Product with translations:** create product → set AR translation → `GET /products/{id}` with `Accept-Language: ar` returns Arabic name/description; without header returns English
- [ ] **Feature — Category tree with translations:** tree endpoint returns translated names per locale

### Phase 7.7: Currency Management

- [ ] **Currency model** — `code` (unique, ISO 4217: USD/SYR/EUR/SAR/AED/TRY), `name`, `name_ar`, `symbol`, `symbol_ar`, `decimal_digits`, `is_active`, `is_base` (only one true), `format` (e.g., `{symbol}{amount}` or `{amount} {code}`), `position` (before/after)
- [ ] **ExchangeRate model** — `base_currency_id`, `target_currency_id`, `rate`, `buy_rate`, `sell_rate`, `source` (market/central_bank/api/manual), `source_name`, `priority` (higher = preferred), `is_active`, `valid_until` (nullable), `updated_by_user_id`; composite index on `(base_currency_id, target_currency_id, source)`
- [ ] **ExchangeRateHistory model** — `base_currency_id`, `target_currency_id`, `rate`, `buy_rate`, `sell_rate`, `source`, `recorded_at` (indexed); used for rate history charts
- [ ] **CurrencyConversion model** — `order_id` (nullable), `from_currency_id`, `to_currency_id`, `original_amount`, `converted_amount`, `rate_used`, `rate_source`, `conversion_type` (order/display); audit trail for every conversion
- [ ] **CurrencyService** — `convert($amount, $from, $to, $source, $orderId)`: get best active rate, apply conversion with correct rounding per currency's `decimal_digits`, log to `CurrencyConversion`; `getRate($from, $to, $source)`: Redis-cached (5 min TTL), priority-ordered; `getAllRates($base)`: all rates for a base currency grouped by target; `getRateHistory($base, $target, $period, $granularity)`: historical data with stats (min/max/avg/change%); `getBaseCurrency()`: cached indefinitely; `recordRateSnapshot()`: hourly cron, save all active rates to history; `syncExternalRates()`: fetch from external APIs (configurable), update rates
- [ ] **CurrencyController** — public: `GET /currencies` (active list), `GET /currencies/convert?from=USD&to=SYR&amount=100`, `GET /currencies/rates?base=USD`; admin: `POST /currencies` (create), `PUT /currencies/{id}`, `PUT /currencies/{id}/set-base`, `POST /exchange-rates`, `PUT /exchange-rates/{id}`, `DELETE /exchange-rates/{id}`, `GET /exchange-rates/history?base=USD&target=SYR&period=30d`, `POST /exchange-rates/sync`
- [ ] **Rate history cron** — `Schedule::call(fn() => app(CurrencyService::class)->recordRateSnapshot())->hourly()` in `routes/console.php`
- [ ] **Conversion logging** — every checkout conversion recorded; display conversions logged without `order_id`
- [ ] **Multiple rate sources** — support `manual`, `central_bank`, `market`, `api` sources per pair; `priority` field determines which rate is used when `source=best`
- [ ] **Buy/sell spread** — `buy_rate` and `sell_rate` for exchange houses; `rate` is mid-market rate
- [ ] **ExchangeRateUpdated broadcast** — broadcast when admin updates rate or sync occurs; channels: `currencies.public`, `dashboard.admin`
- [ ] **Seed currencies** — USD (base, 2 decimals), SYR (0 decimals, symbol ل.س), EUR (2), SAR (2), AED (2), TRY (2); seed USD→SYR rates: market (14500), central_bank (12500)
- [ ] **Redis caching** — cache exchange rates with 5-min TTL; cache base currency forever; invalidate on rate update
- [ ] **OrderService integration** — on checkout: convert order total from display currency to base currency; store `converted_total`, `exchange_rate_used`, `currency_code` on order; log conversion in `CurrencyConversion`

**Tests:**
- [ ] **Unit — CurrencyService:** `convert(100, 'USD', 'SYR', 'market')` returns correct amount with SYR rounding (0 decimals); same-currency conversion returns original amount; `getRate()` returns highest-priority active rate; expired rate excluded; `getRateHistory()` returns correct stats
- [ ] **Unit — Conversion logging:** every `convert()` call creates `CurrencyConversion` record; order conversions linked to order ID
- [ ] **Unit — Rate snapshot:** `recordRateSnapshot()` creates history records for all active rates
- [ ] **Feature — Public currency endpoints:** `GET /currencies` returns active currencies; `GET /currencies/convert` returns correct conversion; missing currency → 404; invalid amount → 422; `GET /currencies/rates` returns all rates grouped by target
- [ ] **Feature — Admin currency CRUD:** create currency → 201; set new base currency → old base updated; create exchange rate; update rate clears cache; sync triggers external fetch
- [ ] **Feature — Exchange rate history:** `GET /exchange-rates/history?period=30d` returns data points with stats; empty history returns empty points array
- [ ] **Feature — Checkout currency conversion:** order in SYR → `converted_total` calculated in USD; conversion logged; exchange rate stored on order
- [ ] **Feature — Broadcasting:** rate update dispatches `ExchangeRateUpdated` to correct channels
- [ ] **Feature — Caching:** rate cached after first fetch; cache invalidated on update (verify with Cache spy); expired cache triggers DB query

### Phase 8: Inventory & POS

- [ ] **Inventory model** — `product_variant_id` (unique), `quantity`, `reserved_quantity`, `low_stock_threshold` (default 5), `track_inventory` (boolean); computed: `available_quantity` = `quantity - reserved_quantity`
- [ ] **InventoryMovement model** — `inventory_id`, `type` (enum: addition/deduction/reservation/release/adjustment/return), `quantity` (signed), `reason`, `reference_type` (order/manual/sync/return), `reference_id`, `performed_by_user_id`
- [ ] **InventoryService** — `deduct($variantId, $qty, $referenceType, $referenceId)`: check availability, create deduction movement, update quantity; `add($variantId, $qty, $reason, $referenceType)`: create addition movement; `reserve($variantId, $qty, $orderId)`: hold stock during checkout; `release($variantId, $qty, $orderId)`: release reserved stock on cancellation; `adjust($variantId, $newQty, $reason, $userId)`: manual adjustment with audit; `checkLowStock()`: find all inventory below threshold, dispatch `LowStockAlert` notification; `getMovements($variantId, $filters)`: paginated movement history
- [ ] **InventoryController** — `GET /inventory` (paginated with search + low-stock filter), `PUT /inventory/{variantId}` (manual adjustment), `GET /inventory/{variantId}/movements` (movement history), `POST /inventory/bulk-adjust` (CSV import), `GET /inventory/low-stock` (items below threshold)
- [ ] **Low stock alerts** — `CheckLowStock` scheduled command (daily): find inventory ≤ threshold; send notification to admin users with `inventory.alerts` permission; broadcast `InventoryLowStock` event
- [ ] **POS product search** — `GET /api/v1/pos/products?q=term`: optimized for speed; search by name, SKU, barcode; return top 20 matches with variant + price + stock data; use database index on `sku`, `barcode`, and full-text on `name`
- [ ] **POS order creation** — `POST /api/v1/pos/orders`: simplified checkout flow; accept `items[]`, `payment_method` (cash/card), `customer_id?`, `discount?`; create order + payment in one transaction; print receipt data in response; deduct inventory immediately
- [ ] **POS shift management** — `PosShift` model: `user_id`, `store_id`, `opened_at`, `closed_at`, `opening_balance`, `closing_balance`, `expected_balance` (computed), `notes`, `status` (open/closed); `PosTransaction` model: `shift_id`, `order_id`, `type` (sale/refund/cash_in/cash_out), `amount`, `payment_method`; `POST /pos/shifts/open`: validate no open shift exists; `POST /pos/shifts/close`: calculate expected balance, require count; `GET /pos/shifts/current`: return current shift with running totals
- [ ] **POS daily reports** — `GET /api/v1/pos/reports/daily?date=2026-02-05`: total sales, order count, average order value, payment method breakdown, refund total, top products; generated from shifts and transactions

**Tests:**
- [ ] **Unit — InventoryService:** `deduct()` reduces quantity + creates movement; `deduct()` with insufficient stock fails; `reserve()` increases reserved_quantity; `release()` decreases reserved_quantity; `adjust()` creates adjustment movement; `checkLowStock()` finds correct items
- [ ] **Unit — POS order:** order creation deducts inventory + creates payment + creates shift transaction in single transaction; rollback on failure
- [ ] **Feature — Inventory CRUD:** manual adjustment via `PUT /inventory/{id}` → quantity updated + movement recorded; `GET /low-stock` returns items below threshold; bulk adjust via CSV
- [ ] **Feature — Inventory movements:** `GET /inventory/{id}/movements` returns chronological history; each movement has type, quantity, reference
- [ ] **Feature — POS product search:** search by name returns matches; search by SKU returns exact match; search by barcode returns exact match; results include stock data
- [ ] **Feature — POS order flow:** create order via POS → inventory deducted, payment created, shift transaction recorded; POS refund → inventory restored, refund transaction recorded
- [ ] **Feature — POS shift lifecycle:** open shift → sell items → cash in/out → close shift; verify expected balance calculation; cannot open second shift
- [ ] **Feature — POS daily report:** report includes correct totals; payment method breakdown matches transactions; top products ranked correctly

### Phase 9: Reports & Analytics

- [ ] **ReportService** — `salesSummary($period, $dateRange)`: total orders, total revenue, average order value, orders by status, comparison with previous period; `revenueByPeriod($granularity, $dateRange)`: daily/weekly/monthly revenue data points for charts; `topProducts($limit, $dateRange)`: top selling products by quantity and revenue; `customerStats($dateRange)`: new customers, returning customers, customer lifetime value, top customers; `inventoryReport()`: total SKUs, low stock items, out of stock items, inventory value; `dashboardOverview()`: KPI summary for dashboard home (today's orders, revenue, new customers, pending orders, low stock count)
- [ ] **ReportController** — `GET /reports/sales?period=daily&from=2026-01-01&to=2026-01-31`, `GET /reports/revenue?granularity=daily&from=&to=`, `GET /reports/products/top?limit=10&from=&to=`, `GET /reports/customers?from=&to=`, `GET /reports/inventory`, `GET /reports/dashboard`; all require `reports.*` or `dashboard.analytics` permissions
- [ ] **Dashboard overview endpoint** — `GET /api/v1/reports/dashboard`: cached for 5 minutes; includes today's metrics + 7-day sparkline data; broadcast `DashboardUpdated` event on new order for real-time counters
- [ ] **Daily report generation** — `GenerateDailyReport` job scheduled at midnight: compile previous day's sales, orders, customers, inventory changes; store in `daily_reports` table; optionally email to admin
- [ ] **Currency-aware reports** — all monetary values reported in base currency; include conversion info where applicable

**Tests:**
- [ ] **Unit — ReportService:** `salesSummary()` calculates correct totals from orders; `topProducts()` ranks by quantity correctly; `customerStats()` counts new vs returning; `dashboardOverview()` includes all required KPIs
- [ ] **Feature — Report endpoints:** `GET /reports/sales` returns correct structure with period comparison; `GET /reports/revenue` returns data points; `GET /reports/products/top` returns ranked list; `GET /reports/inventory` includes low-stock and out-of-stock counts
- [ ] **Feature — Dashboard overview:** returns cached data; new order triggers cache invalidation; sparkline data covers 7 days
- [ ] **Feature — Permissions:** user without `reports.sales` gets 403; user with permission gets 200
- [ ] **Feature — Date range filtering:** reports respect `from`/`to` parameters; missing dates default to last 30 days

### Phase 10: Reviews & Wishlist

- [ ] **Review model** — `product_id`, `user_id`, `rating` (1–5), `title`, `comment`, `status` (pending/approved/rejected), `is_verified_purchase` (auto-set if user ordered this product); unique constraint on `(product_id, user_id)`; relationship: `product`, `customer`
- [ ] **ReviewService** — `create($productId, $userId, $data)`: validate user hasn't already reviewed; check if verified purchase; auto-approve or queue for moderation based on setting; `approve($reviewId)`, `reject($reviewId)`: admin moderation; `getForProduct($productId, $filters)`: paginated, approved only for public; `getAverageRating($productId)`: cached average; `recalculateProductRating($productId)`: update `products.avg_rating` and `products.review_count` columns
- [ ] **ReviewController** — public: `GET /products/{id}/reviews` (approved only, paginated), `POST /products/{id}/reviews` (rate-limited: 1 per product per user); admin: `GET /admin/reviews` (all statuses), `PUT /admin/reviews/{id}/approve`, `PUT /admin/reviews/{id}/reject`; all behind `feature:reviews` middleware
- [ ] **Review moderation** — `NewReview` broadcast event to `dashboard.admin`; admin notification on pending review
- [ ] **Average rating** — computed column on `products` table: `avg_rating` (decimal), `review_count` (integer); updated by observer on review create/approve/reject/delete
- [ ] **Wishlist model** — `user_id`, `product_id`; unique constraint on `(user_id, product_id)`
- [ ] **WishlistController** — `GET /wishlist` (user's wishlist with product details), `POST /wishlist` (toggle — add if not exists, remove if exists), `DELETE /wishlist/{productId}` (explicit remove); behind `feature:wishlist` middleware; include `is_wishlisted` flag in `ProductResource` when user authenticated

**Tests:**
- [ ] **Unit — ReviewService:** `create()` sets `is_verified_purchase` correctly; duplicate review fails; `recalculateProductRating()` computes accurate average; `approve()` changes status + recalculates rating
- [ ] **Feature — Review CRUD:** `POST /products/{id}/reviews` → 201; duplicate review → 409; approved reviews visible on public endpoint; pending reviews hidden from public; admin can approve/reject; review with rating 0 or 6 → 422
- [ ] **Feature — Product rating:** after 3 reviews (5,4,3), product `avg_rating` = 4.0 and `review_count` = 3; deleting a review recalculates
- [ ] **Feature — Feature toggle:** disable `reviews` → `POST /products/{id}/reviews` returns 403 `FEATURE_DISABLED`; enable → 201
- [ ] **Feature — Wishlist:** add product → 201; toggle same product → removed (200 with `removed: true`); `GET /wishlist` returns product list; `ProductResource` includes `is_wishlisted: true` for wishlisted products when authenticated
- [ ] **Feature — Wishlist toggle off:** disable `wishlist` feature → `POST /wishlist` returns 403

### Phase 11: Deep Linking & App Verification

- [ ] **Serve verification files** — configure Nginx to serve `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` from `storage/deep-links/` with correct `Content-Type: application/json` and no redirects; alternatively create Laravel route fallback for local dev
- [ ] **DeepLinkController** — `resolve(Request $request)`: parse URL path, match against route patterns (`/products/{slug}`, `/categories/{slug}`, `/collections/{slug}`, `/orders/{number}`, `/brands/{slug}`), resolve slugs to IDs from database, return `{ route, params }` for mobile app; `resolveProduct($slug)`: dedicated endpoint `GET /api/v1/products/resolve?slug=` returning `{ id, slug, name }`
- [ ] **Route registration** — register `GET /api/v1/deep-link/resolve` (public, no auth), `GET /api/v1/products/resolve` (public, no auth); rate-limit resolve endpoints to prevent abuse (60/min)
- [ ] **Apple App Site Association** — store JSON in `storage/deep-links/apple-app-site-association`; include `appIDs: ["TEAM_ID.com.callme.app"]`; list all deep-linkable path patterns (`/products/*`, `/categories/*`, `/collections/*`, `/orders/*`, `/cart`, `/brands/*`, `/search`, `/account/*`); Artisan command to regenerate
- [ ] **Android Asset Links** — store JSON in `storage/deep-links/assetlinks.json`; include `package_name: "com.callme.app"` with SHA-256 fingerprints; Artisan command to regenerate
- [ ] **Artisan commands** — `php artisan deeplink:generate-apple` and `php artisan deeplink:generate-android`: generate verification files from config values; run during deployment
- [ ] **Config** — add `config/deeplinks.php` with `apple_team_id`, `apple_bundle_id`, `android_package_name`, `android_sha256_fingerprints[]`, `linkable_paths[]`

**Tests:**
- [ ] **Unit — DeepLinkController:** `resolve()` with `/products/my-slug` returns `{ route: 'product_detail', params: { id, slug } }`; unknown path returns `{ route: 'home' }`; `/categories/electronics` resolves correctly; `/orders/CM-20260205-001` resolves correctly
- [ ] **Feature — Verification endpoints:** `GET /.well-known/apple-app-site-association` returns 200 with correct JSON structure and `Content-Type: application/json`; `GET /.well-known/assetlinks.json` returns 200 with correct structure
- [ ] **Feature — Product resolve:** `GET /products/resolve?slug=iphone-15` → 200 with product ID; non-existent slug → 404; missing `slug` param → 422
- [ ] **Feature — Deep link resolve:** `GET /deep-link/resolve?url=https://callme.sy/products/test` → 200 with route params; invalid URL → 422; rate limiting works (>60 requests → 429)
- [ ] **Feature — Artisan commands:** `deeplink:generate-apple` creates valid JSON file; `deeplink:generate-android` creates valid JSON file; files contain correct app identifiers from config

### Phase 12: Polish & Optimization

- [ ] **Redis caching strategy** — cache products index (5 min TTL, vary by query params hash), individual products (10 min), categories tree (30 min), settings (forever), theme configs (forever), feature toggles (1 hour), exchange rates (5 min), landing page (5 min); implement `CacheService` with consistent key naming (`callme:{resource}:{id}:{locale}`) and tag-based invalidation
- [ ] **Query optimization** — add database indexes: `products(slug)`, `products(category_id, status)`, `products(brand_id)`, `product_variants(sku)`, `product_variants(barcode)`, `orders(user_id, status)`, `orders(order_number)`, `exchange_rates(base_currency_id, target_currency_id, is_active)`, `translations(translatable_type, translatable_id, locale, field)`; identify and fix N+1 queries using Laravel Debugbar; use `select()` to limit columns in list endpoints; add composite indexes for common filter combinations
- [ ] **API rate limiting** — configure `RateLimiter` in `AppServiceProvider`: public endpoints 60/min per IP; authenticated endpoints 120/min per user; admin endpoints 300/min; POS endpoints 600/min (high-frequency); Stripe webhooks unlimited; deep-link resolve 60/min; return `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset` headers
- [ ] **Request logging middleware** — log `request_id`, method, URL, user_id, response status, duration_ms to structured JSON log; log slow queries (>500ms) with SQL; exclude sensitive data (passwords, tokens) from logs; log to separate `api-requests.log` channel
- [ ] **API documentation** — generate OpenAPI 3.0 spec using `l5-swagger` or `scramble`; document all endpoints with request/response examples; include authentication details; publish at `/api/docs`; generate Postman collection
- [ ] **Comprehensive error testing** — test every error code returns correct JSON structure; test rate limiting returns 429; test all validation rules on all endpoints; test concurrent requests (optimistic locking on inventory, orders)
- [ ] **Load testing** — script using k6 or Artillery: simulate 100 concurrent users browsing products, 20 adding to cart, 10 checking out; verify response times <200ms for reads, <500ms for writes; identify bottlenecks; test WebSocket connections under load
- [ ] **Security audit** — verify all admin routes require auth + permission; verify SQL injection protection (parameterized queries); verify XSS protection (JSON responses); verify CSRF exempted for API routes; verify file upload validation (type, size, content); verify Stripe webhook signature checking; scan dependencies for known vulnerabilities (`composer audit`); verify rate limiting prevents brute force on resolve endpoints
