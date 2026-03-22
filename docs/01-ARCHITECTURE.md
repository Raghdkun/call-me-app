# Call Me — System Architecture

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [High-Level Architecture](#high-level-architecture)
2. [Service Communication](#service-communication)
3. [Authentication Flow](#authentication-flow)
4. [Real-Time Architecture](#real-time-architecture)
5. [Data Flow Diagrams](#data-flow-diagrams)
6. [Infrastructure Components](#infrastructure-components)
7. [Network Architecture](#network-architecture)
8. [Cross-Cutting Concerns](#cross-cutting-concerns)
9. [Scalability Considerations](#scalability-considerations)

---

## High-Level Architecture

```
                    ┌──────────────────────┐
                    │    LOAD BALANCER      │
                    │    (Nginx/Caddy)      │
                    └──────────┬───────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
        ▼                      ▼                      ▼
┌───────────────┐   ┌──────────────────┐   ┌──────────────────┐
│  callme-front │   │ callme-dashboard │   │    callme-pos    │
│  (Next.js 16) │   │  (Next.js 16)    │   │   (Next.js 16)   │
│  Port: 3000   │   │  Port: 3001      │   │   Port: 3002     │
│  Tailwind 4   │   │  shadcn/ui       │   │   Tailwind 4     │
│  PWA          │   │  Tailwind 4      │   │   PWA            │
└───────┬───────┘   └────────┬─────────┘   └────────┬─────────┘
        │                    │                       │
        │         ┌──────────┴──────────┐            │
        │         │                     │            │
        ▼         ▼                     ▼            ▼
┌─────────────────────┐      ┌──────────────────────────┐
│   CALLME-AUTH       │      │    CALLME-API             │
│   (Go Service)      │◄────►│    (Laravel 12)           │
│   Port: 8000        │      │    Port: 8080             │
│   JWT + Refresh     │      │    REST API               │
│   Token Rotation    │      │    WebSocket (Reverb)     │
└─────────┬───────────┘      └──────────┬───────────────┘
          │                             │
          │                    ┌────────┼────────┐
          │                    │        │        │
          ▼                    ▼        ▼        ▼
    ┌───────────┐     ┌──────────┐ ┌────────┐ ┌──────┐
    │ PostgreSQL│     │PostgreSQL│ │ Redis  │ │ NATS │
    │ (Auth DB) │     │(Main DB) │ │ Cache  │ │ Msgs │
    │ Port:5432 │     │Port:5433 │ │Port:6379│ │:4222 │
    └───────────┘     └──────────┘ └────────┘ └──────┘

           ┌──────────────────────────┐
           │   MOBILE APP (Flutter)   │
           │   call_me_app_mobile     │
           │   BLoC + FCM + Shorebird │
           │   iOS & Android          │
           └──────────┬───────────────┘
                      │
                      ▼
              ┌───────────────┐
              │  Firebase      │
              │  (FCM + Push)  │
              └───────────────┘
```

---

## Service Communication

### Inter-Service Communication Matrix

| From | To | Protocol | Purpose |
|------|----|----------|---------|
| All Frontends | Auth Service | HTTPS/REST | Authentication, token management |
| All Frontends | Laravel API | HTTPS/REST | Business data CRUD |
| Dashboard/POS | Laravel Reverb | WSS | Real-time updates |
| Mobile App | Laravel API | HTTPS/REST | Business data CRUD |
| Mobile App | Firebase FCM | HTTPS | Push notification registration |
| Laravel API | Auth Service | gRPC/REST | Token validation, user lookup |
| Laravel API | Redis | TCP | Caching, session, queue |
| Laravel API | NATS | TCP | Event publishing, async messaging |
| Laravel API | PostgreSQL | TCP | Data persistence |
| Auth Service | PostgreSQL | TCP | Auth data persistence |
| Auth Service | Redis | TCP | Token blacklist, rate limiting |
| Laravel API | Firebase Admin | HTTPS | Send push notifications |

### Communication Patterns

#### 1. Synchronous (Request-Response)
- REST API calls between frontends and backend
- Auth validation requests
- Database queries

#### 2. Asynchronous (Event-Driven)
- **NATS Subjects:**
  - `order.created` — New order placed
  - `order.status.updated` — Order status changed
  - `inventory.updated` — Stock level changed
  - `product.updated` — Product details changed
  - `user.registered` — New user created
  - `notification.send` — Trigger notification
  - `cache.invalidate` — Cache busting events

#### 3. Real-Time (WebSocket)
- **Laravel Reverb Channels:**
  - `private-orders.{userId}` — User's order updates
  - `private-dashboard.{adminId}` — Admin notifications
  - `private-pos.{storeId}` — POS inventory/order updates
  - `presence-store.{storeId}` — Active POS users
  - `public-promotions` — Live promotions broadcast

---

## Authentication Flow

### Token Strategy

```
┌─────────┐     ┌──────────┐     ┌─────────────┐
│  Client  │────►│  Auth    │────►│ PostgreSQL  │
│  (Any)   │◄────│  Service │◄────│  (Auth DB)  │
└─────────┘     └──────────┘     └─────────────┘
     │               │
     │          ┌────┴────┐
     │          │  Redis  │
     │          │(Tokens) │
     │          └─────────┘
     │
     ▼
┌──────────┐
│ Laravel  │──── Validates JWT via Auth Service
│   API    │     or shared secret/public key
└──────────┘
```

### Authentication Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/auth/register` | POST | User registration |
| `/auth/login` | POST | Login, returns access + refresh tokens |
| `/auth/logout` | POST | Invalidate tokens |
| `/auth/refresh` | POST | Rotate refresh token, new access token |
| `/auth/forgot-password` | POST | Send password reset email |
| `/auth/reset-password` | POST | Reset password with token |
| `/auth/verify-email` | POST | Email verification |
| `/auth/me` | GET | Get current user profile |
| `/auth/update-profile` | PUT | Update user profile |
| `/auth/change-password` | PUT | Change password |
| `/auth/social/{provider}` | GET | OAuth redirect (Google, Apple) |
| `/auth/social/{provider}/callback` | GET | OAuth callback |

### Token Details

- **Access Token:** JWT, 15-minute expiry, contains user ID, roles, permissions
- **Refresh Token:** Opaque token, 30-day expiry, stored in Redis with rotation
- **Token Storage (Web):** httpOnly secure cookies
- **Token Storage (Mobile):** Flutter Secure Storage
- **Token Validation:** Public key verification (RSA256) — no auth service call needed for validation

### Role Hierarchy

```
SUPER_ADMIN
├── ADMIN
│   ├── STORE_MANAGER
│   │   ├── CASHIER
│   │   └── INVENTORY_MANAGER
│   ├── CONTENT_MANAGER
│   └── SUPPORT_AGENT
└── CUSTOMER
```

### Permissions Matrix

| Permission | Super Admin | Admin | Store Manager | Cashier | Content Manager | Customer |
|------------|:-----------:|:-----:|:-------------:|:-------:|:---------------:|:--------:|
| Manage Users | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| Manage Roles | ✅ | ❌ | ❌ | ❌ | ❌ | ❌ |
| Manage Products | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage Orders | ✅ | ✅ | ✅ | ✅* | ❌ | ❌ |
| Manage Inventory | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Manage CMS | ✅ | ✅ | ❌ | ❌ | ✅ | ❌ |
| Manage Settings | ✅ | ✅ | ❌ | ❌ | ❌ | ❌ |
| POS Operations | ✅ | ✅ | ✅ | ✅ | ❌ | ❌ |
| View Dashboard | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ |
| View Reports | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ |
| Place Orders | ✅ | ✅ | ✅ | ✅ | ❌ | ✅ |

*Cashier: only POS orders, no refunds

---

## Real-Time Architecture

### Laravel Reverb Setup

```
┌────────────────┐    WebSocket (wss://)    ┌──────────────┐
│  Dashboard     │◄────────────────────────►│              │
│  POS           │                          │   Laravel    │
│  Web Store     │                          │   Reverb     │
│  Mobile App    │                          │   Server     │
└────────────────┘                          │  Port: 8080  │
                                            └──────┬───────┘
                                                   │
                                            ┌──────┴───────┐
                                            │   Laravel    │
                                            │   Backend    │
                                            │   (Events)   │
                                            └──────────────┘
```

### Real-Time Events

| Event | Channel | Consumers | Trigger |
|-------|---------|-----------|---------|
| `OrderCreated` | `private-dashboard.{adminId}` | Dashboard | New customer order |
| `OrderStatusUpdated` | `private-orders.{userId}` | Web/Mobile | Order status change |
| `InventoryUpdated` | `private-pos.{storeId}` | POS, Dashboard | Stock change |
| `NewNotification` | `private-user.{userId}` | All apps | Any notification |
| `ProductPriceUpdated` | `public-products` | Web/Mobile | Price change |
| `PromotionLive` | `public-promotions` | Web/Mobile | New promotion |
| `POSOrderCompleted` | `private-dashboard.{adminId}` | Dashboard | POS sale |
| `ShiftOpened` | `private-pos.{storeId}` | Dashboard | POS shift start |
| `LowStockAlert` | `private-dashboard.{adminId}` | Dashboard | Inventory below threshold |

---

## Data Flow Diagrams

### Customer Purchase Flow

```
Customer → Web/Mobile App
    │
    ├── 1. Browse Products (GET /api/v1/products)
    │       └── Redis Cache Hit? → Return cached
    │       └── Cache Miss? → PostgreSQL → Cache → Return
    │
    ├── 2. Add to Cart (POST /api/v1/cart/items)
    │       └── Validate stock → Update cart (Redis session)
    │
    ├── 3. Checkout (POST /api/v1/orders)
    │       ├── Validate cart items & stock
    │       ├── Calculate totals (subtotal, tax, shipping)
    │       ├── Process payment (Stripe / COD)
    │       ├── Create order in PostgreSQL
    │       ├── Reduce inventory
    │       ├── Publish NATS event: order.created
    │       ├── Broadcast via Reverb to dashboard
    │       ├── Send confirmation email (queued)
    │       └── Send push notification (FCM)
    │
    └── 4. Track Order (WebSocket: private-orders.{userId})
            └── Real-time status updates
```

### POS Sale Flow

```
Cashier → POS App
    │
    ├── 1. Scan/Search Product
    │       └── GET /api/v1/pos/products?barcode={code}
    │
    ├── 2. Build Cart (client-side)
    │       └── Real-time price & stock validation
    │
    ├── 3. Process Payment
    │       ├── POST /api/v1/pos/orders
    │       ├── Payment: Cash / Stripe Terminal
    │       ├── Create order
    │       ├── Update inventory
    │       ├── NATS: inventory.updated
    │       ├── Reverb: dashboard notification
    │       └── Generate receipt
    │
    └── 4. Offline Mode
            ├── Queue orders locally (IndexedDB)
            └── Sync when connection restored
```

---

## Infrastructure Components

### Docker Services Map

| Service | Image | Port(s) | Purpose |
|---------|-------|---------|---------|
| `callme-api` | Custom (Laravel) | 8080 | Backend API |
| `callme-auth` | Custom (Go) | 8000 | Auth microservice |
| `callme-front` | Custom (Next.js) | 3000 | Web store |
| `callme-dashboard` | Custom (Next.js) | 3001 | Admin dashboard |
| `callme-pos` | Custom (Next.js) | 3002 | POS application |
| `callme-reverb` | Custom (Laravel) | 8085 | WebSocket server |
| `postgres-main` | postgres:16-alpine | 5433 | Main database |
| `postgres-auth` | postgres:16-alpine | 5434 | Auth database |
| `redis` | redis:7-alpine | 6379 | Cache/queue/sessions |
| `nats` | nats:latest | 4222, 8222 | Message broker |
| `nginx` | nginx:alpine | 80, 443 | Reverse proxy |
| `pgadmin` | dpage/pgadmin4 | 5050 | PostgreSQL GUI |
| `portainer` | portainer/portainer-ce | 9443 | Docker management |
| `mailhog` | mailhog/mailhog | 1025, 8025 | Email testing (dev) |

### Redis Usage

| Use Case | DB Index | Key Pattern | TTL |
|----------|----------|-------------|-----|
| Cache | 0 | `cache:{resource}:{id}` | 1-24h |
| Sessions | 1 | `session:{id}` | 24h |
| Queue | 2 | `queues:{name}` | — |
| Rate Limiting | 3 | `rate:{ip}:{endpoint}` | 1-60min |
| Token Blacklist | 4 | `blacklist:{jti}` | Token expiry |
| Real-time Data | 5 | `realtime:{channel}` | Variable |

### NATS Usage

| Subject | Publisher | Subscribers | Purpose |
|---------|-----------|-------------|---------|
| `order.*` | Laravel API | Dashboard, Notifications | Order lifecycle |
| `inventory.*` | Laravel API | POS, Dashboard | Stock changes |
| `product.*` | Laravel API | All frontends (cache bust) | Product changes |
| `user.*` | Auth Service | Laravel API | User events |
| `notification.*` | Laravel API | Notification worker | Queued notifications |
| `cache.invalidate` | Laravel API | All services | Cache busting |

---

## Network Architecture

### Development (docker-compose.dev.yml)

```
Docker Network: callme-network (bridge)
    │
    ├── Frontend Subnet: 172.20.0.0/24
    │   ├── callme-front:     172.20.0.10
    │   ├── callme-dashboard: 172.20.0.11
    │   └── callme-pos:       172.20.0.12
    │
    ├── Backend Subnet: 172.20.1.0/24
    │   ├── callme-api:       172.20.1.10
    │   ├── callme-auth:      172.20.1.11
    │   └── callme-reverb:    172.20.1.12
    │
    └── Data Subnet: 172.20.2.0/24
        ├── postgres-main:    172.20.2.10
        ├── postgres-auth:    172.20.2.11
        ├── redis:            172.20.2.12
        └── nats:             172.20.2.13
```

### Production (VPS)

```
                    ┌─────────────┐
                    │  Cloudflare │
                    │  DNS + CDN  │
                    └──────┬──────┘
                           │
                    ┌──────┴──────┐
                    │   Nginx     │
                    │   (SSL)     │
                    └──────┬──────┘
                           │
              ┌────────────┼────────────┐
              │            │            │
     callme.com    dashboard.callme.com  pos.callme.com
     api.callme.com    auth.callme.com
              │            │            │
              └────────────┼────────────┘
                           │
                    Docker Compose
                    (Same as dev but
                     production config)
```

---

## Cross-Cutting Concerns

### Feature Toggles

The platform uses a centralized feature toggle system to activate/deactivate features at runtime without redeployment:

```
Dashboard (Admin toggles feature)
    │
    ├── PUT /api/v1/admin/features/{id}
    │       │
    │       ├── Update feature_toggles table
    │       ├── Clear Redis cache (features:*)
    │       └── Broadcast FeatureToggleUpdated via Reverb
    │
    ├── WebSocket → callme-front (re-fetches features)
    ├── WebSocket → callme-pos (re-fetches features)
    └── WebSocket → call_me_app_mobile (re-fetches features)
```

**Feature toggle flow per app:**
- **Backend (Laravel):** `CheckFeature` middleware blocks API endpoints for disabled features; returns `423 FEATURE_DISABLED`
- **Web apps (Next.js):** `useFeature(key)` hook checks cached toggle state; conditionally renders UI
- **Mobile (Flutter):** `FeatureToggleBloc` holds toggle state; cached in Hive for offline use
- **POS (Next.js):** Same hook pattern; toggles for taxes, barcode, offline mode, coupons

### Internationalization (i18n)

All user-facing apps support Arabic (AR) and English (EN) with RTL layout for Arabic:

```
┌─────────────────────────────────────────────────┐
│              Localization Architecture            │
├─────────────────────────────────────────────────┤
│                                                  │
│  Backend (Laravel)                               │
│  ├── SetLocale middleware (Accept-Language)       │
│  ├── translations table (polymorphic per entity)  │
│  └── Translatable trait on Product, Category...  │
│                                                  │
│  Web Store + Dashboard + POS (Next.js)           │
│  ├── next-intl with [locale] route segment       │
│  ├── messages/en.json + messages/ar.json         │
│  ├── RTL: dir="rtl" + Tailwind rtl: variant      │
│  └── Language switcher component                 │
│                                                  │
│  Mobile (Flutter)                                │
│  ├── flutter_localizations + intl                │
│  ├── ARB files (app_en.arb, app_ar.arb)          │
│  ├── LocaleBloc for runtime switching            │
│  └── EdgeInsetsDirectional for RTL               │
│                                                  │
└─────────────────────────────────────────────────┘
```

### Currency & Exchange Rate System

Multi-currency support with a custom converter optimized for volatile currencies like SYR:

```
┌──────────────────────────────────────────────────────────┐
│               Currency Architecture                       │
├──────────────────────────────────────────────────────────┤
│                                                           │
│  Base Currency: USD (all prices stored in USD)            │
│                                                           │
│  Exchange Rate Sources (per currency pair):               │
│  ├── central_bank  — Official government rate             │
│  ├── market        — Open market / black market rate      │
│  └── api           — External API feed (stable pairs)     │
│                                                           │
│  Rate Flow:                                               │
│  ┌─────────────┐    ┌──────────────┐    ┌──────────────┐ │
│  │  Admin sets  │───>│  PostgreSQL  │───>│ Redis Cache  │ │
│  │  manual rate │    │  + History   │    │  (5 min TTL) │ │
│  └─────────────┘    └──────────────┘    └──────┬───────┘ │
│                                                │         │
│  ┌─────────────┐    ┌──────────────┐           │         │
│  │  Cron Job   │───>│  Snapshot    │           │         │
│  │  (hourly)   │    │  to history  │           │         │
│  └─────────────┘    └──────────────┘           │         │
│                                                │         │
│  ┌──────────────────────────────────────────────┘        │
│  │                                                       │
│  ├── Web:     useCurrency() hook → format + convert      │
│  ├── Mobile:  CurrencyBloc → cached in Hive              │
│  ├── POS:     Display in customer's preferred currency    │
│  └── Orders:  Convert at checkout, log conversion rate    │
│                                                           │
│  USD → SYR Special Handling:                              │
│  ├── Multiple sources: central bank vs. market rate       │
│  ├── Buy/sell spread (admin-configurable)                 │
│  ├── 0 decimal digits (no fractional SYR)                 │
│  └── Rate history chart (30d/90d/1y)                      │
│                                                           │
└──────────────────────────────────────────────────────────┘
```

**Conversion at checkout:**
1. Prices stored in base currency (USD) in the database
2. When customer selects SYR display, client calls `GET /currencies/convert`
3. At checkout, OrderService locks the rate and logs `currency_conversions` row
4. Order stores both `currency` code and `currency_rate_used` for reconciliation
5. Reports can show revenue in any currency using stored conversion rates

---

## Scalability Considerations

### Current (Single VPS)

- All services on one Docker Compose stack
- Single PostgreSQL instance (separate databases for main and auth)
- Shared Redis instance with database isolation
- Suitable for initial launch and moderate traffic

### Future Growth Path

1. **Separate Auth DB** → Already designed with separate container
2. **Horizontal API Scaling** → Add more Laravel containers behind Nginx
3. **Read Replicas** → PostgreSQL read replicas for heavy read loads
4. **CDN for Assets** → Cloudflare/AWS CloudFront for static files
5. **Dedicated Redis Cluster** → Separate cache, queue, and session Redis instances
6. **NATS Cluster** → Multi-node NATS for high availability
7. **Kubernetes Migration** → When traffic demands container orchestration
8. **Microservices Split** → Break Laravel monolith into domain services (orders, products, inventory)

### Performance Targets

| Metric | Target | Measurement |
|--------|--------|-------------|
| API Response (p95) | < 200ms | Application monitoring |
| Page Load (Web) | < 2s | Lighthouse |
| Time to Interactive | < 3s | Lighthouse |
| WebSocket Latency | < 100ms | Custom monitoring |
| Mobile App Launch | < 1.5s | Firebase Performance |
| Database Query (p95) | < 50ms | Query logging |
| Cache Hit Rate | > 90% | Redis INFO |
| Uptime | 99.9% | Uptime monitoring |
