# 13 — Local Development & Testing Guide

> Step-by-step instructions for running every service of the **Call Me** e-commerce platform locally and executing the full test suite.

---

## Table of Contents

1. [Prerequisites](#1-prerequisites)
2. [Repository Structure](#2-repository-structure)
3. [Initial Setup](#3-initial-setup)
4. [Option A — Docker Compose (Recommended)](#4-option-a--docker-compose-recommended)
5. [Option B — Running Services Individually](#5-option-b--running-services-individually)
6. [Web Apps — callme-front / dashboard / pos](#6-web-apps)
7. [Mobile App — Flutter](#7-mobile-app--flutter)
8. [Running Tests](#8-running-tests)
9. [E2E Tests — Playwright](#9-e2e-tests--playwright)
10. [Dev Tools](#10-dev-tools)
11. [Troubleshooting](#11-troubleshooting)
12. [Quick Reference](#12-quick-reference)

---

## 1. Prerequisites

Install these before you begin:

| Tool | Version | Install |
|------|---------|---------|
| **Docker Desktop** | 4.x+ | [docker.com/products/docker-desktop](https://www.docker.com/products/docker-desktop) |
| **Node.js** | 22 LTS+ | `brew install node` or [nodejs.org](https://nodejs.org) |
| **pnpm** | 10+ | `corepack enable && corepack prepare pnpm@latest --activate` |
| **Go** | 1.25+ | `brew install go` or [go.dev/dl](https://go.dev/dl) |
| **PHP** | 8.3+ | `brew install php` (only for Option B) |
| **Composer** | 2.x | `brew install composer` (only for Option B) |
| **Flutter** | 3.x (Dart ^3.10.8) | [docs.flutter.dev/get-started/install](https://docs.flutter.dev/get-started/install) |
| **Xcode** | 15+ | App Store (for iOS simulator) |
| **Android Studio** | latest | [developer.android.com/studio](https://developer.android.com/studio) |
| **Git** | 2.x+ | Pre-installed on macOS |

Verify your setup:

```bash
docker --version          # Docker 27+
node -v                   # v22.x
pnpm -v                   # 10.x
go version                # go1.25+
flutter doctor            # Should show ✓ for your target platforms
```

---

## 2. Repository Structure

```
call-me-app/
├── callme-auth/           # Go — Auth microservice (:8000)
├── callme-backend/        # Laravel — Main API (:8080)
├── callme-front/          # Next.js — Web Store (:3000)
├── callme-dashboard/      # Next.js — Admin Dashboard (:3001)
├── callme-pos/            # Next.js — POS Terminal (:3002)
├── call_me_app_mobile/    # Flutter — iOS & Android app
├── docker/                # Docker config, keys, init scripts
├── docs/                  # All project documentation (00–13)
├── e2e/                   # Playwright E2E test specs
├── docker-compose.yml     # Dev environment (13 services)
├── docker-compose.prod.yml
├── playwright.config.ts
└── .env.example
```

---

## 3. Initial Setup

### 3.1 Clone & Enter

```bash
git clone <repo-url> call-me-app
cd call-me-app
```

### 3.2 Environment File

```bash
cp .env.example .env
```

Open `.env` and review the defaults. The provided defaults work out-of-the-box for local development:

| Variable | Default | Notes |
|----------|---------|-------|
| `DB_MAIN_USER` | `callme` | PostgreSQL main DB user |
| `DB_MAIN_PASSWORD` | `secret` | |
| `DB_AUTH_USER` | `callme_auth` | PostgreSQL auth DB user |
| `DB_AUTH_PASSWORD` | `secret` | |
| `REDIS_PASSWORD` | `secret` | |
| `INTERNAL_SERVICE_KEY` | `change-me-in-production` | Inter-service auth |
| `STRIPE_*` | `pk_test_xxx` / `sk_test_xxx` | Get real test keys from [Stripe Dashboard](https://dashboard.stripe.com/test/apikeys) |

### 3.3 Generate JWT Keys

The auth service uses RSA-256 key pairs for JWT tokens:

```bash
mkdir -p docker/keys
openssl genrsa -out docker/keys/private.pem 4096
openssl rsa -in docker/keys/private.pem -pubout -out docker/keys/public.pem
chmod 600 docker/keys/private.pem
```

---

## 4. Option A — Docker Compose (Recommended)

This is the fastest way to get the entire platform running. All 13 services start with a single command.

### 4.1 Start Everything

```bash
docker compose up -d
```

First run will build images (takes 5–10 minutes). Subsequent starts are instant.

### 4.2 Verify Services

```bash
docker compose ps
```

All containers should show `running` (healthy):

| Container | Service | URL |
|-----------|---------|-----|
| `callme-auth` | Auth API | http://localhost:8000 |
| `callme-backend` | Laravel API | http://localhost:8080 |
| `callme-frontend` | Web Store | http://localhost:3000 |
| `callme-dashboard` | Admin Dashboard | http://localhost:3001 |
| `callme-pos` | POS Terminal | http://localhost:3002 |
| `callme-reverb` | WebSocket | ws://localhost:8085 |
| `callme-postgres-main` | Main DB | localhost:5432 |
| `callme-postgres-auth` | Auth DB | localhost:5433 |
| `callme-redis` | Redis | localhost:6379 |
| `callme-nats` | NATS | localhost:4222 |
| `callme-mailhog` | Mail UI | http://localhost:8025 |
| `callme-pgadmin` | DB Admin | http://localhost:5050 |
| `callme-portainer` | Docker UI | https://localhost:9443 |

### 4.3 Run Migrations & Seed

```bash
# Auth service — auto-runs migrations on start, but you can force:
docker compose exec auth-service ./callme-auth migrate

# Backend — run Laravel migrations + seed data
docker compose exec backend php artisan migrate --seed
```

### 4.4 View Logs

```bash
docker compose logs -f auth-service    # Auth service logs
docker compose logs -f backend         # Laravel logs
docker compose logs -f frontend        # Next.js web store logs
docker compose logs -f                 # All services
```

### 4.5 Stop & Clean

```bash
docker compose down          # Stop all (data preserved in volumes)
docker compose down -v       # Stop + delete volumes (full reset)
```

---

## 5. Option B — Running Services Individually

Use this when you need hot-reload on specific services or want lighter resource usage.

### 5.1 Start Infrastructure Only

Start the databases, Redis, and NATS via Docker (always needed):

```bash
docker compose up -d postgres-main postgres-auth redis nats mailhog
```

Wait until healthy:

```bash
docker compose ps  # All should show "healthy"
```

### 5.2 Auth Service (Go)

```bash
cd callme-auth
cp .env.example .env
# Edit .env: set DB_HOST=localhost, DB_PORT=5433, REDIS_HOST=localhost, NATS_URL=nats://localhost:4222

# Install dependencies
go mod download

# Run database migrations
make migrate-up
# or: migrate -path migrations -database "postgres://callme_auth:secret@localhost:5433/callme_auth?sslmode=disable" up

# Run in dev mode (with air hot-reload)
make dev
# or without air: make run
```

The auth service will be available at **http://localhost:8000**.

### 5.3 Backend API (Laravel)

```bash
cd callme-backend
cp .env.example .env
# Edit .env: set DB_HOST=localhost, REDIS_HOST=localhost, NATS_URL=nats://localhost:4222,
#            AUTH_SERVICE_URL=http://localhost:8000, AUTH_PUBLIC_KEY_PATH=../docker/keys/public.pem

# Install PHP dependencies
composer install

# Generate app key
php artisan key:generate

# Run migrations + seed
php artisan migrate --seed

# Start the dev server
php artisan serve --port=8080

# In a separate terminal — start the queue worker:
php artisan queue:work redis --sleep=3 --tries=3

# In another terminal — start WebSocket server (optional):
php artisan reverb:start --host=0.0.0.0 --port=8085
```

The backend API will be available at **http://localhost:8080**.

### 5.4 Frontend Apps (Next.js)

Each of the three web apps follows the same pattern:

```bash
# ── Web Store ──
cd callme-front
cp .env.example .env.local    # If .env.example exists, otherwise create:
# NEXT_PUBLIC_API_URL=http://localhost:8080/api
# NEXT_PUBLIC_AUTH_URL=http://localhost:8000
# NEXT_PUBLIC_WS_HOST=localhost
# NEXT_PUBLIC_WS_PORT=8085

pnpm install
pnpm dev          # → http://localhost:3000
```

```bash
# ── Admin Dashboard ──
cd callme-dashboard
pnpm install
pnpm dev --port 3001    # → http://localhost:3001
```

```bash
# ── POS Terminal ──
cd callme-pos
pnpm install
pnpm dev --port 3002    # → http://localhost:3002
```

> **Tip:** Run all three frontends in separate terminal tabs. Each auto-refreshes on file changes.

---

## 6. Web Apps

### 6.1 Environment Variables

All three apps use the same env variables:

| Variable | Value | Description |
|----------|-------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8080/api` | Laravel API base |
| `NEXT_PUBLIC_AUTH_URL` | `http://localhost:8000` | Go auth service |
| `NEXT_PUBLIC_WS_HOST` | `localhost` | Reverb WebSocket host |
| `NEXT_PUBLIC_WS_PORT` | `8085` | Reverb WebSocket port |

### 6.2 Available Scripts

| Script | Command | Description |
|--------|---------|-------------|
| Dev server | `pnpm dev` | Start Next.js with hot-reload |
| Build | `pnpm build` | Production build |
| Start | `pnpm start` | Serve production build |
| Lint | `pnpm lint` | Run ESLint |
| Unit tests | `pnpm test` | Run Vitest (single run) |
| Watch tests | `pnpm test:watch` | Run Vitest in watch mode |
| Coverage | `pnpm test:coverage` | Run with V8 coverage report |

### 6.3 Tech Stack Per App

| Feature | callme-front | callme-dashboard | callme-pos |
|---------|-------------|-----------------|------------|
| Purpose | Customer web store | Admin panel | Point of sale |
| Port | 3000 | 3001 | 3002 |
| UI | Tailwind 4 + custom components | shadcn/ui + Recharts | Custom POS layout |
| State | Zustand + TanStack Query | Zustand + TanStack Query | Zustand + Dexie.js |
| i18n | next-intl (ar/en) | next-intl (ar/en) | next-intl (ar/en) |
| Auth | Customer JWT tokens | Admin JWT tokens | Staff JWT tokens |

### 6.4 Default Test Accounts

After running `php artisan migrate --seed` on the backend:

| Role | Email | Password |
|------|-------|----------|
| Super Admin | `admin@callme.sy` | `password` |
| Store Manager | `manager@callme.sy` | `password` |
| Customer | `customer@callme.sy` | `password` |
| POS Cashier | `cashier@callme.sy` | `password` |

---

## 7. Mobile App — Flutter

### 7.1 Prerequisites Check

```bash
flutter doctor
```

Ensure you see checkmarks for:
- Flutter SDK
- Android toolchain (Android Studio + SDK)
- Xcode (for iOS)
- Chrome (for web testing, optional)

### 7.2 Setup

```bash
cd call_me_app_mobile

# Install dependencies
flutter pub get

# Generate code (freezed models, json_serializable, injectable, retrofit)
dart run build_runner build --delete-conflicting-outputs
```

### 7.3 Configure API URL

The API base URL is configured in the app's dependency injection. For local development, make sure the auth and backend services are running, then update the base URL:

```dart
// In lib/core/network/ or lib/injection.dart
// Point to your local machine's IP (not localhost — emulators can't reach it):
// Android emulator:  http://10.0.2.2:8080/api
// iOS simulator:     http://localhost:8080/api
// Physical device:   http://<your-lan-ip>:8080/api
```

### 7.4 Run on Devices

```bash
# List available devices
flutter devices

# Run on iOS simulator
flutter run -d "iPhone 16"

# Run on Android emulator
flutter run -d emulator-5554

# Run on Chrome (web)
flutter run -d chrome

# Run on specific device with hot reload
flutter run -d <device-id>
```

### 7.5 iOS Simulator Setup

```bash
# Open iOS simulator
open -a Simulator

# Or via Xcode: Xcode → Window → Devices and Simulators
# Install CocoaPods (first time only)
sudo gem install cocoapods
cd ios && pod install && cd ..
```

### 7.6 Android Emulator Setup

1. Open **Android Studio** → **Virtual Device Manager**
2. Create a device: Pixel 7 / API 34 (or newer)
3. Start the emulator
4. Verify: `flutter devices` should show the emulator

### 7.7 Available Flutter Commands

| Command | Description |
|---------|-------------|
| `flutter pub get` | Install dependencies |
| `dart run build_runner build` | Generate code (freezed, retrofit, injectable) |
| `dart run build_runner watch` | Watch & regenerate on changes |
| `flutter run` | Run on connected device |
| `flutter run --release` | Run in release mode |
| `flutter test` | Run all unit & widget tests |
| `flutter test --coverage` | Run tests with coverage report |
| `flutter analyze` | Static analysis (lint) |
| `flutter build apk` | Build Android APK |
| `flutter build ios` | Build iOS (requires Mac + Xcode) |
| `flutter build appbundle` | Build Android App Bundle (Play Store) |

### 7.8 Project Architecture

```
call_me_app_mobile/lib/
├── main.dart              # Entry point
├── app.dart               # MaterialApp + theme + routing setup
├── injection.dart         # GetIt + Injectable DI configuration
├── router.dart            # GoRouter route definitions
├── core/                  # Shared utilities, network, theme
│   ├── network/           # Dio client, interceptors, API constants
│   ├── theme/             # AppTheme, colors, typography
│   └── utils/             # Helpers, extensions
├── features/              # Feature modules (clean architecture)
│   ├── auth/              # Login, register, profile
│   ├── home/              # Home screen, banners, sections
│   ├── products/          # Product list, detail, search
│   ├── cart/              # Cart management, checkout
│   ├── orders/            # Order history, tracking
│   ├── currency/          # Multi-currency support
│   └── ...
└── l10n/                  # Localization (ar/en)
```

Each feature follows **Clean Architecture**:

```
features/<feature>/
├── data/
│   ├── datasources/       # Remote (API) + Local (Hive)
│   ├── models/            # DTOs (freezed + json_serializable)
│   └── repositories/      # Repository implementations
├── domain/
│   ├── entities/          # Business objects
│   ├── repositories/      # Abstract repository contracts
│   └── usecases/          # Business logic
└── presentation/
    ├── bloc/              # BLoC state management
    ├── pages/             # Screen widgets
    └── widgets/           # Reusable UI components
```

---

## 8. Running Tests

### 8.1 Overview

| App | Framework | Tests | Command |
|-----|-----------|-------|---------|
| **callme-front** | Vitest + RTL + MSW | 57 | `cd callme-front && pnpm test` |
| **callme-dashboard** | Vitest + RTL + MSW | 51 | `cd callme-dashboard && pnpm test` |
| **callme-pos** | Vitest + RTL + MSW | 76 | `cd callme-pos && pnpm test` |
| **Flutter** | flutter_test + bloc_test | 22 | `cd call_me_app_mobile && flutter test` |
| **Auth (Go)** | go test + testify | 11 | `cd callme-auth && make test` |
| **Backend (Laravel)** | Pest PHP | 42 | `cd callme-backend && php artisan test` |
| **E2E** | Playwright | 11 specs | `npx playwright test` |
| **Total** | | **270+** | |

### 8.2 Web App Tests (Vitest)

All three Next.js apps share the same test stack: **Vitest 4** + **@testing-library/react** + **MSW 2** (mock service worker).

```bash
# Run tests for a specific app
cd callme-front
pnpm test              # Single run, all tests
pnpm test:watch        # Watch mode (re-runs on file change)
pnpm test:coverage     # With V8 coverage report

# Run a specific test file
pnpm test -- tests/stores/cartStore.test.ts

# Run tests matching a pattern
pnpm test -- -t "formats USD"
```

**Coverage targets** (configured in `vitest.config.ts`):

| Metric | Threshold |
|--------|-----------|
| Statements | 70% |
| Branches | 70% |
| Functions | 70% |
| Lines | 70% |

Coverage reports are generated in `coverage/` directory as HTML, JSON, and text.

#### Test File Structure

```
tests/
├── setup.tsx              # Global test setup (MSW, mocks for next/*)
├── mocks/
│   ├── handlers.ts        # MSW HTTP handlers (mock API responses)
│   └── server.ts          # MSW node server
├── components/
│   ├── Badge.test.tsx     # Component render tests
│   └── StarRating.test.tsx
├── lib/
│   ├── utils.test.ts      # Pure function tests
│   └── formatters.test.ts
└── stores/
    └── cartStore.test.ts  # Zustand store tests
```

#### What's Tested

**callme-front (57 tests):**
- `Badge` component — render, variants, className
- `StarRating` component — render, interactive mode, onChange, display value
- `utils` — calcDiscount, productUrl, categoryUrl, brandUrl, truncate, cn, buildQueryString
- `formatters` — formatPrice, formatDate, orderStatusColor, debounce
- `cartStore` — add/remove/update items, quantity, subtotal, drawer toggle

**callme-dashboard (51 tests):**
- `Card` component — all sub-components render, className, styling
- `Badge` component — all 7 CVA variants, base styles, badgeVariants function
- `utils` — cn, formatCurrency, formatNumber, formatPercent, truncate, slugify, orderStatusColor, paymentStatusColor, stockStatusColor
- `dashboard` — stats structure, formatting, validation

**callme-pos (76 tests):**
- `cartStore` — add/remove/update/clear, calculations, item/order discounts, hold/recall
- `currencyStore` — state management, conversions, rate caching, stale detection
- `shiftStore` — open/close shift, cash movements, isShiftOpen
- `utils` — formatUSD, formatSYR, generateOrderNumber, calculateTax, getStockStatus, getStockColor, getProductImage, formatDuration

### 8.3 Flutter Tests

```bash
cd call_me_app_mobile

# Run all tests
flutter test

# Run with verbose output
flutter test --reporter expanded

# Run a specific test file
flutter test test/features/currency/presentation/bloc/currency_bloc_test.dart

# Run with coverage
flutter test --coverage
# View report: open coverage/lcov.info with IDE or:
genhtml coverage/lcov.info -o coverage/html && open coverage/html/index.html
```

**Flutter test stack:**
- `flutter_test` — Widget and unit testing
- `bloc_test` — BLoC-specific test utilities
- `mocktail` — Mocking (no code generation needed)

**What's tested (22 tests):**
- `CurrencyBloc` — load/refresh rates, display changes, dual toggle, error handling
- `ExchangeRateData` — currency conversion (same/base→target/target→base/zero)
- `CurrencyLoaded` — helper methods (activeCurrency, syrRate, format, convert, copyWith)
- App theme — light/dark brightness, primary swatch
- User entity — creation from required fields
- Widget basics — MaterialApp renders

### 8.4 Go Auth Tests

```bash
cd callme-auth

# Run all tests
make test
# or: go test -v -race -cover ./...

# Run with coverage report
make test-coverage
# Opens coverage.html in browser

# Run a specific test file
go test -v ./tests/crypto_test.go ./tests/...

# Run specific test function
go test -v -run TestHashPassword ./...
```

**What's tested (11 tests):**
- Config loading + validation
- Password hashing & verification (bcrypt)
- Random token generation
- SHA-256 hashing
- User model — IsActive, IsLocked, IsEmailVerified
- RefreshToken — IsValid, expiry
- JWT — generate + validate with RSA keys

### 8.5 Laravel Backend Tests

```bash
cd callme-backend

# Run all tests
php artisan test
# or: composer test
# or: ./vendor/bin/pest

# Run with coverage
php artisan test --coverage

# Run specific test suite
php artisan test --testsuite=Feature
php artisan test --testsuite=Unit

# Run specific file
php artisan test tests/Feature/ProductApiTest.php

# Run specific test method
php artisan test --filter=test_can_list_products
```

> **Note:** Laravel tests use SQLite `:memory:` database (configured in `phpunit.xml`), so they don't affect your development database.

### 8.6 Run All Tests At Once

From the workspace root:

```bash
# Quick script to run all test suites
echo "=== Auth (Go) ===" && cd callme-auth && make test && cd .. && \
echo "=== Backend (Laravel) ===" && cd callme-backend && php artisan test && cd .. && \
echo "=== Front ===" && cd callme-front && pnpm test && cd .. && \
echo "=== Dashboard ===" && cd callme-dashboard && pnpm test && cd .. && \
echo "=== POS ===" && cd callme-pos && pnpm test && cd .. && \
echo "=== Flutter ===" && cd call_me_app_mobile && flutter test && cd .. && \
echo "=== ALL TESTS PASSED ==="
```

---

## 9. E2E Tests — Playwright

End-to-end tests run in real browsers against the running web apps.

### 9.1 Install Playwright

```bash
# From workspace root
pnpm add -Dw @playwright/test
npx playwright install          # Downloads browser binaries (Chromium, Firefox, WebKit)
npx playwright install-deps     # Install system dependencies (Linux only)
```

### 9.2 Run E2E Tests

The Playwright config automatically starts all three dev servers:

```bash
# Run all E2E tests (starts dev servers automatically)
npx playwright test

# Run specific app tests
npx playwright test --project=front
npx playwright test --project=dashboard
npx playwright test --project=pos

# Run mobile viewport tests
npx playwright test --project=front-mobile
npx playwright test --project=pos-tablet

# Run with UI mode (visual debugger)
npx playwright test --ui

# Run headed (see the browser)
npx playwright test --headed

# Run a specific spec file
npx playwright test e2e/front/home.spec.ts
```

### 9.3 E2E Test Projects

| Project | App | Device | Base URL |
|---------|-----|--------|----------|
| `front` | Web Store | Desktop Chrome | http://localhost:3000 |
| `front-mobile` | Web Store | iPhone 14 | http://localhost:3000 |
| `dashboard` | Dashboard | Desktop Chrome | http://localhost:3001 |
| `pos` | POS | Desktop Chrome | http://localhost:3002 |
| `pos-tablet` | POS | iPad Pro 11 | http://localhost:3002 |

### 9.4 E2E Test Specs

```
e2e/
├── front/
│   └── home.spec.ts       # Home page, products, navigation, search, i18n
├── dashboard/
│   └── auth.spec.ts       # Login, validation, authenticated dashboard
└── pos/
    └── pos.spec.ts        # Login, product grid, cart sidebar
```

### 9.5 View Reports

```bash
npx playwright show-report     # Opens HTML report in browser
```

Failed tests include screenshots, videos, and trace files for debugging.

---

## 10. Dev Tools

### pgAdmin — Database Management

- **URL:** http://localhost:5050
- **Login:** `admin@callme.com` / `admin`
- Pre-configured servers for both PostgreSQL instances

### MailHog — Email Testing

- **URL:** http://localhost:8025
- Catches all outgoing emails (registration, password reset, order confirmation)
- SMTP: `localhost:1025`

### Portainer — Docker Management

- **URL:** https://localhost:9443
- Visual container management, logs, stats

### NATS Monitoring

- **URL:** http://localhost:8222
- JetStream monitoring and stats

---

## 11. Troubleshooting

### Port Already in Use

```bash
# Find and kill process on a port
lsof -i :8000 | grep LISTEN
kill -9 <PID>

# Or change ports in .env
AUTH_SERVICE_PORT=8100
```

### Docker: Container Won't Start

```bash
# Check logs for the failing container
docker compose logs auth-service

# Rebuild from scratch
docker compose down -v
docker compose build --no-cache
docker compose up -d
```

### Database Connection Refused

Make sure PostgreSQL is healthy before starting dependent services:

```bash
docker compose ps postgres-main    # Should show "healthy"
docker compose ps postgres-auth    # Should show "healthy"

# Connect directly to verify
psql -h localhost -p 5432 -U callme -d callme_main
psql -h localhost -p 5433 -U callme_auth -d callme_auth
```

### Flutter: Code Generation Issues

```bash
cd call_me_app_mobile

# Clean and regenerate
flutter clean
flutter pub get
dart run build_runner build --delete-conflicting-outputs
```

### Flutter: iOS Pod Install Fails

```bash
cd call_me_app_mobile/ios
rm -rf Pods Podfile.lock
pod install --repo-update
cd ..
flutter clean && flutter pub get
```

### Flutter: Android SDK Not Found

```bash
flutter doctor --android-licenses   # Accept all licenses
flutter config --android-sdk <path-to-sdk>
```

### Vitest: Zustand Persist "storage.setItem is not a function"

This happens when testing Zustand stores with `persist` middleware. The fix is to mock the middleware:

```typescript
vi.mock('zustand/middleware', async (importOriginal) => {
  const actual = await importOriginal() as Record<string, unknown>;
  return {
    ...actual,
    persist: (fn: (...args: unknown[]) => unknown) => fn,
  };
});
```

Place this **before** importing any store that uses `persist`.

### pnpm Install Fails

```bash
# Clear pnpm cache
pnpm store prune

# Remove node_modules and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### JWT Keys Missing

```bash
# Regenerate if missing
mkdir -p docker/keys
openssl genrsa -out docker/keys/private.pem 4096
openssl rsa -in docker/keys/private.pem -pubout -out docker/keys/public.pem
```

---

## 12. Quick Reference

### Ports Map

| Port | Service |
|------|---------|
| 3000 | Web Store (Next.js) |
| 3001 | Dashboard (Next.js) |
| 3002 | POS Terminal (Next.js) |
| 4222 | NATS |
| 5050 | pgAdmin |
| 5432 | PostgreSQL (main) |
| 5433 | PostgreSQL (auth) |
| 6379 | Redis |
| 8000 | Auth Service (Go) |
| 8025 | MailHog UI |
| 8080 | Backend API (Laravel) |
| 8085 | Reverb WebSocket |
| 8222 | NATS Monitoring |
| 9443 | Portainer |

### Common Commands Cheat Sheet

```bash
# ── Docker ──
docker compose up -d                    # Start all services
docker compose down                     # Stop all services
docker compose logs -f <service>        # Follow logs
docker compose exec backend bash        # Shell into container
docker compose restart auth-service     # Restart single service

# ── Auth (Go) ──
cd callme-auth && make dev              # Dev with hot-reload
cd callme-auth && make test             # Run tests
cd callme-auth && make migrate-up       # Apply migrations

# ── Backend (Laravel) ──
cd callme-backend && php artisan serve --port=8080
cd callme-backend && php artisan test   # Run tests
cd callme-backend && php artisan migrate --seed

# ── Web Apps ──
cd callme-front && pnpm dev             # Dev server (:3000)
cd callme-dashboard && pnpm dev --port 3001
cd callme-pos && pnpm dev --port 3002
pnpm test                               # Unit tests (any app)
pnpm test:coverage                      # With coverage

# ── Flutter ──
cd call_me_app_mobile
flutter pub get                         # Install deps
dart run build_runner build --delete-conflicting-outputs
flutter run                             # Run on device
flutter test                            # Run tests
flutter analyze                         # Lint check

# ── E2E ──
npx playwright test                     # All E2E tests
npx playwright test --project=front     # Specific app
npx playwright test --ui                # Visual debugger
npx playwright show-report              # View report
```

### Test Summary (Current State)

```
Platform          Tests    Status
─────────────────────────────────
callme-front       57     ✅ All pass
callme-dashboard   51     ✅ All pass
callme-pos         76     ✅ All pass
Flutter mobile     22     ✅ All pass
Go auth            11     ✅ All pass
Laravel backend    42     ✅ All pass
─────────────────────────────────
Total             259     ✅ All pass
```

---

*Last updated: Phase 11 — Test Infrastructure Complete*
