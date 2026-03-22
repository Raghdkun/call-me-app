# Call Me — AI Agent Rules & Task Tracker

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [AI Agent Rules](#ai-agent-rules)
2. [Code Generation Rules](#code-generation-rules)
3. [Per-Service Rules](#per-service-rules)
4. [Master Task Tracker](#master-task-tracker)
5. [Implementation Order](#implementation-order)
6. [Progress Markers](#progress-markers)

---

## AI Agent Rules

### General

1. **Read ALL docs first.** Before writing ANY code, read every document in `docs/` (00 through 12). Understand the full architecture, relationships, and data flow between services.
2. **Follow the exact tech stack.** Do NOT substitute libraries. Use the specific versions and packages listed in each document.
3. **Implement incrementally.** Follow the phased implementation order in [Master Task Tracker](#master-task-tracker). Complete one phase fully (including tests) before moving to the next.
4. **Test alongside implementation.** Every feature must include corresponding tests as defined in `10-TESTING-QA.md`. Never skip tests.
5. **Use Docker for everything.** All services run in Docker. Never instruct the user to install services locally (except Flutter SDK for mobile dev).
6. **Follow file structure exactly.** Use the project structures defined in each service document. Do not restructure without discussion.
7. **Commit after each phase.** Use conventional commits: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
8. **Reference docs when implementing.** When building a feature, cross-reference the relevant docs (e.g., DB schema from `04-DATABASE-SCHEMA.md`, API endpoints from `03-BACKEND-API.md`).
9. **Keep docs in sync.** You may update ANY documentation file in `docs/` (00 through 12) when you discover needed changes, additions, or corrections during implementation. If an API endpoint changes shape, add it to the doc. If a new component is built, add it to the project structure. Docs are living documents — keep them accurate.
10. **Respect feature toggles.** Always check `feature_toggles` table before assuming a feature is active. Wrap optional features (taxes, coupons, wishlist, reviews, etc.) with feature toggle checks — never hardcode them as always-on.
11. **Support both locales.** All user-facing strings must go through the localization system (`next-intl` for web, ARB files for Flutter). Never hardcode English strings in UI code. Test both EN and AR rendering.
12. **Store prices in base currency (USD).** All prices, totals, and monetary amounts are stored in USD in the database. Use `CurrencyService` (backend) or `useCurrency` / `CurrencyCubit` (frontend) for display conversion. Never store converted amounts as the source of truth.
13. **Use CurrencyService for conversions.** Never manually multiply by exchange rates in application code. Always use the centralized `CurrencyService::convert()` (Laravel), `useCurrency` hook (Next.js), or `CurrencyCubit.convert()` (Flutter) to ensure correct rate sourcing, caching, and audit logging.
14. **Handle SYR specially.** Syrian Pound uses 0 decimal digits, symbol after amount, and supports multiple rate sources (central bank vs. open market). Always test SYR formatting alongside USD formatting.
15. **Support deep links everywhere.** Every web route that has a mobile equivalent must be deep-linkable. The backend serves `/.well-known/apple-app-site-association` (iOS) and `/.well-known/assetlinks.json` (Android). The mobile app's `GoRouter` paths must mirror web URL patterns (`/products/{slug}`, `/categories/{slug}`, etc.). Use the `DeepLinkService` to resolve slugs to IDs via `GET /api/v1/deep-link/resolve`. The web store must include a Smart App Banner (iOS meta tag + custom Android banner) on all pages. Never create a mobile-only route that has no web equivalent without updating the deep link config.
16. **Test deep link flows end-to-end.** Verify that tapping a product URL on iOS opens the app to the correct product page (or App Store if not installed). Verify the same for Android. Test deferred deep links (user installs app after clicking link, still lands on correct page). Test the Smart App Banner renders on mobile browsers.

### Communication Rules

1. **Show progress.** After completing each phase, summarize what was built, what tests pass, and what's next.
2. **Flag blockers immediately.** If a doc is ambiguous or conflicting, ask before proceeding.
3. **Report test results.** After writing tests, run them and report the results.
4. **Keep context across services.** When implementing a feature that spans multiple services (e.g., order flow: API → WebSocket → Frontend → Mobile), implement the full vertical slice.

---

## Code Generation Rules

### All Services

```
- Use TypeScript strict mode for all JS/TS projects
- Use Dart strict analysis for Flutter
- Use Go standard formatting (gofmt)
- Include JSDoc/PHPDoc/GoDoc comments on all public functions
- Handle ALL errors explicitly — never use empty catch blocks
- Never hardcode user-facing strings — use localization keys (next-intl / ARB)
- Wrap optional features with feature toggle checks
- Use environment variables for ALL configuration — no hardcoded values
- Use UUID v4 for all primary keys
- ISO 8601 for all dates (UTC in storage, local in display)
- Log at appropriate levels: error, warn, info, debug
- Validate all inputs at the boundary (API endpoints, form submissions)
```

### Laravel Backend

```
- Laravel 12 conventions
- Use Eloquent ORM (no raw SQL except full-text search)
- Use Form Requests for validation
- Use API Resources for response transformation
- Use Service layer for business logic (not in controllers)
- Use Events + Listeners for side effects
- Use Jobs for async work
- Use Pest for testing
- Follow PSR-12 coding standard
- Use PHP 8.3 features (enums, readonly, match, named args)
- Use database transactions for multi-table operations
- Cache aggressively with Redis (model cache, query cache)
- Broadcast events via Reverb for real-time features
- Publish NATS messages for inter-service communication
```

### Go Auth Service

```
- Standard Go project layout
- Use chi or fiber for HTTP routing
- Use pgx for PostgreSQL
- Use golang-jwt/jwt for JWT
- Use bcrypt for password hashing
- Use structured logging (slog)
- Use context.Context for request-scoped data
- Use interfaces for testability
- Write table-driven tests
- Use go vet and golangci-lint
- Handle graceful shutdown
- Use connection pooling
```

### Next.js Apps (Frontend, Dashboard, POS)

```
- Next.js 16 App Router (NO Pages Router)
- Server Components by default, Client Components only when needed
- Use 'use client' directive explicitly
- Tailwind CSS 4 with @theme for custom properties
- Use CSS custom properties for dynamic theming
- Use TanStack Query for ALL server state
- Use Zustand for client-only state
- Use React Hook Form + Zod for forms
- Use proper loading.tsx / error.tsx / not-found.tsx
- Use generateMetadata for SEO
- Optimize images with next/image
- Use proper Suspense boundaries
- Implement proper error boundaries
- Never put secrets in client-side code
```

### Flutter Mobile

```
- Clean architecture (data/domain/presentation)
- BLoC pattern for state management — one BLoC per feature
- Use freezed for immutable data classes
- Use injectable + get_it for dependency injection
- Use go_router for navigation
- Use dio with interceptors for HTTP
- Use Hive for local storage
- Use Either<Failure, Success> for repository returns
- Prefer const constructors
- Separate events and states into own files
- Follow effective Dart guidelines
- Handle connectivity changes
- Cache API responses for offline use
```

---

## Per-Service Rules

### Backend (Laravel)

**DO:**
- Use `php artisan make:*` commands for generating code
- Use migrations for ALL database changes
- Use factories and seeders for test data
- Use enums for fixed-value columns (order status, payment methods)
- Use config files for service URLs
- Use rate limiting on public API endpoints
- Use eager loading to prevent N+1 queries
- Use cursor pagination for large datasets

**DON'T:**
- Don't put business logic in controllers
- Don't use raw SQL (except FTS)
- Don't skip validation
- Don't return Eloquent models directly (use Resources)
- Don't use session-based auth (this is an API)
- Don't ignore queue failures

### Auth Service (Go)

**DO:**
- Use RS256 for JWT signing
- Implement token rotation (new refresh token on each refresh)
- Rate limit auth endpoints (5 attempts per minute)
- Log all auth events to audit table
- Use prepared statements
- Return standard error responses

**DON'T:**
- Don't store plain-text passwords (bcrypt cost 12)
- Don't expose internal errors to clients
- Don't use symmetric JWT (HS256)
- Don't skip CORS configuration

### Frontend (Next.js)

**DO:**
- Pre-fetch data in Server Components
- Use `loading.tsx` for Suspense fallbacks
- Use `error.tsx` for error boundaries
- Implement proper SEO with `generateMetadata`
- Use `next/image` for all images
- Use `next/link` for navigation
- Implement responsive design at every breakpoint
- Support keyboard navigation

**DON'T:**
- Don't use `useEffect` for data fetching (use TanStack Query)
- Don't put API keys in client code
- Don't use inline styles (use Tailwind)
- Don't skip loading/error states
- Don't ignore accessibility

### Mobile (Flutter)

**DO:**
- Use BLoC for all state management
- Implement offline-first for browsing
- Use proper error handling with Either type
- Cache images with cached_network_image
- Use shimmer loading for skeleton screens
- Support both portrait and landscape
- Test on both iOS and Android

**DON'T:**
- Don't use setState (use BLoC)
- Don't hardcode API URLs
- Don't ignore platform-specific UX differences
- Don't skip null safety

---

## Master Task Tracker

> **Usage:** Mark tasks with ✅ when complete. Update this file after each phase.

### 🏗️ Phase 0: Project Setup & Infrastructure

- [ ] **Initialize root repository** — create monorepo structure with `callme-backend/`, `callme-auth/`, `callme-front/`, `callme-dashboard/`, `callme-pos/`, `call_me_app_mobile/`, `docs/`, `docker/` directories; root `.gitignore` covering all tech stacks; root `README.md` with quick-start guide
- [ ] **Create all `.env.example` files** — one per service with documented variables: backend (DB, Redis, Reverb, Stripe, FCM, NATS, Auth, CORS, Currencies), auth (DB, JWT keys, Redis, NATS, SMTP), web/dashboard/POS (API URL, Stripe public key, Reverb connection, locale), mobile (API URL, Stripe public key)
- [ ] **Generate JWT RSA key pair** — `openssl genrsa -out jwt-private.pem 4096 && openssl rsa -in jwt-private.pem -pubout -out jwt-public.pem`; private key used by auth service for signing, public key distributed to backend for verification; store in `docker/secrets/`
- [ ] **Create root `docker-compose.yml`** (development) — services: `postgres-main` (port 5433, callme DB), `postgres-auth` (port 5434, callme_auth DB), `redis` (port 6379), `nats` (port 4222 + 8222 monitoring), `callme-auth` (port 8000), `callme-api` (port 8080), `callme-front` (port 3000), `callme-dashboard` (port 3001), `callme-pos` (port 3002), `pgadmin` (port 5050), `portainer` (port 9000), `mailhog` (port 1025 SMTP + 8025 UI); shared `callme-network` bridge; named volumes for data persistence
- [ ] **Create root `docker-compose.prod.yml`** — production overrides: remove dev tools (pgAdmin, Portainer, MailHog), add Nginx reverse proxy with SSL, set `APP_ENV=production`, configure resource limits, enable Reverb in production mode
- [ ] **Verify all containers** — run `docker compose up -d`; verify all services healthy; test: auth can reach postgres-auth, backend can reach postgres-main + redis + nats + auth, frontend apps can reach backend
- [ ] **Create `docker/postgres/init-main.sql`** — from `04-DATABASE-SCHEMA.md`: create all tables, indexes, constraints, enum types; add `uuid-ossp` and `pgcrypto` extensions; create initial role grants
- [ ] **Create `docker/pgadmin/servers.json`** — pre-configure both PostgreSQL connections (main + auth) so pgAdmin connects automatically on first launch
- [ ] **Test pgAdmin** — open `localhost:5050`, verify both databases visible, browse tables, run test queries
- [ ] **Test Portainer** — open `localhost:9000`, verify all containers visible with health status, check logs are accessible
- [ ] **Set up MailHog** — verify SMTP capture at `localhost:1025`; configure auth service and backend to use MailHog in dev; send test email and verify it appears in MailHog UI at `localhost:8025`
- [ ] **Document quick-start** — root `README.md` with: prerequisites (Docker, Flutter SDK), clone, `cp .env.example .env`, `docker compose up -d`, seed databases, access URLs for all services

### 🔐 Phase 1: Auth Service (Go)

- [ ] **Initialize Go module** — `go mod init github.com/callme/callme-auth`; set Go 1.22+; install deps: `chi` (router), `pgx` (PostgreSQL), `golang-jwt/jwt` (JWT), `bcrypt`, `slog` (logging), `testify` (assertions), `nats.go`
- [ ] **Project structure** — per `02-AUTH-SERVICE.md`: `cmd/server/main.go`, `internal/` (auth, user, role, permission, middleware, token), `pkg/` (jwt, hash, validation), `migrations/`, `config/`
- [ ] **Database connection** — `pgx` connection pool with `config.DatabaseURL`; max conns 20; health check ping; graceful close on shutdown
- [ ] **Migrations** — auth tables: `users` (id UUID, email, phone, password_hash, name, avatar, is_active, email_verified_at, created_at, updated_at), `roles` (id, name, description), `permissions` (id, name, description, group), `role_permissions` (role_id, permission_id), `user_roles` (user_id, role_id), `refresh_tokens` (id, user_id, token_hash, expires_at, revoked_at), `audit_logs` (id, user_id, action, ip, user_agent, metadata, created_at), `password_resets` (email, token_hash, expires_at)
- [ ] **Seed default roles and permissions** — roles: `super_admin`, `admin`, `manager`, `customer`, `pos_operator`; permissions: ~50 permissions grouped by module (products.*, orders.*, customers.*, inventory.*, cms.*, settings.*, reports.*, pos.*, users.*, roles.*); assign all permissions to `super_admin`
- [ ] **Registration** — `POST /api/auth/register`: validate email unique, hash password (bcrypt cost 12), create user + assign `customer` role, generate access + refresh tokens, publish `user.registered` to NATS, return tokens + user profile
- [ ] **Login** — `POST /api/auth/login`: validate credentials, check `is_active`, generate tokens with rotation (new refresh token, invalidate old), log to audit, return tokens + user + permissions
- [ ] **JWT generation** — RS256 signing with private key; access token: 15 min expiry, claims: `sub` (user_id), `email`, `name`, `permissions[]`, `roles[]`, `iat`, `exp`; refresh token: 7 days, stored hashed in DB
- [ ] **Token refresh** — `POST /api/auth/refresh`: validate refresh token hash in DB, check not expired/revoked, rotate (delete old + create new), return new access + refresh
- [ ] **Logout** — `POST /api/auth/logout`: revoke refresh token in DB, add access token JTI to Redis blacklist (TTL = remaining token life)
- [ ] **Password reset** — `POST /api/auth/forgot-password`: generate reset token, store hash in DB (1h expiry), send email via SMTP; `POST /api/auth/reset-password`: validate token, hash new password, update user, delete token, revoke all refresh tokens
- [ ] **Email verification** — `POST /api/auth/verify-email`: validate token, set `email_verified_at`; `POST /api/auth/resend-verification`: rate-limited, send new verification email
- [ ] **Get current user** — `GET /api/auth/me`: return user profile + roles + permissions from JWT claims
- [ ] **Update user** — `PUT /api/auth/me`: update name, phone, avatar; changing email triggers re-verification; publish `user.updated` to NATS
- [ ] **User management (admin)** — `GET /api/users` (paginated, filterable by role/status), `GET /api/users/{id}`, `POST /api/users` (admin creates user), `PUT /api/users/{id}` (update), `PUT /api/users/{id}/activate`, `PUT /api/users/{id}/deactivate`; require `users.manage` permission
- [ ] **Role CRUD** — `GET /api/roles`, `POST /api/roles`, `PUT /api/roles/{id}`, `DELETE /api/roles/{id}` (prevent deleting built-in roles); require `roles.manage` permission
- [ ] **Permission assignment** — `PUT /api/roles/{id}/permissions` (set permissions for role), `PUT /api/users/{id}/roles` (set roles for user); require `roles.manage`
- [ ] **Token validation (S2S)** — `GET /api/internal/validate`: internal endpoint for backend to validate token + get user data; secured by API key header
- [ ] **NATS publishing** — publish events: `user.registered` (user_id, email, name), `user.updated` (user_id, changed_fields), `user.deactivated`; used by backend to sync customer records
- [ ] **Rate limiting** — middleware: auth endpoints 5/min per IP; registration 3/min per IP; general API 60/min per user; use Redis sliding window
- [ ] **Audit logging** — log all auth actions to `audit_logs`: login, logout, register, password_reset, email_verify, role_change, permission_change; include IP and user agent
- [ ] **Dockerfile** — multi-stage: build with Go 1.22+ image → copy binary to `scratch` or `alpine`; expose port 8000; health check endpoint `GET /health`
- [ ] **Unit tests** — table-driven tests for: JWT generation + validation (valid/expired/malformed/wrong-key), password hashing (hash + verify + wrong password), permission checking (has/missing/OR logic), token rotation logic, rate limit counting
- [ ] **Integration tests** — full endpoint tests: register → login → refresh → logout flow; password reset flow; admin user CRUD; role + permission assignment; verify NATS events published; verify rate limiting triggers 429
- [ ] ✅ **Verify:** Auth service fully operational — all tests green, Docker container healthy, NATS connected, both token types work

### 🖥️ Phase 2: Backend API — Core (Laravel)

- [ ] **Initialize Laravel 12** — `laravel new callme-backend --database=pgsql`; PHP 8.3+; install packages: `laravel/reverb`, `stripe/stripe-php`, `intervention/image`, `spatie/laravel-query-builder`, `spatie/laravel-medialibrary`, `spatie/laravel-data`, `barryvdh/laravel-dompdf`, `kreait/laravel-firebase`, `repat/laravel-nats`, `pestphp/pest`
- [ ] **PostgreSQL connection** — `config/database.php`: host `postgres-main`, port 5433, database `callme`; verify connection with `php artisan db:show`
- [ ] **Redis connections** — three Redis databases: cache (db 0), session (db 1), queue (db 2); set `CACHE_STORE=redis`, `SESSION_DRIVER=redis`, `QUEUE_CONNECTION=redis`; verify with `php artisan cache:clear` + `php artisan queue:work --once`
- [ ] **NATS client** — configure `repat/laravel-nats` with NATS URL; create `NatsService` wrapper: `subscribe($subject, $handler)`, `publish($subject, $data)`; listen for `user.registered` and `user.updated` to sync customer records
- [ ] **Auth middleware (`AuthFromAuthService`)** — validate RS256 JWT using auth service public key; extract `user_id`, `email`, `name`, `permissions[]`, `roles[]` from payload; attach to `$request->auth_user`; return 401 `UNAUTHENTICATED` on failure; register as `auth.api` middleware alias
- [ ] **Permission middleware (`CheckPermission`)** — accept permission string: `CheckPermission:orders.view`; support OR logic: `CheckPermission:orders.view|orders.manage`; compare against `$request->auth_user['permissions']`; return 403 `FORBIDDEN` on mismatch
- [ ] **Database migrations** — create all migrations from `04-DATABASE-SCHEMA.md` in correct order (respect foreign keys): currencies, categories, brands, tags, products, product_variants, product_images, product_specifications, product_tags, collections, collection_products, customers, addresses, carts, cart_items, orders, order_items, order_status_histories, payments, refunds, coupons, coupon_usages, reviews, wishlists, inventory, inventory_movements, banners, sliders, slider_items, pages, page_blocks, media, settings, theme_configs, app_metadata, feature_toggles, translations, exchange_rates, exchange_rate_histories, currency_conversions, pos_shifts, pos_transactions, notifications, shipping_zones, shipping_rates
- [ ] **Model creation** — create all Eloquent models with fillable, casts, relationships, scopes; use `HasFactory` trait on all; configure `$table`, `$primaryKey` as needed; add `Translatable` trait placeholder (implemented in Phase 7.6)
- [ ] **Seed data** — `CategorySeeder` (10 categories, 3 levels), `BrandSeeder` (5 brands), `SettingsSeeder` (store name, default currency, locale, theme), `CurrencySeeder` (USD base + SYR/EUR/SAR/AED/TRY), `FeatureToggleSeeder` (all feature keys), `ProductSeeder` (20 sample products with variants + images), `CustomerSeeder` (5 test customers)
- [ ] **API Resources** — create base `Resource` and `Collection` classes; consistent envelope: `{ success, data, message, meta?, links? }`; locale-aware field output
- [ ] **Service layer** — create base `Service` class; all controllers inject services via constructor; services handle business logic, controllers handle HTTP
- [ ] **Error handler** — extend `Handler`: `ValidationException` → 422, `ModelNotFoundException` → 404, `AuthenticationException` → 401, `AuthorizationException` → 403, `ThrottleRequestsException` → 429; include `timestamp`, `request_id`, `error_code` in every error; hide traces in production
- [ ] **Dockerfile** — PHP 8.3-fpm + Nginx + Composer; extensions: pgsql, redis, gd, intl, bcmath, pcntl; `COPY` source + run `composer install --no-dev`; expose port 8080; `GET /api/health` health check
- [ ] **Tests** — `phpunit.xml` with `:memory:` SQLite or separate test DB; Pest global `uses(RefreshDatabase::class)`; `actingAsUser($permissions)` test helper; test: all migrations run and rollback cleanly, all models instantiate via factory, auth middleware blocks unauthenticated requests, permission middleware blocks unauthorized requests, error handler returns correct JSON for each exception type

### 📦 Phase 3: Backend API — Products

- [ ] **ProductService** — `list($filters)`: paginated with `spatie/laravel-query-builder` (filter by category, brand, price range, search, status, featured, tags, collection); `show($id)`: eager load variants, images, specs, category, brand, reviews; `create($data)`: DB transaction → create product + variants + images; `update($id, $data)`: sync variants/images; `delete($id)`: soft-delete, check no open orders; `import($file)`: CSV import via `ProcessProductImport` job; `export($filters)`: CSV download
- [ ] **Product CRUD** — `ProductController`: admin `POST /products` (store with variants + images), `PUT /products/{id}`, `DELETE /products/{id}`, `POST /products/import`, `GET /products/export`; public `GET /products` (active only, filterable, paginated), `GET /products/{slug}`; `StoreProductRequest` + `UpdateProductRequest` validation classes
- [ ] **Variant management** — nested CRUD within product: `ProductVariant` with `sku` (unique), `barcode`, `price`, `option1_name/value`, `option2_name/value`; create/update/delete variants when updating product
- [ ] **Image management** — multipart upload; store via `Storage::disk('public')`; queue `ProcessMediaUpload` for thumbnails (150/400/800px) via `intervention/image`; `ProductImage` with `position` for ordering; `is_primary` flag
- [ ] **Product specifications** — `ProductSpecification` (key/value pairs); uses `Translatable` for `key` and `value`; CRUD nested within product
- [ ] **Category CRUD** — `CategoryController`: `GET /categories` (flat + `?tree=true` for nested JSON), `GET /categories/{id}` (with product count), `POST`, `PUT`, `DELETE` (prevent if has products unless `?force=true`); self-referencing `parent_id`; `getTree()` static method for nested construction; uses `Translatable`
- [ ] **Brand CRUD** — `BrandController`: standard CRUD; auto-generate slug from name; `Brand` uses `Translatable`
- [ ] **Collection CRUD** — `CollectionController`: CRUD + `POST /{id}/products` (add), `DELETE /{id}/products` (remove); `type`: manual (admin-selected) or automated (filter rules JSON); `Collection` uses `Translatable`
- [ ] **Tag management** — `Tag` model (name, slug); pivot `product_tags`; auto-create tags on product save; `GET /tags?search=`
- [ ] **Filters + search** — product listing supports: `?category=`, `?brand=`, `?min_price=`, `?max_price=`, `?search=`, `?sort=price|-price|created_at|-created_at|name`, `?featured=true`, `?tags=tag1,tag2`, `?collection=`; full-text search via PostgreSQL `tsvector` or `ILIKE`
- [ ] **Search endpoint** — `GET /api/v1/search?q=term&type=products,categories`: return max 10 suggestions per type; autocomplete-friendly response
- [ ] **NATS events** — publish `product.created`, `product.updated`, `product.deleted` with product ID + basic data
- [ ] **Tests** — Unit (Pest): `ProductService` list/create/update/delete, category tree building, collection auto-rules; Feature (Pest): all product CRUD endpoints (201, 422, 404), public vs admin access, filter combinations, search results, category tree endpoint, image upload + thumbnails, import CSV, NATS events dispatched (use mock)

### 🛒 Phase 4: Backend API — Cart & Orders

- [ ] **CartService** — `getOrCreate($userId, $sessionId)`: find/create cart; `addItem($cart, $variantId, $qty)`: validate stock, merge if duplicate; `updateItem($cart, $itemId, $qty)`: validate stock; `removeItem()`, `clear()`; `mergeCarts($guestSessionId, $userId)`: merge guest → user on login; `getCartTotal($cart)`: sum + shipping + tax – discounts
- [ ] **Cart CRUD** — `CartController`: `GET /cart`, `POST /cart/items`, `PUT /cart/items/{id}`, `DELETE /cart/items/{id}`, `DELETE /cart`; guest carts via `X-Session-ID` header; authenticated carts via JWT `user_id`
- [ ] **Coupon validation** — `CouponService`: `validate($code, $cart, $userId)` → check active, not expired, usage limits, per-user limit, min order amount, applicable products/categories; `calculateDiscount()`: percentage (capped by `max_discount_amount`) or fixed amount; `apply($coupon, $order)`: create `CouponUsage` record; behind `feature:coupons` middleware
- [ ] **OrderService** — `create($data)`: generate `CM-{YYYYMMDD}-{SEQ}` number, snapshot product data into `order_items`, deduct inventory via `InventoryService`, record currency conversion via `CurrencyService`, dispatch `OrderCreated` event; `updateStatus($order, $status, $userId, $note)`: validate transition via `OrderStateMachine`, create `OrderStatusHistory`, broadcast `OrderStatusChanged`; `cancel($order, $reason)`: validate cancellable, restore inventory, initiate refund if paid
- [ ] **Order creation flow** — `CheckoutController::checkout()`: validate cart not empty → validate address → calculate shipping → apply coupon → calculate tax → create order → process payment → clear cart → return order; entire flow in DB transaction
- [ ] **Order status management** — `OrderStateMachine`: define valid transitions (pending→confirmed→processing→shipped→delivered; pending→cancelled; delivered→refunded); `canTransition($from, $to)` method; `OrderStatusHistory` auto-created on each transition
- [ ] **Order endpoints** — public: `GET /orders` (user's, paginated), `GET /orders/{id}`, `POST /orders/{id}/cancel`, `GET /orders/{id}/invoice`; admin: `GET /admin/orders` (all, filterable by status/date/customer), `PUT /admin/orders/{id}/status`, `GET /admin/orders/{id}/timeline`
- [ ] **StripeService** — `createPaymentIntent($order)`: create Stripe PI with amount, currency, metadata; `confirmPayment()`: verify status; `handleWebhook($payload, $sig)`: verify signature, handle `payment_intent.succeeded` (confirm order), `payment_intent.payment_failed` (mark failed), `charge.refunded`; idempotent handling; behind `feature:stripe`
- [ ] **COD processing** — behind `feature:cod`; `PaymentService::processCOD($order)`: create `Payment` with status `pending`; no external API calls
- [ ] **Refund system** — `RefundService`: `create($order, $amount, $reason)` → validate amount ≤ paid; if Stripe, dispatch `ProcessRefund` job; if COD, mark processed immediately; `ProcessRefund` job calls Stripe Refund API
- [ ] **Invoice PDF** — `InvoiceService::generate($order)`: Blade template with `barryvdh/laravel-dompdf`; support AR/EN layouts; store in `storage/invoices/`; `GET /orders/{id}/invoice` returns PDF download
- [ ] **Events + broadcasting** — `OrderCreated` (broadcast to `orders.{userId}` + `dashboard.admin`), `OrderStatusChanged` (broadcast + push + email), `RefundProcessed` (broadcast + email); Reverb channels
- [ ] **NATS events** — publish `order.created`, `order.status_changed`, `inventory.updated` for inter-service sync
- [ ] **Shipping** — `ShippingZone` (countries/cities), `ShippingRate` (per zone, weight-based, min order); `ShippingService::calculateRate($address, $weight, $total)`: find zone → get qualifying rate; `getAvailableMethods($address, $cart)`
- [ ] **Tax** — behind `feature:taxes`; `TaxService::calculateTax($items, $address)`: configurable rates per zone; return breakdown
- [ ] **Queue jobs** — `ProcessOrder` (inventory + payment), `SendOrderConfirmation` (email), `ProcessRefund` (Stripe), `SyncInventory` (cross-channel), `PublishNatsEvent`
- [ ] **Tests** — Unit: `CartService` (add/merge/total), `CouponService` (validate/calculate all scenarios), `OrderStateMachine` (all transitions), `StripeService` (mock Stripe API), `RefundService` (partial/full/over-refund); Feature: full checkout flow (cart→order→payment), cancel order (restore inventory), webhook handling (valid/invalid signature, idempotent), guest cart merge, PDF invoice generation, admin order management

### 📊 Phase 5: Backend API — CMS, Settings, Reports

- [ ] **Banner CRUD** — `BannerController` (admin CRUD + reorder), public `GET /banners` active only; `Banner` model with `Translatable` trait, `active()` scope checks `is_active` + date range; `BannerService` with cache invalidation
- [ ] **Slider CRUD** — `SliderController` + `SliderItemController`; `Slider` → has many `SliderItem`; both use `Translatable`; public `GET /sliders/{id}` returns items sorted by position
- [ ] **CMS pages** — `PageController` + `PageBlock` management; admin: create/edit pages with blocks (text/image/html/video); public `GET /pages/{slug}` returns published pages with blocks; use `Translatable` on `Page` and `PageBlock.content`
- [ ] **Media management** — `MediaController`: `POST /media/upload` (validate type: jpeg/png/webp, max 10MB), `GET /media` (paginated library), `DELETE /media/{id}`; queue `ProcessMediaUpload` job for resize (150/400/800/1200px) + WebP conversion via `intervention/image`
- [ ] **Landing page endpoint** — `GET /api/v1/landing`: aggregate active banners + featured products + new arrivals + sliders + collections; cache 5 min; invalidate on CMS/product changes
- [ ] **Settings CRUD** — `SettingService` with `get()`, `set()`, `getGroup()`, `getBulk()`; Redis cache (forever, invalidate on update); `SettingController`: `GET /settings` (grouped), `PUT /settings` (bulk update); public `GET /settings/public` (whitelisted keys only)
- [ ] **Theme configuration** — `ThemeConfig` model per app (web/dashboard/pos); `ThemeController`: `GET /theme/{app}`, `PUT /theme/{app}`, `POST /theme/{app}/reset`
- [ ] **App metadata** — `AppMetadata` model per app (web/dashboard/pos/mobile); JSON: app name, icon URLs, colors, favicon, SEO defaults; `GET /api/v1/apps/{app}/metadata`
- [ ] **Notifications** — `NotificationService`: `notify()` creates DB notification + FCM push + email; `NotificationController`: `GET /notifications` (paginated), `PUT /{id}/read`, `POST /mark-all-read`, `GET /unread-count`
- [ ] **FCM push** — `kreait/laravel-firebase` integration; `PushNotificationService::send()` with token management + cleanup; `sendToTopic()` for broadcast; queue on `notifications` queue
- [ ] **Reports** — `ReportService`: `salesSummary()`, `revenueByPeriod()`, `topProducts()`, `customerStats()`, `inventoryReport()`, `dashboardOverview()`; `ReportController` with date range filtering; `GenerateDailyReport` cron job
- [ ] **Reviews** — `ReviewController` behind `feature:reviews` middleware; `ReviewService`: create (check verified purchase), approve/reject (admin); `Review` model with `pending/approved/rejected` status; auto-update `products.avg_rating` + `review_count` via observer; `NewReview` broadcast event
- [ ] **Wishlist** — `WishlistController` behind `feature:wishlist` middleware; toggle endpoint (add/remove); `ProductResource` includes `is_wishlisted` for authenticated users
- [ ] **Address CRUD** — `AddressController`: CRUD + `PUT /{id}/default`; validate via form request; `Address` model with geolocation fields
- [ ] **Search** — `GET /api/v1/search?q=term&type=products,categories`; PostgreSQL full-text search with `tsvector` or `ILIKE` fallback; max 10 suggestions; debounce-friendly
- [ ] **CurrencyService** — `convert()`, `getRate()` (Redis-cached 5min), `getAllRates()`, `recordRateSnapshot()` (hourly cron), `getRateHistory()` (with stats: min/max/avg/change%), `syncExternalRates()`, `getBaseCurrency()` (cached forever)
- [ ] **Currency CRUD** — `CurrencyController`: public `GET /currencies`, `GET /currencies/convert`, `GET /currencies/rates`; admin `POST/PUT/DELETE /currencies`, `PUT /{id}/set-base`; `Currency` model (ISO 4217, `decimal_digits`, `is_base`, `symbol`, `symbol_ar`, `format`, `position`)
- [ ] **Exchange rates** — `ExchangeRate` model (multi-source: market/central_bank/api/manual, priority-ordered, buy/sell spread); admin CRUD + history + sync; `ExchangeRateHistory` for charts; `CurrencyConversion` audit log
- [ ] **Exchange rate cron** — `Schedule::call(fn() => app(CurrencyService::class)->recordRateSnapshot())->hourly()`
- [ ] **ExchangeRateUpdated broadcast** — Reverb event to `currencies.public` + `dashboard.admin` channels on rate change
- [ ] **Seed currencies** — USD (base, 2 decimals), SYR (0 decimals, ل.س), EUR, SAR, AED, TRY; seed USD→SYR rates: market (14500) + central_bank (12500)
- [ ] **Deep link verification endpoints** — serve `/.well-known/apple-app-site-association` (iOS Universal Links) and `/.well-known/assetlinks.json` (Android App Links) via Nginx or Laravel route; `DeepLinkController::resolve()` for `GET /api/v1/deep-link/resolve?url=`; `GET /api/v1/products/resolve?slug=`; rate-limit resolve endpoints 60/min; `config/deeplinks.php` for app identifiers; Artisan commands `deeplink:generate-apple` and `deeplink:generate-android`
- [ ] **Tests:** CMS endpoints (banner CRUD, slider CRUD, page CRUD, media upload), settings (CRUD, public endpoint, cache invalidation), reports (sales summary, revenue, top products, dashboard overview), reviews (create, moderate, rating calculation, feature toggle), wishlist (toggle, feature toggle), currencies (convert, rates, history, seed verification), deep links (resolve product/category/order, verification file serving, rate limiting)

### 🏪 Phase 6: Backend API — POS

- [ ] **POS shift management** — `PosShift` model: `user_id`, `store_id`, `opened_at`, `closed_at`, `opening_balance`, `closing_balance`, `expected_balance`, `notes`, `status` (open/closed); `POST /pos/shifts/open` (validate no existing open shift, set opening balance), `POST /pos/shifts/close` (require cash count, compare expected vs actual), `GET /pos/shifts/current` (running totals)
- [ ] **POS order creation** — `POST /api/v1/pos/orders`: accept `items[]` (variant_id, qty, unit_price, discount), `payment_method` (cash/card), `customer_id?`, `discount?`; create order + payment + shift transaction in single DB transaction; deduct inventory; return receipt data (items, totals, payment, change)
- [ ] **POS transaction recording** — `PosTransaction` model: `shift_id`, `order_id`, `type` (sale/refund/cash_in/cash_out), `amount`, `payment_method`; auto-created on POS order, refund, or cash drawer operations
- [ ] **Quick product lookup** — `GET /api/v1/pos/products?q=term`: optimized search by name (`ILIKE`), SKU (exact), barcode (exact); return top 20 matches with variant + price + stock; DB indexes on `product_variants.sku` and `product_variants.barcode`
- [ ] **POS refund** — `POST /api/v1/pos/orders/{id}/refund`: validate original order is POS + not already refunded; restore inventory; create refund transaction on shift; require `pos.refund` permission
- [ ] **Shift summary/report** — `GET /api/v1/pos/reports/daily?date=`: total sales, order count, avg order value, payment method breakdown, refund total, cash in/out, top 10 products; computed from shifts + transactions
- [ ] **Reverb events** — `POSOrderCompleted` (broadcast to `dashboard.admin`), `ShiftClosed` (broadcast to `dashboard.admin`); enable real-time POS activity on dashboard
- [ ] **Tests** — Unit: POS order creates payment + shift transaction + deducts inventory atomically, rollback on failure; Feature: full POS flow (open shift → sell items → cash in/out → close shift), POS refund restores inventory, product search by SKU/barcode/name, daily report accuracy, shift balance calculation

### 🌐 Phase 7: Web Store (callme-front)

- [ ] **Initialize project** — `npx create-next-app@latest callme-front` with App Router, TypeScript strict, ESLint; install `tailwindcss@4`, `@tailwindcss/postcss`; configure `next.config.ts` with `images.remotePatterns` for API domain
- [ ] **Tailwind CSS 4 + dynamic theming** — `@theme` block in `globals.css` with CSS custom properties for all colors/radii/fonts; `ThemeProvider` fetches `GET /api/v1/theme/web` and applies CSS variables to `:root`; support dark mode via `prefers-color-scheme` + manual toggle
- [ ] **API client** — Axios instance with base URL from env, auth interceptor (attach JWT from cookie/localStorage), refresh interceptor (auto-refresh on 401), `Accept-Language` header from locale, error interceptor (standardized error handling)
- [ ] **Auth** — `AuthProvider` context with `user`, `login()`, `logout()`, `register()`, `isAuthenticated`; `useAuth()` hook; store JWT in httpOnly cookie (via auth service) or secure localStorage; `middleware.ts` for protected routes; auth pages: login, register, forgot password, reset password
- [ ] **TanStack Query** — `QueryClientProvider` in root layout; configure `staleTime: 5min`, `gcTime: 30min`; custom hooks: `useProducts()`, `useProduct(slug)`, `useCategories()`, `useCart()`, `useOrders()`, etc.; prefetch in Server Components where possible
- [ ] **Zustand stores** — `useCartStore` (items, addItem, removeItem, updateQty, clear, coupon); `useAuthStore` (user, token, setUser, logout); `useUIStore` (sidebarOpen, mobileNavOpen, searchOpen)
- [ ] **Layout** — `Header` (logo, nav, search bar, locale switcher, currency selector, cart icon with count, user menu), `Footer` (links, social, newsletter), `MobileNav` (hamburger drawer), `Breadcrumbs`; all components use `next-intl` for strings
- [ ] **Home page** — Server Component fetching `GET /landing`; render `HeroSlider` (Swiper.js), `BannerGrid`, `FeaturedProducts` carousel, `NewArrivals`, `CollectionCards`; `generateMetadata` from settings
- [ ] **Category page** — `app/categories/[slug]/page.tsx`; fetch category + products; `CategorySidebar` (tree), `ProductGrid` with filters (price range, brand, sort), infinite scroll or pagination
- [ ] **Product listing** — `app/products/page.tsx`; `FilterSidebar` (categories, brands, price range, rating), `SortSelect`, `ProductCard` grid, `Pagination` or infinite scroll; URL-based filter state (`?category=&brand=&min_price=`)
- [ ] **Product detail** — `app/products/[slug]/page.tsx`; `ProductGallery` (thumbnail carousel + zoom), `VariantSelector`, `PriceDisplay`, `AddToCartButton`, `ProductTabs` (description, specifications, reviews), `RelatedProducts`; `generateMetadata` with product OG image
- [ ] **Search** — `app/search/page.tsx`; `SearchBar` with debounced autocomplete (TanStack Query); results page with filters; search history in localStorage
- [ ] **Cart page** — `app/cart/page.tsx`; `CartItemRow` (image, name, variant, qty selector, remove, line total), `CartSummary` (subtotal, shipping estimate, coupon input, total), `ProceedToCheckout` button; empty cart state
- [ ] **Checkout flow** — multi-step: `AddressStep` (select existing or add new), `ShippingStep` (select method + rate), `PaymentStep` (Stripe Elements or COD), `ReviewStep` (confirm order); `useCheckout()` hook managing flow state; create order on confirm; redirect to order confirmation page
- [ ] **Stripe** — `@stripe/react-stripe-js` + `@stripe/stripe-js`; `PaymentElement` in checkout; handle `payment_intent.succeeded` client redirect; display payment errors
- [ ] **Map address picker** — Leaflet (`react-leaflet`) with `MapContainer`, `LocationPicker` (click to set lat/lng), reverse geocode to fill address fields; default center on user's location if permitted
- [ ] **Profile** — `app/account/page.tsx`; edit name/email/phone; `app/account/addresses/page.tsx` (address CRUD); `app/account/settings/page.tsx` (locale, currency, notifications preferences)
- [ ] **Order history** — `app/account/orders/page.tsx` (list with status badges), `app/account/orders/[id]/page.tsx` (detail with timeline, items, payment info, invoice download)
- [ ] **Wishlist** — `app/account/wishlist/page.tsx`; product cards with remove and add-to-cart; behind `feature:wishlist` toggle
- [ ] **Notifications** — `app/account/notifications/page.tsx`; unread count in header bell; mark as read; real-time updates via WebSocket
- [ ] **Smart App Banner & Deep Links** — iOS: `<meta name="apple-itunes-app" content="app-id=APP_ID, app-argument=URL">` on all pages via `layout.tsx`; Android: custom `SmartAppBanner.tsx` component (detects Android mobile UA, shows install/open banner with `intent://` URL, dismissible, persists dismiss in localStorage for 7 days); `generateDeepLinkUrl()` utility mapping web paths to app URLs; banner included in root layout, hidden on desktop
- [ ] **PWA** — `manifest.json` with app name, icons, theme color; service worker for offline fallback page + asset caching; install prompt component
- [ ] **WebSocket** — Laravel Echo + Pusher.js connected to Reverb; listen for `OrderStatusChanged`, `ExchangeRateUpdated`, `FeatureToggleUpdated`, notifications
- [ ] **SEO** — `generateMetadata` on every page (title, description, OG image, canonical URL); structured data (JSON-LD) for products, organization, breadcrumbs; sitemap generation
- [ ] **Responsive design** — mobile-first breakpoints (sm/md/lg/xl); test on 320px, 375px, 768px, 1024px, 1440px widths; touch-friendly tap targets (48px minimum)
- [ ] **Dark mode** — `ThemeProvider` with system preference detection + manual toggle; all components use CSS variables; persist preference in localStorage
- [ ] **`next-intl` setup** — `en.json` and `ar.json` message files with ~300+ keys across 18 namespaces; `NextIntlClientProvider` in layout; `useTranslations()` in all components; RTL via `dir` attribute on `<html>`
- [ ] **Dockerfile** — multi-stage build (install → build → production); Nginx serving; health check endpoint
- [ ] **Tests:** Unit (Vitest): API client interceptors, Zustand stores, utility functions, currency formatting; Component (RTL): ProductCard, CartItemRow, VariantSelector, SearchBar, SmartAppBanner; E2E (Playwright): home→product→cart→checkout flow, auth flow, search flow, deep link redirect flow; Accessibility: axe-core on all pages; i18n: all keys present in both locales

### 📊 Phase 7.5: Web Store — Currency Display

- [ ] **Currency hooks** — `useCurrencies()` (fetch active currencies via TanStack Query), `useCurrencyRates()` (fetch rates for base currency), `useConvert(amount, from, to)` (client-side conversion using cached rates); all auto-refresh on `ExchangeRateUpdated` WebSocket event
- [ ] **`formatPrice()` utility** — format amount per currency config: symbol position (before/after), decimal digits, thousands separator, decimal separator; support Arabic numerals when locale is AR; memoize formatting objects
- [ ] **`<PriceDisplay>` component** — props: `amount`, `currency?` (default: user's selected), `showOriginal?` (show USD beneath); auto-converts from USD to display currency; shows loading skeleton during rate fetch; graceful fallback if conversion fails
- [ ] **`<CurrencySelector>`** — dropdown in header showing active currencies with flag/symbol; persists selection to Zustand store + localStorage; updates all `PriceDisplay` instances reactively
- [ ] **Zustand store** — `useCurrencyStore`: `displayCurrency` (default 'USD'), `setDisplayCurrency()`, `rates` cache; persisted to `localStorage` via Zustand `persist` middleware
- [ ] **SYR formatting** — 0 decimal digits, symbol ل.س after amount, Arabic numerals in AR locale (e.g., ١٤٬٥٠٠ ل.س); test both `en` + `ar` locale rendering
- [ ] **Checkout rate locking** — on checkout start, fetch locked rate from `GET /currencies/convert` (server-side); display locked rate to user ("1 USD = 14,500 SYR"); use locked rate for final order total; show warning if rate changed since page load
- [ ] **WebSocket listener** — listen for `ExchangeRateUpdated` event; invalidate TanStack Query cache for rates; show subtle toast ("Exchange rates updated") if user is browsing
- [ ] **Tests** — Unit (Vitest): `formatPrice()` for USD, SYR, EUR with EN and AR locales; `useConvert()` hook returns correct amounts; Component (RTL): `PriceDisplay` renders correct format, `CurrencySelector` changes display currency; E2E (Playwright): select SYR → all prices update, checkout shows locked rate

### 📋 Phase 8: Dashboard (callme-dashboard)

- [ ] **Initialize project** — `npx create-next-app@latest callme-dashboard` with App Router + TypeScript; install `shadcn/ui` (init + add all needed components), `tailwindcss@4`, `@tanstack/react-query`, `@tanstack/react-table`, `react-hook-form`, `zod`, `recharts`, `next-intl`, `zustand`, `axios`, `@hello-pangea/dnd` (drag-drop)
- [ ] **shadcn/ui setup** — `npx shadcn@latest init`; add components: Button, Input, Select, Dialog, Sheet, Table, Card, Badge, Tabs, Dropdown, Toast, Command, DataTable, Calendar, Form; configure theme with CSS variables
- [ ] **Tailwind CSS 4 + dark mode** — `@theme` block in `globals.css`; dark mode via `class` strategy; system preference detection + manual toggle; all component colors via CSS variables
- [ ] **Dashboard layout** — `DashboardLayout`: collapsible `Sidebar` (nav groups: Dashboard, Catalog, Orders, Customers, Inventory, CMS, Users, Reports, Settings), `Topbar` (search command, locale switcher, currency selector, notifications bell, user menu), `Breadcrumbs`; mobile: sidebar as Sheet drawer
- [ ] **Auth + permissions** — `AuthProvider` with JWT from auth service; `useAuth()` hook with `user`, `permissions`, `hasPermission()`; `middleware.ts` redirects to login if unauthenticated; `PermissionGate` component hides UI for unauthorized users; login page with email/password
- [ ] **Dashboard overview** — KPI cards (today's orders, revenue, new customers, pending orders), revenue chart (Recharts line chart, 7/30/90 day), recent orders table, low stock alerts, recent activity feed; fetch from `GET /reports/dashboard`; auto-refresh via polling or WebSocket
- [ ] **Product management** — `ProductDataTable` (TanStack Table with search, filter by status/category/brand, bulk actions: activate/deactivate/delete), `ProductForm` (React Hook Form + Zod: name in EN/AR, slug, description, price, variants sub-form, image upload with drag-reorder, SEO fields), `ProductImportDialog` (CSV upload with preview), `ProductExportButton`
- [ ] **Category management** — `CategoryTree` component (drag-drop reordering via `@hello-pangea/dnd`, nested visually), `CategoryForm` (name in EN/AR, slug, parent select, image upload)
- [ ] **Brand management** — `BrandDataTable` + `BrandForm` (name in EN/AR, slug, logo upload)
- [ ] **Collection management** — `CollectionDataTable` + `CollectionForm` (name in EN/AR, type: manual/automated, product selector or rule builder)
- [ ] **Order management** — `OrderDataTable` (filter by status, date range, customer; color-coded status badges), `OrderDetail` page (timeline, items table, payment info, customer info, status update dropdown with confirmation, refund dialog), `OrderInvoice` (download PDF button)
- [ ] **Customer management** — `CustomerDataTable` (search, filter by registration date), `CustomerDetail` (profile info, order history, addresses, total spent, review history)
- [ ] **Inventory management** — `InventoryDataTable` (stock levels, low-stock highlight, search by SKU), `StockAdjustForm` (adjust qty with reason), `MovementHistory` (timeline of all movements per SKU), `BulkAdjustDialog` (CSV import), `LowStockAlerts` badge in sidebar
- [ ] **Coupon management** — `CouponDataTable` + `CouponForm` (code, type, value, limits, date range, product/category targeting); behind `feature:coupons` toggle
- [ ] **Review moderation** — `ReviewDataTable` (filter by status: pending/approved/rejected), approve/reject actions, product link; behind `feature:reviews` toggle
- [ ] **CMS — Banners** — `BannerDataTable` + `BannerForm` (title in EN/AR, image upload, link, date range, position); drag-reorder
- [ ] **CMS — Sliders** — `SliderDataTable` + `SliderForm` with nested `SliderItemForm` (title in EN/AR, image, link, position)
- [ ] **CMS — Page builder** — `PageDataTable` + `PageEditor` with `PageBlockEditor`: drag-drop block reordering, block types (text/rich-text, image, HTML, video, product grid), each block has EN/AR content; preview mode
- [ ] **CMS — Landing page editor** — visual editor for home page sections: slider selection, banner layout, featured products, collections; preview button
- [ ] **CMS — Media library** — `MediaLibrary` grid view with upload dropzone, search, delete; show all sizes; copy URL button
- [ ] **User management** — `UserDataTable` (from auth service), `UserForm` (create/edit, role assignment), activate/deactivate actions; require `users.manage` permission
- [ ] **Role management** — `RoleDataTable` + `RoleForm` with permission matrix (grouped checkboxes); require `roles.manage`
- [ ] **Reports** — `SalesReport` (table + chart, date range picker, export CSV), `ProductReport` (top products bar chart), `CustomerReport` (new vs returning, LTV), `InventoryReport` (stock value, low stock, out of stock)
- [ ] **Settings — General** — store name, description, logo upload, contact info, social links, timezone, default locale/currency
- [ ] **Settings — Payment** — Stripe keys config, COD toggle, payment method toggles; behind feature toggles
- [ ] **Settings — Shipping** — zone CRUD with map, rate management per zone
- [ ] **Settings — Tax** — tax rules per zone; behind `feature:taxes` toggle
- [ ] **Settings — Notifications** — email template toggles, push notification toggles, notification preferences
- [ ] **Feature toggle manager** — `FeatureTogglePage`: list all toggles with on/off switches, bulk update, config editor per toggle; broadcast changes to all apps
- [ ] **Theme editor** — color pickers for primary/secondary/accent, font selector, border radius slider, live preview panel; save to `PUT /theme/dashboard`
- [ ] **App metadata manager** — per-app (web/dashboard/pos/mobile) SEO + branding config (name, icons, colors)
- [ ] **Notification center** — bell icon with unread count; dropdown with recent notifications; mark as read; link to relevant page; real-time via WebSocket
- [ ] **WebSocket** — Laravel Echo + Reverb: listen for `OrderCreated`, `InventoryLowStock`, `NewReview`, `FeatureToggleUpdated`, `ExchangeRateUpdated`; display toasts + update counters in real-time
- [ ] **`next-intl` setup** — `en.json` and `ar.json` with ~250+ keys across 16 namespaces; RTL layout support; all component strings via `useTranslations()`
- [ ] **Responsive design** — sidebar collapses on mobile; data tables scroll horizontally; forms stack vertically; touch-friendly targets
- [ ] **Dockerfile** — multi-stage build; Nginx serving; health check
- [ ] **Tests** — Unit (Vitest): Zustand stores, utility functions, Zod schemas; Component (RTL): DataTable rendering + sorting + filtering, Form validation, PermissionGate, ThemeEditor; E2E (Playwright): login → dashboard overview, product CRUD flow, order status update flow, settings save flow; Accessibility: axe-core on all pages; i18n: all keys present in both locales

### 📊 Phase 8.5: Dashboard — Currency Manager

- [ ] **Currency Manager page** — `app/settings/currencies/page.tsx` with tabs layout; accessible from Settings sidebar nav; require `settings.currencies` permission
- [ ] **Currencies tab** — `CurrencyDataTable` (TanStack Table: code, name, symbol, decimals, is_base badge, is_active toggle); `AddCurrencyDialog` / `EditCurrencyDialog` (React Hook Form + Zod: code ISO 4217, name in EN/AR, symbol, symbol_ar, decimal_digits, format pattern); delete with confirmation
- [ ] **Exchange Rates tab** — `ExchangeRateDataTable` (base→target pair, rate, buy/sell rates, source badge, priority, last updated); inline editing for rate/buy/sell; `AddRateDialog` (select currencies + source + rate values); delete rate; filter by base currency and source
- [ ] **Rate History tab** — Recharts line chart showing rate over time; period selector (7d/30d/90d/1y); currency pair selector; source filter; stats display (current, min, max, avg, change%); responsive chart
- [ ] **Currency Converter tab** — quick convert widget: from/to currency selects, amount input, convert button; show result with rate source and inverse rate; source toggle for SYR (market vs central bank); useful for admin verification
- [ ] **Conversion Log tab** — `ConversionLogDataTable` (TanStack Table: date, from→to, original amount, converted amount, rate used, source, type: order/display, order ID link); date range filter; export CSV
- [ ] **Set base currency** — action button on currency row; confirmation dialog ("This will recalculate all exchange rates"); calls `PUT /currencies/{id}/set-base`
- [ ] **Sync rates button** — triggers `POST /exchange-rates/sync`; shows loading spinner; toast on success/failure; displays last sync timestamp
- [ ] **Real-time rate updates** — WebSocket listener for `ExchangeRateUpdated`; auto-refresh rate table and chart; show toast ("USD→SYR rate updated to 14,600")
- [ ] **Tests** — Component (RTL): CurrencyDataTable renders + sorts, ExchangeRateDataTable inline editing, rate history chart renders, converter calculates correctly; E2E (Playwright): create currency → add rate → verify in converter → check history; Accessibility: all form dialogs accessible

### 🏪 Phase 9: POS (callme-pos)

- [ ] **Initialize Next.js 16 project** — `npx create-next-app@latest callme-pos` with App Router + TypeScript; install `tailwindcss@4`, `zustand`, `@tanstack/react-query`, `dexie` (IndexedDB), `react-hot-toast`, `next-intl`, `socket.io-client`, `zod`, `quagga2` (barcode), `react-barcode`, `react-to-print`, `howler` (audio); configure `pnpm-workspace.yaml`
- [ ] **Tailwind CSS 4 + POS theme** — `@theme` block in `globals.css` with POS-specific design tokens; large touch targets (min 48px); high contrast for bright environments; dark mode for night shifts; `theme.json` integration with `GET /api/v1/theme/pos`
- [ ] **POS terminal layout** — split-screen: left (product grid, 70%) + right (cart panel, 30%); top bar: shift info, clock, cashier name, status indicators (online/offline), locale/currency switcher; fixed bottom bar: payment buttons; `POSLayout` with no scroll on main container; fullscreen capable
- [ ] **Auth (PIN + password login)** — `POSLoginScreen` with numpad-style PIN entry (4-6 digits); first login via email+password, then subsequent logins via PIN; PIN stored as bcrypt hash in backend per user; `usePOSAuth()` hook; auto-lock after 5 min inactivity; re-authenticate with PIN to resume; JWT stored in memory (not localStorage for security)
- [ ] **Product grid with category bar** — horizontal scrollable `CategoryBar` at top of product area (tabs with icons); `ProductGrid` below (responsive grid: 4-6 columns depending on screen); `ProductTile` showing image, name, price, stock indicator; pagination via "Load More" or infinite scroll; category selection filters grid; show out-of-stock products as greyed out with "Out of Stock" overlay
- [ ] **Product search** — search input above product grid; debounced query to `GET /api/v1/products?search=`; instant filtering of local cache first, then API results; keyboard shortcut (F3 or `/`) focuses search; clear button; show recent searches
- [ ] **Barcode scanner (USB + camera)** — USB scanner: listen for `keydown` events, detect rapid keystrokes as barcode input, lookup product by `barcode` field; camera scanner: `quagga2` for camera-based scanning, toggle button in search bar; on successful scan: add product to cart or navigate to product if variants exist; play beep sound on scan (`howler`)
- [ ] **Cart panel (add, remove, qty, discount)** — `CartPanel` component: scrollable item list, each row shows name, variant, unit price, qty controls (−/+), line total, remove button (swipe or X); `CartSummary` at bottom: subtotal, discounts, tax, total; `DiscountDialog`: per-item discount (% or fixed) or cart-wide discount; Zustand store `usePOSCartStore` with `items[]`, `addItem()`, `removeItem()`, `updateQty()`, `applyItemDiscount()`, `applyCartDiscount()`, `clear()`
- [ ] **Variant selector** — when product with variants is tapped: show `VariantSelectorDialog` with option groups (e.g., Color, Size) as selectable chips; display variant-specific price and stock; disable out-of-stock combinations; auto-select if single variant; add selected variant to cart
- [ ] **Customer selector** — `CustomerSelectorDialog`: search customers by name/phone/email via `GET /api/v1/customers?search=`; show recent customers; "Walk-in" default (no customer); "Quick Add Customer" form (name + phone); selected customer shown in cart panel header; customer's address auto-fills for delivery orders
- [ ] **Coupon application** — `CouponInput` in cart panel: enter code, validate via `POST /api/v1/coupons/validate`; show discount preview; apply to cart; remove coupon button; show error for invalid/expired coupons; behind `feature:coupons` toggle
- [ ] **Hold / recall orders** — "Hold" button saves current cart to Zustand + localStorage with optional note; `HeldOrdersDrawer` lists held orders with timestamp, items count, total, note; "Recall" loads held order back into cart; limit 20 held orders; auto-clear held orders older than 24h
- [ ] **Payment — Cash** — `CashPaymentDialog`: large numpad for entering tendered amount; show total due prominently; calculate and display change; quick-amount buttons ($5, $10, $20, $50, $100, Exact); SYR equivalents when in SYR mode; confirm button enabled only when tendered ≥ total; print receipt after confirmation
- [ ] **Payment — Card (Stripe terminal)** — `CardPaymentDialog`: create payment intent via `POST /api/v1/pos/payments/card`; display "Waiting for card…" with amount; handle success/failure/cancel; Stripe Terminal SDK integration for physical reader; fallback to manual card entry; show confirmation with last 4 digits
- [ ] **Payment — Split** — `SplitPaymentDialog`: split between cash + card; show remaining balance; process cash portion first, then card; show combined receipt; support partial payments (pay later for regulars)
- [ ] **Receipt generation (thermal + PDF)** — `ReceiptTemplate` component: store name, address, phone, receipt #, date/time, cashier, items list, totals, payment method, barcode (order ID); `react-to-print` for thermal printer (80mm width); PDF generation for email receipt; `PrintReceiptButton` auto-prints on sale completion (configurable); receipt includes dual currency totals when enabled
- [ ] **Shift management (open, close, reconciliation)** — `OpenShiftDialog`: starting cash amount entry via numpad; creates shift via `POST /api/v1/pos/shifts/open`; `CloseShiftDialog`: enter actual cash in drawer, system shows expected cash, calculates difference (over/short), notes field; `POST /api/v1/pos/shifts/close` with reconciliation data; shift status shown in top bar; prevent sales without open shift
- [ ] **Shift reports** — `ShiftReportDialog` (accessible during and after shift): total sales count, total revenue, payment breakdown (cash/card/split), discounts given, returns processed, average transaction value, items sold by category; print shift report; `GET /api/v1/pos/shifts/{id}/report`
- [ ] **Return processing** — `ReturnDialog`: search original order by ID or barcode; select items to return (partial return support); reason selection (defective, wrong item, customer request); refund method (original payment, cash, store credit); stock adjustment toggle; create return via `POST /api/v1/pos/returns`; print return receipt
- [ ] **Offline mode (Dexie.js + service worker)** — `Dexie` database with tables: `products`, `categories`, `customers`, `pendingOrders`, `pendingPayments`, `config`; service worker caches all static assets + API responses; `next-pwa` configuration; sync status indicator in top bar (🟢 online, 🟡 syncing, 🔴 offline)
- [ ] **Product cache sync** — on app start and every 15 minutes: fetch products with `If-Modified-Since` header; store in Dexie `products` table; delta sync via `GET /api/v1/products?updated_after=`; invalidate on `ProductUpdated` WebSocket event
- [ ] **Pending order sync** — offline orders saved to Dexie `pendingOrders` with unique local ID; when back online: sync queue processes orders sequentially via `POST /api/v1/pos/orders`; show sync progress; handle conflicts (e.g., product out of stock during offline); retry with exponential backoff; max 3 retries then flag for manual review
- [ ] **Reconnect auto-sync** — `useOnlineStatus()` hook monitors `navigator.onLine` + periodic ping to API; on reconnect: trigger pending order sync, refresh product cache, re-establish WebSocket; show "Back online — syncing X orders" toast
- [ ] **WebSocket (inventory updates)** — connect to Laravel Reverb via `socket.io-client`; listen: `InventoryUpdated` (update local product stock), `ProductUpdated` (refresh product), `ExchangeRateUpdated` (update rates), `ShiftClosed` (notification); reconnect logic with exponential backoff
- [ ] **PWA (manifest, install)** — `manifest.json` with POS icon, `display: standalone`, orientation locked to landscape for tablets; install prompt banner; offline page fallback; app shortcut for quick launch
- [ ] **Audio feedback (barcode beep)** — `howler` library; play beep on successful barcode scan; play subtle click on button taps (optional, configurable); play error sound on failed scan; mute toggle in settings
- [ ] **Dockerfile** — multi-stage build (`node:22-alpine` → build → `nginx:alpine` serve); health check endpoint; env vars at runtime via `entrypoint.sh` replacing `__NEXT_PUBLIC_*__` placeholders
- [ ] **Tests** — Unit (Vitest): Zustand POS cart store (add, remove, qty, discount, clear), offline sync queue logic, barcode input parser, change calculator, shift reconciliation math; Component (RTL): ProductGrid renders tiles, CartPanel updates totals, PaymentDialog flows, VariantSelector, ReceiptTemplate; E2E (Playwright): full sale flow (open shift → search product → add to cart → cash payment → receipt → close shift), return flow, hold/recall flow, split payment; Offline E2E: disconnect network → create sale → reconnect → verify sync; i18n: all keys present in `en.json` + `ar.json`; Accessibility: keyboard-only navigation for all POS flows

### 🏪 Phase 9.5: POS — Currency Display

- [ ] **`usePOSCurrency()` hook** — custom hook wrapping `useCurrencies()` + `useCurrencyRates()` from TanStack Query; exposes `toSYR(usdAmount)`, `toUSD(syrAmount)`, `formatSYR(amount)`, `formatUSD(amount)`, `formatPrice(amount, currencyCode)`, `currentRate`, `rateSource`, `lastUpdated`; auto-refreshes rates every 5 minutes via `refetchInterval`; uses cached rates from Dexie when offline
- [ ] **Dual currency display in cart panel** — every price in `CartPanel` shows both USD and SYR: line items show primary currency in normal size + secondary in smaller muted text; `CartSummary` totals show both currencies prominently; configurable primary currency (default USD, switchable to SYR); `DualPrice` component: `<DualPrice amount={19.99} />` → "$19.99 / 289,855 ل.س"
- [ ] **Exchange rate indicator in POS header** — `ExchangeRateIndicator` component in top bar: shows "1 USD = 14,500 ل.س" with rate source badge (market/central); last updated timestamp; blinking indicator when rate is stale (>10 min old); click to refresh manually; shows ⚠️ if rate fetch failed
- [ ] **Cash payment in SYR** — `CashPaymentDialog` currency toggle: switch between USD and SYR mode; in SYR mode: total shown in SYR, numpad enters SYR amounts, change calculated in SYR; quick-amount buttons show SYR denominations (5000, 10000, 50000, 100000); mixed payment: accept SYR cash + calculate remaining in USD; store both currency amounts in order
- [ ] **Receipt: dual currency totals + rate used** — `ReceiptTemplate` updated: line items show primary currency, subtotal/discount/tax/total show both USD + SYR side by side; bottom of receipt shows "Exchange Rate: 1 USD = 14,500 SYR (Market)" and timestamp; if paid in SYR: "Tendered: 300,000 ل.س / Change: 10,145 ل.س"
- [ ] **Auto-refresh rates every 5 minutes** — TanStack Query `refetchInterval: 5 * 60 * 1000` on rates query; also refresh on `ExchangeRateUpdated` WebSocket event; store fetched rates in Dexie for offline fallback; show subtle toast when rate changes by >1% ("Rate updated: 1 USD = 14,600 SYR"); lock rate at checkout start (use server-side `GET /currencies/convert`)
- [ ] **Admin configurable: which currencies to show in POS** — fetch POS currency config from `GET /api/v1/settings/pos`; settings include: `pos_primary_currency`, `pos_secondary_currency`, `pos_show_dual_prices`, `pos_cash_currencies` (which currencies accepted for cash); respect config in all POS components; dashboard settings page for configuration
- [ ] **Tests** — Unit (Vitest): `usePOSCurrency()` hook conversion accuracy (USD→SYR, SYR→USD), `formatSYR()` with 0 decimals and ل.س symbol, `formatUSD()` with 2 decimals and $ symbol, change calculation in both currencies, mixed currency payment math; Component (RTL): `DualPrice` renders both currencies, `ExchangeRateIndicator` shows rate and staleness, `CashPaymentDialog` currency toggle switches numpad mode, `ReceiptTemplate` shows dual totals; E2E (Playwright): switch to SYR mode → process cash sale → verify receipt shows SYR amounts; offline: verify cached rates used when disconnected

### 📱 Phase 10: Mobile App (Flutter)

- [ ] **Initialize Flutter project** — `flutter create call_me_app_mobile`; configure `analysis_options.yaml` with strict rules; set min SDK to latest stable; add all dependencies to `pubspec.yaml` (flutter_bloc, go_router, dio, get_it, injectable, freezed, hive, cached_network_image, flutter_map, firebase_messaging, shorebird, app_links, etc.)
- [ ] **Clean architecture** — create folder structure: `lib/core/` (api, di, errors, theme, widgets, utils), `lib/features/{feature}/` each with `data/` (datasources, models, repositories), `domain/` (entities, repositories, usecases), `presentation/` (bloc, pages, widgets); shared `lib/l10n/` for ARB files
- [ ] **Dependency injection** — `GetIt` + `injectable` with `@module`, `@singleton`, `@lazySingleton`, `@injectable` annotations; `injectable.config.dart` auto-generated; register Dio, repositories, BLoCs, services
- [ ] **Dio HTTP client** — base URL from env/config; `AuthInterceptor` (attach JWT from secure storage, auto-refresh on 401); `LocaleInterceptor` (attach `Accept-Language`); `CurrencyInterceptor` (attach `X-Currency`); `LoggingInterceptor` (debug mode); `ErrorInterceptor` (map DioException → typed Failure)
- [ ] **GoRouter navigation** — define all routes mirroring web URL patterns: `/products/:slug`, `/categories/:slug`, `/collections/:slug`, `/orders/:id`, `/cart`, `/search`, `/account/*`; `ShellRoute` for bottom nav; `redirect` guard for auth-required routes; named routes for type-safe navigation
- [ ] **Core widgets** — `AppScaffold`, `AppButton`, `AppTextField`, `AppCard`, `AppImage` (cached), `ShimmerLoading`, `EmptyState`, `ErrorState`, `PriceDisplay`, `RatingStars`, `Badge`, `QuantitySelector`
- [ ] **Theme system** — static theme from `ThemeData` + dynamic overrides from `GET /api/v1/theme/mobile`; `AppTheme` class with light/dark variants; use `ColorScheme.fromSeed()` or custom; persist user's dark mode preference in Hive
- [ ] **Auth feature** — `AuthBloc` (events: Login, Register, Logout, CheckAuth, RefreshToken; states: AuthInitial, AuthLoading, Authenticated, Unauthenticated, AuthError); `AuthRepository` with secure token storage (`flutter_secure_storage`); login/register/forgot-password screens; biometric auth via `local_auth`
- [ ] **Home feature** — `HomeBloc` loading landing page data; `HomeScreen` with `SliverAppBar`, `HeroSlider` (carousel_slider), `BannerSection`, `FeaturedProductsSection` (horizontal scroll), `NewArrivalsSection`, `CollectionCards`; pull-to-refresh; cache landing data in Hive
- [ ] **Product list** — `ProductListBloc` with filters (category, brand, price range, sort); `ProductListScreen` with `FilterDrawer`, `SortBottomSheet`, `ProductGrid` (GridView.builder), infinite scroll pagination; URL query params synced with GoRouter
- [ ] **Product detail** — `ProductDetailBloc`; `ProductDetailScreen` with `ProductGallery` (PageView + thumbnails), `VariantSelector` chips, `PriceDisplay`, `AddToCartButton`, `TabBar` (description, specs, reviews), `RelatedProducts` section; share button with deep link URL
- [ ] **Search** — `SearchBloc` with debounced autocomplete via `GET /search?q=`; `SearchScreen` with `SearchBar`, recent searches (Hive), suggestions dropdown, results grid
- [ ] **Barcode scanner** — `mobile_scanner` package; scan barcode/QR → search product by barcode → navigate to product detail; used in search screen
- [ ] **Cart feature** — `CartBloc` (events: AddItem, RemoveItem, UpdateQty, ApplyCoupon, Clear; states with cart items + totals); `CartScreen` with item list, quantity controls, remove swipe, coupon input, summary, checkout button; optimistic updates
- [ ] **Checkout** — `CheckoutBloc` managing multi-step flow; `AddressStep` (select or add new), `ShippingStep` (method + rate), `PaymentStep` (Stripe or COD), `ReviewStep` (confirm); `flutter_stripe` for Stripe Payment Sheet; create order → navigate to order confirmation
- [ ] **Map address picker** — `flutter_map` + OpenStreetMap tiles; `LocationPickerScreen` with draggable marker, current location button, reverse geocode to fill address; `geolocator` for permissions
- [ ] **Orders** — `OrdersBloc`; `OrderHistoryScreen` (list with status badges, infinite scroll), `OrderDetailScreen` (timeline, items, payment, invoice download, cancel button)
- [ ] **Wishlist** — `WishlistBloc`; `WishlistScreen` with product cards, remove and add-to-cart; behind `feature:wishlist` toggle check
- [ ] **Profile** — `ProfileBloc`; `ProfileScreen` (edit name/email/phone), `AddressesScreen` (CRUD), `SettingsScreen` (locale picker, currency picker, dark mode toggle, notification preferences)
- [ ] **FCM notifications** — `firebase_messaging` setup (iOS APNs, Android); `NotificationService`: request permissions, get token, register with backend `POST /notifications/register-device`, handle foreground (local notification), handle background (data payload), handle tap (navigate via deep link); `firebase_messaging_background` handler
- [ ] **Deep linking from notifications** — notification `data` includes `deep_link` URL (e.g., `/orders/123`); on tap, parse URL and navigate via GoRouter
- [ ] **Deep linking (Universal Links & App Links)** — `app_links` package for intercepting OS-level deep links; `DeepLinkService` registered in DI: listen to `AppLinks().uriLinkStream`, parse incoming URL, call `GET /api/v1/deep-link/resolve?url=` to get route params (slug→ID), navigate via GoRouter; `DeferredDeepLinkService`: on first launch, check clipboard / install referrer for deferred deep link URL, resolve and navigate; Android: `AndroidManifest.xml` intent-filter for `https://callme.sy/*` with `autoVerify="true"`; iOS: `Runner.entitlements` with `applinks:callme.sy`; GoRouter routes registered for all deep-linkable paths
- [ ] **Review writing** — `WriteReviewScreen` with star rating, title, comment fields; submit via `POST /products/{id}/reviews`; behind `feature:reviews` toggle
- [ ] **Offline caching** — Hive boxes: `products` (list cache), `categories`, `cart` (persistent), `currencies`, `exchange_rates`, `user_preferences`; `ConnectivityCubit` monitors connection; show cached data when offline with offline indicator banner
- [ ] **Shorebird OTA** — integrate Shorebird for over-the-air updates; `shorebird.yaml` config; check for updates on app start; apply patches silently
- [ ] **Onboarding** — 3-screen onboarding (welcome, features, get started); shown on first launch only; persist `hasSeenOnboarding` in Hive
- [ ] **App icon + splash** — `flutter_launcher_icons` for icon generation; `flutter_native_splash` for native splash screen with logo
- [ ] **Dark mode** — `ThemeMode.system` default + manual toggle; `AppTheme.light()` and `AppTheme.dark()` variants; persist preference
- [ ] **Responsive** — `LayoutBuilder` / `MediaQuery` checks for phone vs tablet; adaptive grid columns (2 on phone, 3-4 on tablet); landscape support
- [ ] **Localization** — `flutter_localizations` + `intl`; `app_en.arb` and `app_ar.arb` with ~200+ keys across 18+ categories; `AppLocalizations.of(context)` for all strings; RTL via `Directionality` widget; AR locale shows Arabic numerals in `PriceDisplay`
- [ ] **Unit tests** — all BLoCs (AuthBloc, HomeBloc, CartBloc, ProductListBloc, ProductDetailBloc, SearchBloc, OrdersBloc, WishlistBloc, CurrencyCubit, DeepLinkService); all repositories with mock data sources; CurrencyService conversion logic
- [ ] **Widget tests** — key screens: ProductCard, CartScreen, VariantSelector, PriceDisplay, SmartAppBanner-equivalent, SearchBar, OnboardingScreen
- [ ] **Integration tests** — full flows: launch→home→product→add-to-cart→checkout; deep link tap→product detail screen; notification tap→order detail; locale switch→all strings update; offline mode→cached data displayed

### 📱 Phase 10.5: Mobile — Currency Support

- [ ] **`Currency` model (freezed) + `CurrencyRepository`** — `Currency` model with `@freezed`: `id`, `code`, `name`, `nameAr`, `symbol`, `symbolAr`, `decimalDigits`, `isBase`, `isActive`, `formatPattern`; `CurrencyRepository` interface in domain layer + `CurrencyRepositoryImpl` in data layer; `CurrencyRemoteDataSource` calls `GET /api/v1/currencies` and `GET /api/v1/exchange-rates`; `CurrencyLocalDataSource` reads/writes Hive boxes
- [ ] **`ExchangeRates` + `RateInfo` models** — `ExchangeRates` (freezed): `baseCurrency`, `rates` (Map<String, RateInfo>), `fetchedAt`; `RateInfo` (freezed): `targetCurrency`, `rate`, `buyRate`, `sellRate`, `source` (market/central_bank/manual), `priority`; JSON serialization via `json_serializable`; factory constructors for API response mapping
- [ ] **`CurrencyCubit`** — states: `CurrencyInitial`, `CurrencyLoading`, `CurrencyLoaded(currencies, rates, displayCurrency)`, `CurrencyError(message)`; methods: `loadCurrencies()`, `loadRates()`, `setDisplayCurrency(code)`, `convert(amount, from, to)`, `formatPrice(amount, currencyCode)`, `refreshRates()`; emits new state on display currency change; loads from Hive cache first, then fetches from API; registered as `@lazySingleton` in DI
- [ ] **`PriceDisplay` widget** — props: `amount` (double), `currency` (String, default from CurrencyCubit), `showOriginal` (bool, default false), `style` (TextStyle?), `compact` (bool); uses `context.read<CurrencyCubit>()` to convert and format; when `showOriginal` is true: shows converted price + original USD in smaller muted text below; handles loading state with shimmer; handles error state with raw USD fallback; supports Arabic numerals when locale is AR
- [ ] **`CurrencySelector` widget** — dropdown button showing current currency flag + code; `showModalBottomSheet` with list of active currencies (flag, name, code, symbol); current selection highlighted; on select: calls `CurrencyCubit.setDisplayCurrency()`; shown in `AppBar` actions and in `SettingsScreen`; animated transition when currency changes
- [ ] **Replace all hardcoded `$` price formatting with `PriceDisplay`** — audit all screens: `ProductCard`, `ProductDetailScreen`, `CartScreen`, `CheckoutScreen`, `OrderDetailScreen`, `OrderHistoryScreen`, `WishlistScreen`, `SearchResultTile`; replace every `Text('\$${price}')` with `PriceDisplay(amount: price)`; verify no hardcoded currency symbols remain; create lint rule or grep check
- [ ] **Hive caching for currencies + rates (offline support)** — Hive boxes: `currenciesBox` (list of Currency objects), `exchangeRatesBox` (ExchangeRates object), `userCurrencyBox` (selected display currency code); `TypeAdapter` for each model; on app start: load from Hive → display cached data → fetch fresh from API → update Hive; when offline: use cached rates with "Rates may be outdated" indicator
- [ ] **Auto-refresh rates on app resume (`WidgetsBindingObserver`)** — `CurrencyCubit` implements `WidgetsBindingObserver`; on `AppLifecycleState.resumed`: check if rates are older than 5 minutes, if so refresh; also refresh on connectivity change (offline → online); throttle refreshes to max once per 5 minutes
- [ ] **WebSocket listener for `ExchangeRateUpdated`** — `CurrencyWebSocketService` listens to `exchange-rates` channel; on `ExchangeRateUpdated` event: fetch new rates from API, update `CurrencyCubit` state, update Hive cache; show snackbar "Exchange rates updated" if rate changed by >1%; if user is in checkout: show warning dialog "Rates have changed, review your order total"
- [ ] **SYR formatting (0 decimals, symbol after)** — `CurrencyFormatter` utility class; SYR: 0 decimal digits, thousands separator comma (or Arabic separator in AR locale), symbol ل.س placed after amount with space; AR locale: use Arabic-Indic numerals (٠١٢٣٤٥٦٧٨٩); example: EN → "14,500 ل.س", AR → "١٤٬٥٠٠ ل.س"; USD: 2 decimals, $ before, EN → "$19.99", AR → "١٩٫٩٩ $"
- [ ] **Persist display currency preference in Hive** — save selected currency code to `userCurrencyBox` on selection; restore on app start in `CurrencyCubit` constructor; if saved currency no longer active: fallback to base currency (USD); sync preference to backend `PUT /api/v1/user/preferences` when authenticated
- [ ] **Tests** — Unit: `CurrencyCubit` state transitions (load → loaded, setDisplayCurrency → new state, convert accuracy with 6 decimal precision, formatPrice for USD/SYR/EUR in EN/AR locales); `CurrencyFormatter` output for all supported currencies; `CurrencyRepository` with mock data sources; Widget: `PriceDisplay` renders correct format for each currency, `PriceDisplay` shows original when `showOriginal=true`, `PriceDisplay` shows shimmer during loading, `CurrencySelector` shows bottom sheet and updates selection; Integration: change currency → all PriceDisplay widgets update → navigate to product detail → price shown in new currency → add to cart → cart shows new currency; Offline: disconnect → prices still display from cache → reconnect → rates refresh

### 🚀 Phase 11: Integration & Polish

- [ ] **Cross-service integration testing** — verify full vertical slices: user registers (auth) → browses products (backend API → web) → adds to cart → checks out → receives order confirmation (email + push + WebSocket); same flow on mobile app
- [ ] **Real-time flow testing** — create order on web → verify dashboard receives `OrderCreated` via WebSocket and shows real-time notification; update order status in dashboard → verify web and mobile receive `OrderStatusChanged`
- [ ] **Theme propagation testing** — update theme in dashboard → verify web store picks up new colors/fonts on next load; verify mobile app fetches updated theme
- [ ] **CMS content testing** — create/edit banner in dashboard → verify it appears on web store home page and mobile home screen; same for sliders, pages
- [ ] **Feature toggle flow testing** — disable `reviews` in dashboard → verify web store hides review section → verify mobile app hides review tab → re-enable and verify they reappear; test all toggleable features
- [ ] **Currency conversion flow testing** — update USD→SYR rate in dashboard → verify `ExchangeRateUpdated` event received by web, POS, mobile → all apps display new rate within 5 minutes; verify checkout locks rate correctly
- [ ] **Dual currency display testing** — verify all price displays show correct formatting for USD (2 decimals, $ before) and SYR (0 decimals, ل.س after) across web store, POS terminal, and mobile app
- [ ] **Deep link testing** — tap product URL on iOS device → app opens to product detail (or App Store if not installed); tap product URL on Android → app opens to product detail (or Play Store); test deferred deep links: click link → install app → app opens to correct page on first launch; verify Smart App Banner shows on mobile Safari (iOS meta tag) and Android Chrome (custom banner); verify banner dismissed state persists 7 days
- [ ] **Localization testing** — switch to Arabic in web/dashboard/POS/mobile → all strings translated; RTL layout correct; no truncated text; date/number formatting correct; switch back to English → all strings correct
- [ ] **RTL layout testing** — full visual pass on all web apps + mobile app in Arabic locale; verify alignment, padding, icons, navigation drawer direction, text alignment, form layouts
- [ ] **Performance testing** — k6 load test: simulate 100 concurrent users on web store, 20 checkout flows, 10 POS transactions; verify API response times <200ms (reads), <500ms (writes); identify and fix bottlenecks; verify WebSocket handles 100 concurrent connections
- [ ] **Security audit** — verify all admin endpoints require auth + correct permissions; verify rate limiting on public endpoints; run `composer audit` and `npm audit`; verify file upload validation; verify Stripe webhook signature checking; verify deep-link resolve endpoints rate-limited; scan for exposed secrets in codebase
- [ ] **Accessibility audit** — run axe-core on all web app pages; verify WCAG 2.1 AA compliance; test keyboard navigation; test screen reader on mobile; verify color contrast ratios; verify focus management
- [ ] **Lighthouse audit** — all web apps score ≥90 on Performance, Accessibility, Best Practices, SEO; fix any issues
- [ ] **Mobile performance profiling** — profile on mid-range Android device; check frame rates (target 60fps); memory usage; startup time <3s; list scroll jank; image loading performance
- [ ] **Error monitoring setup** — optional Sentry integration on backend + web + mobile; configure source maps (web) and debug symbols (mobile); set up alerting for error spikes
- [ ] **Fix all bugs** — triage and fix all issues found during integration testing; re-run all test suites; verify no regressions

### 🌍 Phase 12: Deployment

- [ ] **Production `docker-compose.prod.yml` finalized** — all services: `auth-service` (Go binary), `backend-api` (Laravel + PHP-FPM), `web-store` (Next.js standalone), `dashboard` (Next.js standalone), `pos` (Next.js standalone + Nginx), `postgres:16`, `redis:7`, `nats:2.10`, `nginx` (reverse proxy), `queue-worker` (Laravel + Supervisor), `scheduler` (Laravel cron); production-specific: restart policies (`unless-stopped`), resource limits (CPU + memory), named volumes for data persistence, health checks on all services, `.env.production` file
- [ ] **Nginx reverse proxy configuration** — single Nginx container as entry point; route by subdomain: `callme.sy` → web-store, `admin.callme.sy` → dashboard, `pos.callme.sy` → POS; `api.callme.sy` → backend-api, `auth.callme.sy` → auth-service; WebSocket upgrade for `/ws` paths (Laravel Reverb); gzip compression; static asset caching (1 year for hashed assets); rate limiting (60 req/min per IP on API); proxy headers (`X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`); serve `/.well-known/apple-app-site-association` and `/.well-known/assetlinks.json` for deep linking
- [ ] **SSL certificates** — Let's Encrypt via `certbot` or Cloudflare origin certificates; auto-renewal cron; HTTPS redirect for all domains; HSTS header; TLS 1.2+ only; OCSP stapling; use `acme.sh` or `certbot` Docker sidecar for automated renewal
- [ ] **DNS configuration** — A records for `callme.sy`, `admin.callme.sy`, `pos.callme.sy`, `api.callme.sy`, `auth.callme.sy`; if using Cloudflare: proxy enabled (orange cloud) for DDoS protection; TTL 300s; MX records for email; TXT records for SPF/DKIM; CNAME for `www` → `callme.sy`
- [ ] **VPS provisioning** — Ubuntu 22.04 LTS; min specs: 4 vCPU, 8GB RAM, 100GB SSD; install Docker + Docker Compose; create non-root `deploy` user with `docker` group membership; SSH key authentication only (disable password); configure `ufw` firewall; install `fail2ban`; set timezone; configure `swap` (4GB); install monitoring agent
- [ ] **Firewall configuration** — `ufw` rules: allow 22 (SSH, restricted to admin IPs), 80 (HTTP → redirect to HTTPS), 443 (HTTPS); deny all other inbound; internal Docker network for inter-service communication (no exposed ports except via Nginx); PostgreSQL and Redis not exposed to public; NATS not exposed to public
- [ ] **Deploy all services** — `docker compose -f docker-compose.prod.yml up -d`; pull pre-built images from container registry (GitHub Container Registry or Docker Hub); deployment script: `deploy.sh` — pulls latest images, runs migrations, restarts services with zero-downtime (rolling restart); health check verification after each service starts; rollback script if health checks fail
- [ ] **Run production migrations** — `docker compose exec backend-api php artisan migrate --force`; `docker compose exec backend-api php artisan db:seed --class=ProductionSeeder` (currencies, default admin, initial settings, feature toggles); `docker compose exec auth-service ./auth-service migrate`; verify migration status: `php artisan migrate:status`
- [ ] **Verify all services operational** — health check script: `verify-deployment.sh` — checks each service's health endpoint (`/health` or `/api/health`), validates database connectivity, verifies Redis connection, tests WebSocket connectivity, validates Nginx routing for all subdomains, tests SSL certificate validity, runs quick smoke tests (register user, fetch products, create order); output color-coded results
- [ ] **Backup cron setup** — PostgreSQL: `pg_dump` daily at 02:00 UTC, compressed with `gzip`, stored locally + uploaded to cloud storage (S3-compatible); retention: 7 daily, 4 weekly, 12 monthly; Redis: RDB snapshot daily; media uploads: `rsync` to backup location daily; backup verification script (restore to temp DB and validate); `.env` backup (encrypted); test restore procedure monthly
- [ ] **Monitoring setup** — lightweight stack: `docker stats` + custom health check script running via cron every 5 minutes; disk usage alerts (>80%); memory usage alerts (>90%); service down alerts (email or Telegram bot); log aggregation: Docker logging driver to JSON files, rotated with `logrotate`; optional: Prometheus + Grafana stack for metrics dashboards; application-level: Laravel Telescope (dev) or Pulse (production) for API metrics; error tracking: Sentry (optional, per `SENTRY_DSN` env var)
- [ ] **CI/CD pipeline (GitHub Actions)** — workflows: `test.yml` (on PR: run all tests for each service — Go tests, Laravel Pest, Vitest, Flutter tests; lint checks; type checks), `build.yml` (on merge to main: build Docker images, tag with commit SHA + `latest`, push to container registry), `deploy.yml` (on release tag: SSH to VPS, pull new images, run migrations, restart services, verify health, notify team on Slack/Telegram); secrets: `VPS_SSH_KEY`, `REGISTRY_TOKEN`, `NOTIFICATION_WEBHOOK`; branch protection: require tests passing + 1 review
- [ ] **Smoke tests on production** — post-deployment verification: `smoke-test.sh` script run by CI/CD after deploy; tests: homepage loads (200), API health endpoint (200), auth login flow (get JWT), product listing returns data, create test order (then cancel), WebSocket connection established, deep link resolve endpoint works, all subdomains resolve correctly, SSL cert valid for >30 days; fail → trigger rollback + alert
- [ ] **Documentation finalized** — update all `docs/*.md` with final production URLs, environment variables, deployment commands; create `docs/DEPLOYMENT.md` with step-by-step VPS setup guide; create `docs/RUNBOOK.md` with operational procedures (restart service, rollback, restore backup, scale up, debug common issues); create `docs/ARCHITECTURE.md` diagram (Mermaid) showing all services, connections, ports; update `README.md` with project overview, quick start, contribution guide; verify all API docs match implementation

---

## Implementation Order

```
Phase 0  → Infrastructure & Docker setup
Phase 1  → Auth Service (Go) — independent, no dependencies
Phase 2  → Backend Core (Laravel) — depends on Auth
Phase 3  → Backend Products — depends on Core
Phase 4  → Backend Cart & Orders — depends on Products
Phase 5  → Backend CMS, Settings, Reports — depends on Core
Phase 6  → Backend POS — depends on Orders
Phase 7  → Web Store (Next.js) — depends on Backend API
Phase 8  → Dashboard (Next.js) — depends on Backend API + CMS
Phase 9  → POS (Next.js) — depends on Backend POS API
Phase 10 → Mobile (Flutter) — depends on Backend API
Phase 11 → Integration & Polish — all services built
Phase 12 → Deployment — all tests passing
```

### Parallelization Opportunities

```
After Phase 2 (Backend Core):
├── Phase 3 (Products)
├── Phase 5 (CMS/Settings) — can start in parallel
└── Phase 7 (Web Store) — can start basic pages

After Phase 4 (Orders):
├── Phase 6 (POS API)
├── Phase 8 (Dashboard) — can build with available API
└── Phase 10 (Mobile) — can build with available API
```

---

## Progress Markers

Use these markers in code comments to track implementation status:

```
// TODO: [PHASE-X] Description — not started
// WIP: [PHASE-X] Description — in progress
// DONE: [PHASE-X] Description — completed
// FIXME: [PHASE-X] Description — needs fix
// HACK: [PHASE-X] Description — temporary workaround
// NOTE: Description — important context
```

### Checkpoint Protocol

After each phase, create a checkpoint by:

1. Running all tests: `docker compose exec <service> <test-command>`
2. Committing with message: `feat(phase-X): <summary>`
3. Updating this document's task tracker (check off completed items)
4. Reporting to user:
   - What was built
   - Test results
   - Any issues or deviations from docs
   - What's next
