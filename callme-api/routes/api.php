<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\V1\ProductController;
use App\Http\Controllers\Api\V1\CategoryController;
use App\Http\Controllers\Api\V1\BrandController;
use App\Http\Controllers\Api\V1\CollectionController;
use App\Http\Controllers\Api\V1\OrderController;
use App\Http\Controllers\Api\V1\CartController;
use App\Http\Controllers\Api\V1\CustomerController;
use App\Http\Controllers\Api\V1\AddressController;
use App\Http\Controllers\Api\V1\ReviewController;
use App\Http\Controllers\Api\V1\WishlistController;
use App\Http\Controllers\Api\V1\CouponController;
use App\Http\Controllers\Api\V1\InventoryController;
use App\Http\Controllers\Api\V1\BannerController;
use App\Http\Controllers\Api\V1\SliderController;
use App\Http\Controllers\Api\V1\PageController;
use App\Http\Controllers\Api\V1\MediaController;
use App\Http\Controllers\Api\V1\SettingsController;
use App\Http\Controllers\Api\V1\ThemeController;
use App\Http\Controllers\Api\V1\NotificationController;
use App\Http\Controllers\Api\V1\SearchController;
use App\Http\Controllers\Api\V1\FeatureToggleController;
use App\Http\Controllers\Api\V1\CurrencyController;
use App\Http\Controllers\Api\V1\TranslationController;
use App\Http\Controllers\Api\V1\CheckoutController;
use App\Http\Controllers\Api\V1\ShippingController;
use App\Http\Controllers\Api\V1\DeepLinkController;
use App\Http\Controllers\Api\V1\ReportController;
use App\Http\Controllers\Api\V1\HealthController;
use App\Http\Controllers\Api\V1\Pos\PosProductController;
use App\Http\Controllers\Api\V1\Pos\PosOrderController;
use App\Http\Controllers\Api\V1\Pos\PosShiftController;
use App\Http\Controllers\Api\V1\Pos\PosReportController;

/*
|--------------------------------------------------------------------------
| API Routes — Call Me E-Commerce Platform
|--------------------------------------------------------------------------
|
| All routes are prefixed with /api/v1 (configured in bootstrap/app.php).
| Public routes require no authentication.
| Protected routes use auth.api middleware (RS256 JWT from Go auth service).
| Admin routes require auth.api + role:admin middleware.
|
*/

// ──────────────────────────────────────────────────────────────────────
// Health Check
// ──────────────────────────────────────────────────────────────────────
Route::get('/health', HealthController::class);

// ──────────────────────────────────────────────────────────────────────
// Deep Link / App Association
// ──────────────────────────────────────────────────────────────────────
Route::get('/.well-known/apple-app-site-association', [DeepLinkController::class, 'appleAppSiteAssociation']);
Route::get('/.well-known/assetlinks.json', [DeepLinkController::class, 'assetLinks']);

// ══════════════════════════════════════════════════════════════════════
// PUBLIC ROUTES (no authentication required)
// ══════════════════════════════════════════════════════════════════════

// Products
Route::get('/products', [ProductController::class, 'index']);
Route::get('/products/{slug}', [ProductController::class, 'show']);

// Categories
Route::get('/categories', [CategoryController::class, 'index']);
Route::get('/categories/{slug}', [CategoryController::class, 'show']);

// Brands
Route::get('/brands', [BrandController::class, 'index']);
Route::get('/brands/{slug}', [BrandController::class, 'show']);

// Collections
Route::get('/collections', [CollectionController::class, 'index']);
Route::get('/collections/{slug}', [CollectionController::class, 'show']);

// Reviews (read only)
Route::get('/products/{productId}/reviews', [ReviewController::class, 'index'])
    ->middleware('feature:reviews');

// Search
Route::get('/search', [SearchController::class, 'search']);
Route::get('/search/suggest', [SearchController::class, 'suggest']);

// CMS - Banners, Sliders, Pages
Route::get('/banners', [BannerController::class, 'index']);
Route::get('/sliders', [SliderController::class, 'index']);
Route::get('/sliders/{id}', [SliderController::class, 'show']);
Route::get('/pages/{slug}', [PageController::class, 'show']);
Route::get('/landing', [PageController::class, 'landing']);

