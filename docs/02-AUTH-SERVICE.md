# Call Me — Auth Service

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Technology Choice](#technology-choice)
3. [Project Structure](#project-structure)
4. [API Endpoints](#api-endpoints)
5. [Database Schema](#database-schema)
6. [JWT Strategy](#jwt-strategy)
7. [Security Measures](#security-measures)
8. [Multi-App Integration](#multi-app-integration)
9. [Implementation Tasks](#implementation-tasks)

---

## Overview

The Auth Service is a standalone, centralized authentication and authorization microservice that handles all identity management for the Call Me platform. It is designed to be the single source of truth for user identity across all applications (web store, dashboard, POS, mobile app) and is built for scalability to support future apps.

### Why a Separate Auth Service?

- **Single Sign-On (SSO):** One account works across all apps
- **Scalability:** Can be scaled independently of business logic
- **Security Isolation:** Auth-related code and data are isolated
- **Future-Proof:** New apps connect without modifying the API
- **Language Optimization:** Go is optimized for high-concurrency auth workloads

---

## Technology Choice

### Recommended: Go (Golang)

| Criteria | Go | Node.js | Rust |
|----------|:--:|:-------:|:----:|
| Performance | ✅ Excellent | ⚠️ Good | ✅ Excellent |
| Concurrency | ✅ Goroutines | ⚠️ Event loop | ✅ Tokio |
| Security Libraries | ✅ Mature | ✅ Mature | ⚠️ Growing |
| Build/Deploy | ✅ Single binary | ⚠️ Node runtime | ✅ Single binary |
| Learning Curve | ✅ Moderate | ✅ Easy | ❌ Steep |
| Docker Image Size | ✅ ~10MB | ⚠️ ~150MB | ✅ ~10MB |
| Team Scalability | ✅ Good | ✅ Good | ⚠️ Harder |

**Decision: Go** — Best balance of performance, simplicity, security, and small footprint for an auth-critical service.

### Go Packages

| Package | Purpose |
|---------|---------|
| `github.com/gin-gonic/gin` | HTTP router & middleware |
| `github.com/golang-jwt/jwt/v5` | JWT creation & validation |
| `github.com/jackc/pgx/v5` | PostgreSQL driver |
| `github.com/redis/go-redis/v9` | Redis client |
| `github.com/nats-io/nats.go` | NATS messaging |
| `golang.org/x/crypto` | Password hashing (bcrypt/argon2) |
| `github.com/go-playground/validator/v10` | Request validation |
| `github.com/rs/zerolog` | Structured logging |
| `github.com/swaggo/swag` | Swagger/OpenAPI generation |
| `github.com/golang-migrate/migrate/v4` | Database migrations |
| `github.com/stretchr/testify` | Testing |
| `go.uber.org/ratelimit` | Rate limiting |

---

## Project Structure

```
callme-auth/
├── cmd/
│   └── server/
│       └── main.go                 # Entry point
├── internal/
│   ├── config/
│   │   └── config.go              # Environment configuration
│   ├── database/
│   │   ├── postgres.go            # PostgreSQL connection
│   │   └── redis.go               # Redis connection
│   ├── handlers/
│   │   ├── auth_handler.go        # Auth endpoints
│   │   ├── user_handler.go        # User management
│   │   ├── role_handler.go        # Role management
│   │   └── health_handler.go      # Health check
│   ├── middleware/
│   │   ├── auth.go                # JWT validation middleware
│   │   ├── cors.go                # CORS middleware
│   │   ├── ratelimit.go           # Rate limiting
│   │   └── logger.go              # Request logging
│   ├── models/
│   │   ├── user.go                # User model
│   │   ├── role.go                # Role model
│   │   ├── permission.go          # Permission model
│   │   └── token.go               # Token model
│   ├── repository/
│   │   ├── user_repo.go           # User DB operations
│   │   ├── role_repo.go           # Role DB operations
│   │   └── token_repo.go          # Token DB operations
│   ├── services/
│   │   ├── auth_service.go        # Auth business logic
│   │   ├── token_service.go       # JWT operations
│   │   ├── email_service.go       # Email sending
│   │   └── nats_service.go        # NATS event publishing
│   └── utils/
│       ├── response.go            # Standardized responses
│       ├── validator.go           # Custom validators
│       └── crypto.go              # Hashing utilities
├── migrations/
│   ├── 001_create_users.up.sql
│   ├── 001_create_users.down.sql
│   ├── 002_create_roles.up.sql
│   ├── 002_create_roles.down.sql
│   ├── 003_create_permissions.up.sql
│   ├── 003_create_permissions.down.sql
│   ├── 004_create_refresh_tokens.up.sql
│   └── 004_create_refresh_tokens.down.sql
├── docs/
│   └── swagger.json               # Auto-generated API docs
├── tests/
│   ├── auth_test.go
│   ├── user_test.go
│   └── integration_test.go
├── Dockerfile
├── Dockerfile.dev
├── go.mod
├── go.sum
├── Makefile
└── .env.example
```

---

## API Endpoints

### Authentication

| Method | Endpoint | Description | Auth Required | Rate Limit |
|--------|----------|-------------|:-------------:|:----------:|
| POST | `/auth/register` | Register new user | ❌ | 5/min |
| POST | `/auth/login` | Login with email/password | ❌ | 10/min |
| POST | `/auth/logout` | Logout (invalidate tokens) | ✅ | 30/min |
| POST | `/auth/refresh` | Refresh access token | ❌* | 30/min |
| POST | `/auth/forgot-password` | Request password reset | ❌ | 3/min |
| POST | `/auth/reset-password` | Reset password with token | ❌ | 5/min |
| POST | `/auth/verify-email` | Verify email address | ❌ | 5/min |
| POST | `/auth/resend-verification` | Resend verification email | ✅ | 2/min |

*Requires valid refresh token in httpOnly cookie

### User Management

| Method | Endpoint | Description | Auth Required | Permission |
|--------|----------|-------------|:-------------:|:----------:|
| GET | `/auth/me` | Get current user | ✅ | — |
| PUT | `/auth/me` | Update profile | ✅ | — |
| PUT | `/auth/me/password` | Change password | ✅ | — |
| GET | `/auth/users` | List all users | ✅ | `users.list` |
| GET | `/auth/users/:id` | Get user by ID | ✅ | `users.view` |
| PUT | `/auth/users/:id` | Update user | ✅ | `users.update` |
| DELETE | `/auth/users/:id` | Soft delete user | ✅ | `users.delete` |
| PUT | `/auth/users/:id/roles` | Assign roles | ✅ | `roles.assign` |
| PUT | `/auth/users/:id/status` | Activate/deactivate | ✅ | `users.update` |

### Role & Permission Management

| Method | Endpoint | Description | Auth Required | Permission |
|--------|----------|-------------|:-------------:|:----------:|
| GET | `/auth/roles` | List all roles | ✅ | `roles.list` |
| POST | `/auth/roles` | Create role | ✅ | `roles.create` |
| PUT | `/auth/roles/:id` | Update role | ✅ | `roles.update` |
| DELETE | `/auth/roles/:id` | Delete role | ✅ | `roles.delete` |
| GET | `/auth/permissions` | List all permissions | ✅ | `roles.list` |
| PUT | `/auth/roles/:id/permissions` | Set role permissions | ✅ | `roles.update` |

### Service-to-Service (Internal)

| Method | Endpoint | Description | Auth | Purpose |
|--------|----------|-------------|:----:|---------|
| POST | `/internal/validate-token` | Validate JWT | API Key | Laravel validates tokens |
| GET | `/internal/users/:id` | Get user data | API Key | Laravel fetches user |
| POST | `/internal/users/batch` | Get multiple users | API Key | Batch user lookup |
| GET | `/health` | Health check | ❌ | Docker/monitoring |
| GET | `/ready` | Readiness check | ❌ | Load balancer |

### Request/Response Examples

#### POST `/auth/register`

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecureP@ss123",
  "password_confirmation": "SecureP@ss123",
  "phone": "+1234567890"
}
```

**Response (201):**
```json
{
  "success": true,
  "message": "Registration successful. Please verify your email.",
  "data": {
    "user": {
      "id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "phone": "+1234567890",
      "email_verified": false,
      "created_at": "2026-03-03T12:00:00Z"
    }
  }
}
```

#### POST `/auth/login`

**Request:**
```json
{
  "email": "john@example.com",
  "password": "SecureP@ss123",
  "device_name": "web-browser",
  "app_id": "callme-front"
}
```

**Response (200):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid-here",
      "name": "John Doe",
      "email": "john@example.com",
      "roles": ["customer"],
      "permissions": ["orders.view", "orders.create"]
    },
    "access_token": "eyJhbGciOiJSUzI1NiIs...",
    "token_type": "Bearer",
    "expires_in": 900
  }
}
```
*Refresh token set in httpOnly cookie*

---

## Database Schema

### Auth Database (PostgreSQL)

```sql
-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    email_verified_at TIMESTAMPTZ,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    status VARCHAR(20) DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended', 'pending')),
    last_login_at TIMESTAMPTZ,
    last_login_ip VARCHAR(45),
    failed_login_attempts INT DEFAULT 0,
    locked_until TIMESTAMPTZ,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Roles table
CREATE TABLE roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    display_name VARCHAR(100) NOT NULL,
    description TEXT,
    is_system BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Permissions table
CREATE TABLE permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    display_name VARCHAR(150) NOT NULL,
    group_name VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Role-Permission pivot
CREATE TABLE role_permissions (
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    permission_id UUID REFERENCES permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

-- User-Role pivot
CREATE TABLE user_roles (
    user_id UUID REFERENCES users(id) ON DELETE CASCADE,
    role_id UUID REFERENCES roles(id) ON DELETE CASCADE,
    assigned_at TIMESTAMPTZ DEFAULT NOW(),
    assigned_by UUID REFERENCES users(id),
    PRIMARY KEY (user_id, role_id)
);

-- Refresh tokens
CREATE TABLE refresh_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL UNIQUE,
    device_name VARCHAR(100),
    app_id VARCHAR(50),
    ip_address VARCHAR(45),
    user_agent TEXT,
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Password reset tokens
CREATE TABLE password_resets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Email verification tokens
CREATE TABLE email_verifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token_hash VARCHAR(255) NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Audit log
CREATE TABLE auth_audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID REFERENCES users(id),
    action VARCHAR(50) NOT NULL,
    ip_address VARCHAR(45),
    user_agent TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_status ON users(status);
CREATE INDEX idx_users_deleted_at ON users(deleted_at);
CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens(expires_at);
CREATE INDEX idx_auth_audit_user_id ON auth_audit_log(user_id);
CREATE INDEX idx_auth_audit_action ON auth_audit_log(action);
CREATE INDEX idx_auth_audit_created_at ON auth_audit_log(created_at);
```

### Default Seed Data

```sql
-- Default roles
INSERT INTO roles (name, display_name, description, is_system) VALUES
('super_admin', 'Super Administrator', 'Full system access', TRUE),
('admin', 'Administrator', 'Administrative access', TRUE),
('store_manager', 'Store Manager', 'Manage store operations', TRUE),
('cashier', 'Cashier', 'POS operations', TRUE),
('inventory_manager', 'Inventory Manager', 'Manage inventory', TRUE),
('content_manager', 'Content Manager', 'Manage CMS content', TRUE),
('support_agent', 'Support Agent', 'Customer support', TRUE),
('customer', 'Customer', 'Regular customer', TRUE);

-- Default permissions (grouped)
INSERT INTO permissions (name, display_name, group_name) VALUES
-- Dashboard
('dashboard.view', 'View Dashboard', 'Dashboard'),
('dashboard.analytics', 'View Analytics', 'Dashboard'),
-- Products
('products.list', 'List Products', 'Products'),
('products.view', 'View Product', 'Products'),
('products.create', 'Create Product', 'Products'),
('products.update', 'Update Product', 'Products'),
('products.delete', 'Delete Product', 'Products'),
('products.import', 'Import Products', 'Products'),
('products.export', 'Export Products', 'Products'),
-- Orders
('orders.list', 'List Orders', 'Orders'),
('orders.view', 'View Order', 'Orders'),
('orders.create', 'Create Order', 'Orders'),
('orders.update', 'Update Order Status', 'Orders'),
('orders.cancel', 'Cancel Order', 'Orders'),
('orders.refund', 'Refund Order', 'Orders'),
-- Inventory
('inventory.view', 'View Inventory', 'Inventory'),
('inventory.update', 'Update Stock', 'Inventory'),
('inventory.alerts', 'Manage Alerts', 'Inventory'),
-- Users
('users.list', 'List Users', 'Users'),
('users.view', 'View User', 'Users'),
('users.create', 'Create User', 'Users'),
('users.update', 'Update User', 'Users'),
('users.delete', 'Delete User', 'Users'),
-- Roles
('roles.list', 'List Roles', 'Roles'),
('roles.create', 'Create Role', 'Roles'),
('roles.update', 'Update Role', 'Roles'),
('roles.delete', 'Delete Role', 'Roles'),
('roles.assign', 'Assign Roles', 'Roles'),
-- CMS
('cms.pages', 'Manage Pages', 'CMS'),
('cms.banners', 'Manage Banners', 'CMS'),
('cms.menus', 'Manage Menus', 'CMS'),
('cms.media', 'Manage Media', 'CMS'),
-- Settings
('settings.general', 'General Settings', 'Settings'),
('settings.payment', 'Payment Settings', 'Settings'),
('settings.shipping', 'Shipping Settings', 'Settings'),
('settings.theme', 'Theme Settings', 'Settings'),
('settings.notifications', 'Notification Settings', 'Settings'),
-- POS
('pos.sell', 'POS Sell', 'POS'),
('pos.refund', 'POS Refund', 'POS'),
('pos.shift', 'Manage Shifts', 'POS'),
('pos.reports', 'POS Reports', 'POS'),
-- Reports
('reports.sales', 'Sales Reports', 'Reports'),
('reports.products', 'Product Reports', 'Reports'),
('reports.customers', 'Customer Reports', 'Reports'),
('reports.financial', 'Financial Reports', 'Reports');
```

---

## JWT Strategy

### Access Token (JWT)

```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT",
    "kid": "key-id-1"
  },
  "payload": {
    "sub": "user-uuid",
    "iss": "callme-auth",
    "aud": ["callme-api", "callme-front", "callme-dashboard", "callme-pos", "callme-mobile"],
    "exp": 1709478000,
    "iat": 1709477100,
    "jti": "unique-token-id",
    "name": "John Doe",
    "email": "john@example.com",
    "roles": ["customer"],
    "permissions": ["orders.view", "orders.create"]
  }
}
```

### Key Rotation

- RSA 2048-bit key pairs
- Key ID (`kid`) in JWT header for key identification
- Rotate keys every 90 days
- Old keys valid for 24h after rotation (grace period)
- Keys stored in environment variables or secrets manager

### Token Lifecycle

```
Login → Access Token (15 min) + Refresh Token (30 days, httpOnly cookie)
    │
    ├── API Request → Validate Access Token (no DB call, verify signature)
    │   ├── Valid → Process request
    │   └── Expired → Client calls /auth/refresh
    │
    ├── Refresh → Validate Refresh Token (DB check)
    │   ├── Valid → New Access Token + New Refresh Token (rotation)
    │   └── Invalid → Force re-login
    │
    └── Logout → Blacklist Access Token JTI in Redis + Revoke Refresh Token in DB
```

---

## Security Measures

### Password Security

- **Hashing:** Argon2id (preferred) or bcrypt (fallback)
- **Minimum Requirements:** 8+ chars, 1 uppercase, 1 lowercase, 1 number, 1 special
- **Breach Detection:** Check against Have I Been Pwned API (optional)
- **Account Lockout:** 5 failed attempts → 15-minute lockout

### Request Security

- **Rate Limiting:** Per-endpoint rate limits (see API table)
- **CORS:** Whitelist known origins only
- **CSRF:** Double-submit cookie pattern for web apps
- **Input Validation:** All inputs validated and sanitized
- **SQL Injection:** Parameterized queries only
- **Brute Force:** Progressive delay after failed attempts

### Token Security

- **Access Token:** Short-lived (15 min), signed with RSA256
- **Refresh Token:** httpOnly, Secure, SameSite=Strict cookie
- **Token Rotation:** Every refresh generates a new refresh token
- **Token Revocation:** Immediate via Redis blacklist
- **Token Family:** Detect refresh token reuse (compromised family revocation)

### Monitoring & Audit

- All auth events logged to `auth_audit_log`
- Failed login attempts tracked per user
- Suspicious activity alerts (multiple failed logins, unusual locations)
- Structured logging with correlation IDs

---

## Multi-App Integration

### How Apps Connect

```
┌──────────────┐
│  callme-front│──┐
├──────────────┤  │
│  callme-dash │──┤   ┌─────────────┐     ┌──────────────┐
├──────────────┤  ├──►│ callme-auth  │────►│ callme-api   │
│  callme-pos  │──┤   │ (Go Service) │     │ (Laravel 12) │
├──────────────┤  │   └─────────────┘     └──────────────┘
│  mobile-app  │──┘         │
└──────────────┘       Public Key shared
                       with all services
                       for JWT verification
```

### Integration Steps for New Apps

1. Register the app in auth service config (add to `aud` claim)
2. Share the public key with the new app
3. Implement login/register UI pointing to auth endpoints
4. Store tokens appropriately (cookies for web, secure storage for mobile)
5. Add auth middleware to validate JWT on protected routes
6. Subscribe to user events via NATS for sync

### SDK/Client Libraries

Provide lightweight auth client libraries for each platform:

- **TypeScript/Next.js:** `@callme/auth-client` — Cookie-based auth with middleware
- **Flutter/Dart:** `callme_auth` — Secure storage + token refresh interceptor
- **Laravel/PHP:** `callme/auth-sdk` — Middleware for JWT validation

---

## Implementation Tasks

### Phase 1: Core Auth (Priority: Critical)

- [ ] Project scaffolding (Go modules, folder structure)
- [ ] Database connection (PostgreSQL + pgx)
- [ ] Redis connection (go-redis)
- [ ] Database migrations setup
- [ ] User model and repository
- [ ] Password hashing (Argon2id)
- [ ] JWT token generation and validation (RS256)
- [ ] POST `/auth/register` endpoint
- [ ] POST `/auth/login` endpoint
- [ ] POST `/auth/logout` endpoint
- [ ] POST `/auth/refresh` endpoint
- [ ] GET `/auth/me` endpoint
- [ ] Middleware: JWT validation
- [ ] Middleware: CORS
- [ ] Middleware: Rate limiting
- [ ] Standardized error responses
- [ ] Health check endpoint
- [ ] Unit tests for all endpoints
- [ ] Integration tests
- [ ] Dockerfile + docker-compose service
- [ ] Environment configuration (.env)

### Phase 2: Roles & Permissions

- [ ] Roles CRUD
- [ ] Permissions seeding
- [ ] Role-permission assignment
- [ ] User-role assignment
- [ ] Permission checking middleware
- [ ] Role hierarchy enforcement
- [ ] Tests for RBAC

### Phase 3: Advanced Features

- [ ] Email verification flow
- [ ] Password reset flow
- [ ] Profile update
- [ ] Password change
- [ ] Account lockout after failed attempts
- [ ] NATS event publishing (user.created, user.updated, etc.)
- [ ] Audit logging
- [ ] Token family tracking (reuse detection)
- [ ] Service-to-service internal endpoints
- [ ] Swagger/OpenAPI docs generation

### Phase 4: Polish

- [ ] OAuth social login (Google, Apple)
- [ ] API key management for service-to-service
- [ ] Key rotation mechanism
- [ ] Performance optimization
- [ ] Load testing
- [ ] Security audit
