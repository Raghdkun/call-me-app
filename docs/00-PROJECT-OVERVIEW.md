# Call Me — E-Commerce Platform — Project Overview

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03  
> **Status:** Planning & Documentation Phase

---

## Table of Contents

1. [Project Summary](#project-summary)
2. [Business Requirements](#business-requirements)
3. [Product Catalog](#product-catalog)
4. [Application Suite](#application-suite)
5. [Tech Stack Summary](#tech-stack-summary)
6. [Repository Structure](#repository-structure)
7. [Documentation Index](#documentation-index)
8. [Conventions & Standards](#conventions--standards)

---

## Project Summary

**Call Me** is a full-featured e-commerce platform specializing in mobile phones, phone accessories, speakers, and tech-related products. The platform is composed of multiple interconnected applications — a customer-facing web store, a Flutter mobile app, a point-of-sale (POS) system, and an admin dashboard — all powered by a centralized Laravel 12 backend with a unified authentication system.

### Core Vision

- Sell phones, accessories (cases, chargers, screen protectors), speakers, earbuds, smartwatches, and general tech products
- Provide a seamless omni-channel experience across web, mobile, and in-store POS
- Enable full business management through a powerful admin dashboard
- Support real-time operations via WebSocket (Laravel Reverb)
- Offer a white-label-ready theming system controllable from the dashboard
- Ensure scalability for future apps via a centralized auth microservice

---

## Business Requirements

### Customer-Facing Features

| Feature | Description |
|---------|-------------|
| **Product Browsing** | Categories, collections, filters (price, brand, specs), search with autocomplete |
| **Product Details** | Image galleries, variant selection (color, storage, size), specs, reviews, related products |
| **Shopping Cart** | Persistent cart, quantity management, coupon/discount codes |
| **Checkout** | Multi-step checkout, address entry with map locator, order summary |
| **Payment** | Stripe integration, Cash on Delivery (COD) |
| **Order Tracking** | Real-time order status, order history, email/push notifications |
| **User Accounts** | Registration, login, profile management, address book, wishlist |
| **Landing Page** | CMS-driven landing page with dynamic content (videos, images, text blocks) |
| **Store Home** | Banners, sliders, featured collections, deals/promotions |
| **PWA Support** | Installable web app, offline capability, push notifications |
| **Reviews & Ratings** | Product reviews with star ratings, moderation from dashboard |
| **Map Integration** | Free map locator (Leaflet/OpenStreetMap) + Google Maps option for delivery addresses |

### Business Management Features

| Feature | Description |
|---------|-------------|
| **Product Management** | CRUD products/variants/categories/brands, bulk import/export |
| **Inventory Management** | Stock tracking, low-stock alerts, warehouse management |
| **Order Management** | Order processing, status updates, refunds, returns |
| **Customer Management** | Customer profiles, order history, segments |
| **Analytics & Reports** | Sales reports, revenue charts, product performance, customer insights |
| **CMS** | Manage landing page content, banners, sliders, static pages |
| **Roles & Permissions** | Granular role-based access control for dashboard and POS users |
| **Theme Control** | Change app metadata, icons, theme colors across all apps from dashboard |
| **Notification Center** | Push notifications (FCM), email templates, real-time alerts |
| **Feature Toggles** | Activate/deactivate platform features (taxes, coupons, reviews, wishlist, etc.) from dashboard |
| **Localization (i18n)** | Full Arabic (AR) and English (EN) support with RTL layout, translatable content |
| **Currency Management** | Multi-currency support (USD, SYR, EUR, SAR…), custom exchange rates with buy/sell spread, multiple rate sources (central bank, open market), rate history with charts, automatic conversion at checkout |
| **Settings** | Store settings, payment config, shipping zones, tax rules |
| **Coupon & Promotions** | Discount codes, percentage/fixed discounts, validity periods |
| **Shipping Management** | Shipping zones, rates, delivery methods |

### POS Features

| Feature | Description |
|---------|-------------|
| **Quick Sale** | Barcode scanning, product search, fast checkout |
| **Cart Management** | Add/remove items, apply discounts, hold orders |
| **Payment Processing** | Cash, card (Stripe terminal), split payments |
| **Receipt Printing** | Digital/thermal receipts |
| **Shift Management** | Open/close register, cash counting, shift reports |
| **Offline Mode** | Continue sales when network is down, sync when reconnected |
| **Real-time Sync** | Inventory updates via WebSocket (Laravel Reverb) |
| **Roles & Permissions** | Cashier, manager, admin access levels |

---

## Product Catalog

### Primary Categories

1. **Mobile Phones** — Smartphones (new, refurbished), feature phones
2. **Phone Accessories** — Cases, screen protectors, chargers, cables, holders, car mounts
3. **Audio** — Speakers (Bluetooth, portable, smart), earbuds, headphones
4. **Wearables** — Smartwatches, fitness trackers, bands
5. **Tablets & Accessories** — Tablets, tablet cases, styluses, keyboards
6. **General Tech** — Power banks, hubs, adapters, smart home devices, gaming accessories

### Product Attributes

- Brand, Model, SKU
- Price, Compare-at Price, Cost Price
- Variants (Color, Storage Capacity, Size, etc.)
- Stock Quantity, Low Stock Threshold
- Weight, Dimensions (for shipping)
- Images (multiple, per variant)
- Description (rich text), Short Description
- Specifications (key-value pairs)
- Tags, Categories (multi-level)
- SEO fields (meta title, description, slug)
- Status (active, draft, archived)

---

## Application Suite

```
┌─────────────────────────────────────────────────────────┐
│                    CALL ME PLATFORM                      │
├─────────────┬──────────────┬─────────────┬──────────────┤
│  callme-    │  callme-     │  callme-    │  call_me_    │
│  front      │  dashboard   │  pos        │  app_mobile  │
│  (Web Store)│  (Admin)     │  (POS)      │  (Mobile)    │
│  Next.js 16 │  Next.js 16  │  Next.js 16 │  Flutter     │
│  Tailwind 4 │  shadcn/ui   │  Tailwind 4 │  BLoC        │
│  PWA        │  Tailwind 4  │  PWA        │  FCM         │
├─────────────┴──────────────┴─────────────┴──────────────┤
│                    AUTH SERVICE                          │
│              (Centralized Authentication)                │
│              Go / Rust / Node.js                         │
├─────────────────────────────────────────────────────────┤
│                 LARAVEL 12 BACKEND                       │
│         PostgreSQL · Redis · NATS · Reverb               │
├─────────────────────────────────────────────────────────┤
│                    DOCKER                                │
│    Nginx · PostgreSQL · Redis · NATS · Reverb · Apps     │
└─────────────────────────────────────────────────────────┘
```

---

## Tech Stack Summary

| Layer | Technology | Version | Purpose |
|-------|-----------|---------|---------|
| **Frontend (Web Store)** | Next.js | 16 | Customer-facing web application |
| **Frontend (Dashboard)** | Next.js + shadcn/ui | 16 | Admin dashboard |
| **Frontend (POS)** | Next.js | 16 | Point-of-Sale application |
| **Mobile** | Flutter | Latest stable | iOS/Android mobile app |
| **State Management** | BLoC | Latest | Flutter state management |
| **CSS Framework** | Tailwind CSS | 4 | Utility-first styling |
| **Backend API** | Laravel | 12 | REST API, business logic |
| **Auth Service** | Go (recommended) | Latest | Centralized authentication |
| **Database** | PostgreSQL | 16+ | Primary data store |
| **Cache/Queue** | Redis | 7+ | Caching, session, queue driver |
| **Message Broker** | NATS | Latest | Inter-service messaging |
| **WebSocket** | Laravel Reverb | Latest | Real-time communication |
| **Push Notifications** | Firebase Cloud Messaging | Latest | Mobile/web push |
| **OTA Updates** | Shorebird | Latest | Flutter code push |
| **Payments** | Stripe | Latest | Card payments |
| **Maps (Free)** | Leaflet + OpenStreetMap | Latest | Default map provider |
| **Maps (Premium)** | Google Maps API | Latest | Optional map provider |
| **Containerization** | Docker + Docker Compose | Latest | Development & deployment |
| **Container Management** | Portainer | Latest | Docker GUI management |
| **Database GUI** | pgAdmin 4 | Latest | PostgreSQL management |
| **i18n (Web)** | next-intl | Latest | Next.js internationalization (AR/EN) |
| **i18n (Mobile)** | flutter_localizations + intl | Latest | Flutter localization (AR/EN) |

---

## Repository Structure

```
call-me-app/
├── docs/                          # Project documentation (this folder)
│   ├── 00-PROJECT-OVERVIEW.md
│   ├── 01-ARCHITECTURE.md
│   ├── 02-AUTH-SERVICE.md
│   ├── 03-BACKEND-API.md
│   ├── 04-DATABASE-SCHEMA.md
│   ├── 05-FRONTEND-WEB.md
│   ├── 06-DASHBOARD.md
│   ├── 07-POS.md
│   ├── 08-MOBILE-APP.md
│   ├── 09-DOCKER-DEPLOYMENT.md
│   ├── 10-TESTING-QA.md
│   ├── 11-AI-RULES-TASKS.md
│   └── 12-THEME-CMS.md
├── callme-front/                  # Next.js 16 — Customer web store
├── callme-dashboard/              # Next.js 16 — Admin dashboard (shadcn/ui)
├── callme-pos/                    # Next.js 16 — Point of Sale
├── call_me_app_mobile/            # Flutter — Mobile application
├── callme-api/                    # Laravel 12 — Backend API (to create)
├── callme-auth/                   # Auth Service (to create)
├── docker/                        # Docker configuration (to create)
│   ├── docker-compose.yml
│   ├── docker-compose.dev.yml
│   ├── docker-compose.prod.yml
│   └── services/
├── .github/                       # CI/CD workflows (to create)
└── README.md
```

---

## Documentation Index

| Document | Description |
|----------|------------|
| [00-PROJECT-OVERVIEW.md](00-PROJECT-OVERVIEW.md) | This document — project summary and requirements |
| [01-ARCHITECTURE.md](01-ARCHITECTURE.md) | System architecture, data flow, service communication |
| [02-AUTH-SERVICE.md](02-AUTH-SERVICE.md) | Centralized auth service design and implementation |
| [03-BACKEND-API.md](03-BACKEND-API.md) | Laravel 12 API — endpoints, models, controllers |
| [04-DATABASE-SCHEMA.md](04-DATABASE-SCHEMA.md) | PostgreSQL database schema and relationships |
| [05-FRONTEND-WEB.md](05-FRONTEND-WEB.md) | Next.js web store — pages, components, PWA |
| [06-DASHBOARD.md](06-DASHBOARD.md) | Admin dashboard — features, shadcn/ui components |
| [07-POS.md](07-POS.md) | Point-of-Sale application design and features |
| [08-MOBILE-APP.md](08-MOBILE-APP.md) | Flutter mobile app — BLoC, FCM, Shorebird |
| [09-DOCKER-DEPLOYMENT.md](09-DOCKER-DEPLOYMENT.md) | Docker setup, local dev, VPS deployment |
| [10-TESTING-QA.md](10-TESTING-QA.md) | Testing strategy, QA checklist, error handling |
| [11-AI-RULES-TASKS.md](11-AI-RULES-TASKS.md) | AI agent rules, task tracker, checkpoints |
| [12-THEME-CMS.md](12-THEME-CMS.md) | Theming system, CMS, metadata management |

---

## Conventions & Standards

### Code Style

- **PHP (Laravel):** PSR-12, Laravel conventions
- **TypeScript/JavaScript (Next.js):** ESLint + Prettier, strict TypeScript
- **Dart (Flutter):** Effective Dart, flutter_lints
- **Go (Auth):** gofmt, golint, standard project layout

### Git Conventions

- **Branch Strategy:** `main` → `develop` → `feature/*`, `bugfix/*`, `hotfix/*`
- **Commit Messages:** Conventional Commits (`feat:`, `fix:`, `docs:`, `chore:`, `test:`, `refactor:`)
- **PR Process:** Feature branch → PR to develop → Code review → Merge

### Naming Conventions

- **API Endpoints:** kebab-case (`/api/v1/product-categories`)
- **Database Tables:** snake_case plural (`product_categories`)
- **Database Columns:** snake_case (`created_at`)
- **TypeScript Variables:** camelCase
- **TypeScript Components:** PascalCase
- **Dart Variables:** camelCase
- **Dart Classes:** PascalCase
- **CSS Classes:** Tailwind utilities, BEM for custom components
- **Environment Variables:** SCREAMING_SNAKE_CASE

### API Versioning

- All APIs prefixed with `/api/v1/`
- Breaking changes require new version (`/api/v2/`)

### Error Response Format (Standardized)

```json
{
  "success": false,
  "message": "Human-friendly error message",
  "errors": {
    "field_name": ["Specific validation error"]
  },
  "error_code": "VALIDATION_ERROR",
  "timestamp": "2026-03-03T12:00:00Z"
}
```

### Success Response Format (Standardized)

```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {},
  "meta": {
    "current_page": 1,
    "per_page": 20,
    "total": 100,
    "last_page": 5
  }
}
```