// Theme & App Config
Route::get('/theme/{app}', [ThemeController::class, 'show']);
Route::get('/app-metadata/{appId}', [ThemeController::class, 'appMetadata']);

// Feature Toggles (public read)
Route::get('/features', [FeatureToggleController::class, 'index']);
Route::get('/features/{feature}', [FeatureToggleController::class, 'show']);

// Currencies
Route::get('/currencies', [CurrencyController::class, 'index']);
Route::get('/currencies/convert', [CurrencyController::class, 'convert']);
Route::get('/currencies/rates', [CurrencyController::class, 'rates']);

// Shipping (public calculate)
Route::post('/shipping/calculate', [ShippingController::class, 'calculate'])
    ->middleware('feature:shipping_calculation');

// Settings (public only)
Route::get('/settings/public', [SettingsController::class, 'publicSettings']);

// Coupon validation (public)
Route::post('/coupons/validate', [CouponController::class, 'validate_code'])
    ->middleware('feature:coupons');

// Deep link resolver
Route::post('/deep-link/resolve', [DeepLinkController::class, 'resolve']);

// ══════════════════════════════════════════════════════════════════════
// AUTHENTICATED ROUTES (require valid JWT)
// ══════════════════════════════════════════════════════════════════════

Route::middleware('auth.api')->group(function () {

    // ── Profile ──────────────────────────────────────────────────────
    Route::get('/profile', [CustomerController::class, 'profile']);
    Route::put('/profile', [CustomerController::class, 'updateProfile']);

    // ── Addresses ────────────────────────────────────────────────────
    Route::apiResource('addresses', AddressController::class);
    Route::post('/addresses/{id}/default', [AddressController::class, 'setDefault']);

    // ── Cart ─────────────────────────────────────────────────────────
    Route::prefix('cart')->group(function () {
        Route::get('/', [CartController::class, 'show']);
        Route::post('/items', [CartController::class, 'addItem']);
        Route::put('/items/{itemId}', [CartController::class, 'updateItem']);
        Route::delete('/items/{itemId}', [CartController::class, 'removeItem']);
        Route::delete('/', [CartController::class, 'clear']);
        Route::post('/coupon', [CartController::class, 'applyCoupon'])->middleware('feature:coupons');
        Route::delete('/coupon', [CartController::class, 'removeCoupon']);
    });

    // ── Checkout ─────────────────────────────────────────────────────
    Route::post('/checkout', [CheckoutController::class, 'process']);
    Route::get('/checkout/summary', [CheckoutController::class, 'summary']);

    // ── Orders ───────────────────────────────────────────────────────
    Route::get('/orders', [OrderController::class, 'index']);
    Route::get('/orders/{id}', [OrderController::class, 'show']);
    Route::post('/orders/{id}/cancel', [OrderController::class, 'cancel']);

    // ── Reviews (write) ──────────────────────────────────────────────
    Route::middleware('feature:reviews')->group(function () {
        Route::post('/products/{productId}/reviews', [ReviewController::class, 'store']);
        Route::put('/reviews/{id}', [ReviewController::class, 'update']);
        Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);
    });

    // ── Wishlist ─────────────────────────────────────────────────────
    Route::middleware('feature:wishlist')->group(function () {
        Route::get('/wishlist', [WishlistController::class, 'index']);
        Route::post('/wishlist/{productId}', [WishlistController::class, 'toggle']);
        Route::delete('/wishlist/{productId}', [WishlistController::class, 'destroy']);
    });

    // ── Notifications ────────────────────────────────────────────────
    Route::prefix('notifications')->group(function () {
        Route::get('/', [NotificationController::class, 'index']);
        Route::get('/unread-count', [NotificationController::class, 'unreadCount']);
        Route::post('/{id}/read', [NotificationController::class, 'markAsRead']);
        Route::post('/read-all', [NotificationController::class, 'markAllRead']);
        Route::post('/devices', [NotificationController::class, 'registerDevice']);
        Route::delete('/devices', [NotificationController::class, 'unregisterDevice']);
    });
});

// ══════════════════════════════════════════════════════════════════════
// ADMIN ROUTES (require admin role)
// ══════════════════════════════════════════════════════════════════════

Route::middleware(['auth.api', 'role:admin|super_admin'])->prefix('admin')->group(function () {

    // ── Products CRUD ────────────────────────────────────────────────
    Route::post('/products', [ProductController::class, 'store'])->middleware('permission:products.create');
    Route::put('/products/{id}', [ProductController::class, 'update'])->middleware('permission:products.update');
    Route::delete('/products/{id}', [ProductController::class, 'destroy'])->middleware('permission:products.delete');
    Route::post('/products/{id}/images', [ProductController::class, 'storeImage']);
    Route::delete('/products/{id}/images/{imageId}', [ProductController::class, 'destroyImage']);
    Route::post('/products/{id}/variants', [ProductController::class, 'storeVariant']);
    Route::put('/products/{id}/variants/{variantId}', [ProductController::class, 'updateVariant']);
    Route::delete('/products/{id}/variants/{variantId}', [ProductController::class, 'destroyVariant']);

    // ── Categories CRUD ──────────────────────────────────────────────
    Route::post('/categories', [CategoryController::class, 'store'])->middleware('permission:categories.create');
    Route::put('/categories/{id}', [CategoryController::class, 'update'])->middleware('permission:categories.update');
    Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])->middleware('permission:categories.delete');

    // ── Brands CRUD ──────────────────────────────────────────────────
    Route::post('/brands', [BrandController::class, 'store'])->middleware('permission:brands.create');
    Route::put('/brands/{id}', [BrandController::class, 'update'])->middleware('permission:brands.update');
    Route::delete('/brands/{id}', [BrandController::class, 'destroy'])->middleware('permission:brands.delete');

    // ── Collections CRUD ─────────────────────────────────────────────
    Route::post('/collections', [CollectionController::class, 'store']);
    Route::put('/collections/{id}', [CollectionController::class, 'update']);
    Route::delete('/collections/{id}', [CollectionController::class, 'destroy']);
    Route::post('/collections/{id}/products', [CollectionController::class, 'addProducts']);
    Route::delete('/collections/{id}/products/{productId}', [CollectionController::class, 'removeProduct']);

    // ── Orders Management ────────────────────────────────────────────
    Route::get('/orders', [OrderController::class, 'index'])->middleware('permission:orders.view');
    Route::put('/orders/{id}/status', [OrderController::class, 'updateStatus'])->middleware('permission:orders.update');
    Route::get('/orders/{id}/invoice', [OrderController::class, 'invoice']);

    // ── Customers Management ─────────────────────────────────────────
    Route::get('/customers', [CustomerController::class, 'index'])->middleware('permission:customers.view');
    Route::get('/customers/{id}', [CustomerController::class, 'show'])->middleware('permission:customers.view');

    // ── Reviews Moderation ───────────────────────────────────────────
    Route::post('/reviews/{id}/approve', [ReviewController::class, 'approve']);
    Route::post('/reviews/{id}/reject', [ReviewController::class, 'reject']);

    // ── Coupons CRUD ─────────────────────────────────────────────────
    Route::middleware('feature:coupons')->group(function () {
        Route::get('/coupons', [CouponController::class, 'index']);
        Route::post('/coupons', [CouponController::class, 'store']);
        Route::put('/coupons/{id}', [CouponController::class, 'update']);
        Route::delete('/coupons/{id}', [CouponController::class, 'destroy']);
    });

    // ── Inventory ────────────────────────────────────────────────────
    Route::get('/inventory', [InventoryController::class, 'index'])->middleware('permission:inventory.view');
    Route::put('/inventory/{variantId}', [InventoryController::class, 'update'])->middleware('permission:inventory.update');
    Route::get('/inventory/{variantId}/movements', [InventoryController::class, 'movements']);
    Route::get('/inventory/low-stock', [InventoryController::class, 'lowStock']);

    // ── CMS - Banners ────────────────────────────────────────────────
    Route::post('/banners', [BannerController::class, 'store']);
    Route::put('/banners/{id}', [BannerController::class, 'update']);
    Route::delete('/banners/{id}', [BannerController::class, 'destroy']);

    // ── CMS - Sliders ────────────────────────────────────────────────
    Route::post('/sliders', [SliderController::class, 'store']);
    Route::put('/sliders/{id}', [SliderController::class, 'update']);
    Route::delete('/sliders/{id}', [SliderController::class, 'destroy']);

    // ── CMS - Pages ──────────────────────────────────────────────────
    Route::post('/pages', [PageController::class, 'store']);
    Route::put('/pages/{id}', [PageController::class, 'update']);
    Route::delete('/pages/{id}', [PageController::class, 'destroy']);

    // ── Media ────────────────────────────────────────────────────────
    Route::get('/media', [MediaController::class, 'index']);
    Route::post('/media/upload', [MediaController::class, 'upload']);
    Route::delete('/media/{id}', [MediaController::class, 'destroy']);

    // ── Settings ─────────────────────────────────────────────────────
    Route::get('/settings', [SettingsController::class, 'index'])->middleware('permission:settings.view');
    Route::put('/settings', [SettingsController::class, 'update'])->middleware('permission:settings.update');

    // ── Theme ────────────────────────────────────────────────────────
    Route::put('/theme/{app}', [ThemeController::class, 'update']);
    Route::put('/app-metadata/{appId}', [ThemeController::class, 'updateAppMetadata']);

    // ── Feature Toggles ──────────────────────────────────────────────
    Route::put('/features/{feature}', [FeatureToggleController::class, 'toggle']);
    Route::put('/features', [FeatureToggleController::class, 'bulkUpdate']);

    // ── Currencies ───────────────────────────────────────────────────
    Route::post('/currencies', [CurrencyController::class, 'store']);
    Route::put('/currencies/{id}', [CurrencyController::class, 'update']);
    Route::get('/currencies/rates/{from}/{to}/history', [CurrencyController::class, 'rateHistory']);

    // ── Shipping ─────────────────────────────────────────────────────
    Route::get('/shipping/zones', [ShippingController::class, 'zones']);
    Route::post('/shipping/zones', [ShippingController::class, 'storeZone']);
    Route::put('/shipping/zones/{id}', [ShippingController::class, 'updateZone']);
    Route::get('/shipping/zones/{zoneId}/rates', [ShippingController::class, 'rates']);
    Route::post('/shipping/zones/{zoneId}/rates', [ShippingController::class, 'storeRate']);

    // ── Translations ─────────────────────────────────────────────────
    Route::get('/translations/{type}/{id}', [TranslationController::class, 'index']);
    Route::post('/translations/{type}/{id}', [TranslationController::class, 'store']);
    Route::delete('/translations/{type}/{id}', [TranslationController::class, 'destroy']);

    // ── Reports ──────────────────────────────────────────────────────
    Route::prefix('reports')->middleware('permission:reports.view')->group(function () {
        Route::get('/dashboard', [ReportController::class, 'dashboard']);
        Route::get('/sales', [ReportController::class, 'salesReport']);
        Route::get('/top-products', [ReportController::class, 'topProducts']);
    });
});

// ══════════════════════════════════════════════════════════════════════
// POS ROUTES (require pos permissions)
// ══════════════════════════════════════════════════════════════════════

Route::middleware(['auth.api', 'role:admin|super_admin|cashier'])->prefix('pos')->group(function () {

    // Products & Barcode
    Route::get('/products', [PosProductController::class, 'index']);
    Route::post('/products/scan', [PosProductController::class, 'scanBarcode']);

    // Shifts
    Route::post('/shifts/open', [PosShiftController::class, 'open']);
    Route::post('/shifts/{id}/close', [PosShiftController::class, 'close']);
    Route::get('/shifts/current', [PosShiftController::class, 'current']);
    Route::get('/shifts/history', [PosShiftController::class, 'history']);

    // Orders
    Route::post('/orders', [PosOrderController::class, 'store']);
    Route::get('/orders/{id}', [PosOrderController::class, 'show']);
    Route::post('/orders/{id}/refund', [PosOrderController::class, 'refund']);

    // Reports
    Route::get('/reports/daily', [PosReportController::class, 'dailySummary']);
    Route::get('/reports/payment-methods', [PosReportController::class, 'salesByPaymentMethod']);
});
