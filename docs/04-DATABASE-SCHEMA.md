# Call Me — Database Schema

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Database Strategy](#database-strategy)
3. [Main Database Schema](#main-database-schema)
4. [Indexes & Performance](#indexes--performance)
5. [Seed Data](#seed-data)

---

## Overview

The Call Me platform uses **two separate PostgreSQL databases:**

1. **Auth Database** (`callme_auth`) — Managed by the Auth Service (see [02-AUTH-SERVICE.md](02-AUTH-SERVICE.md))
2. **Main Database** (`callme_main`) — Managed by Laravel 12, contains all business data

This document covers the **Main Database** schema.

---

## Database Strategy

- **Engine:** PostgreSQL 16+
- **UUID Primary Keys:** All tables use UUIDs for distributed-friendly IDs
- **Soft Deletes:** All major entities support soft deletion
- **Timestamps:** All tables include `created_at` and `updated_at`
- **JSONB Fields:** Used for flexible metadata and specifications
- **Full Text Search:** PostgreSQL tsvector for product search
- **Indexes:** Strategic indexes on foreign keys, search fields, and frequently filtered columns

---

## Main Database Schema

### Products & Catalog

```sql
-- Categories (self-referencing tree)
CREATE TABLE categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    parent_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    sort_order INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    meta_title VARCHAR(255),
    meta_description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Brands
CREATE TABLE brands (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    logo_url VARCHAR(500),
    website_url VARCHAR(500),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Products
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,
    brand_id UUID REFERENCES brands(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    short_description VARCHAR(500),
    description TEXT,
    base_price DECIMAL(10,2) NOT NULL DEFAULT 0,
    compare_at_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100),
    weight DECIMAL(8,2),
    weight_unit VARCHAR(10) DEFAULT 'g',
    length DECIMAL(8,2),
    width DECIMAL(8,2),
    height DECIMAL(8,2),
    dimension_unit VARCHAR(10) DEFAULT 'cm',
    is_active BOOLEAN DEFAULT TRUE,
    is_featured BOOLEAN DEFAULT FALSE,
    is_digital BOOLEAN DEFAULT FALSE,
    requires_shipping BOOLEAN DEFAULT TRUE,
    tax_class VARCHAR(50) DEFAULT 'standard',
    meta_title VARCHAR(255),
    meta_description TEXT,
    search_vector TSVECTOR,
    view_count INT DEFAULT 0,
    sort_order INT DEFAULT 0,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Product Variants (e.g., iPhone 15 - 128GB - Black)
CREATE TABLE product_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    sku VARCHAR(100) UNIQUE,
    barcode VARCHAR(100),
    price DECIMAL(10,2) NOT NULL,
    compare_at_price DECIMAL(10,2),
    cost_price DECIMAL(10,2),
    weight DECIMAL(8,2),
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    options JSONB DEFAULT '{}',
    -- options example: {"color": "Black", "storage": "128GB"}
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Product Images
CREATE TABLE product_images (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL,
    url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255),
    sort_order INT DEFAULT 0,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product Specifications (key-value pairs)
CREATE TABLE product_specifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    group_name VARCHAR(100) DEFAULT 'General',
    key VARCHAR(100) NOT NULL,
    value VARCHAR(500) NOT NULL,
    sort_order INT DEFAULT 0
);

-- Tags
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL UNIQUE,
    slug VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product-Tag pivot
CREATE TABLE product_tags (
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
    PRIMARY KEY (product_id, tag_id)
);

-- Collections (curated product groups)
CREATE TABLE collections (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    description TEXT,
    image_url VARCHAR(500),
    type VARCHAR(20) DEFAULT 'manual' CHECK (type IN ('manual', 'automated')),
    conditions JSONB,
    -- For automated: {"rules": [{"field": "price", "operator": "lt", "value": 100}]}
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Collection-Product pivot
CREATE TABLE collection_products (
    collection_id UUID REFERENCES collections(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE CASCADE,
    sort_order INT DEFAULT 0,
    PRIMARY KEY (collection_id, product_id)
);
```

### Inventory

```sql
-- Inventory per variant
CREATE TABLE inventory (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_variant_id UUID NOT NULL UNIQUE REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 0,
    reserved_quantity INT NOT NULL DEFAULT 0,
    low_stock_threshold INT DEFAULT 5,
    track_inventory BOOLEAN DEFAULT TRUE,
    allow_backorder BOOLEAN DEFAULT FALSE,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Inventory Movements (audit trail)
CREATE TABLE inventory_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN (
        'purchase', 'sale', 'return', 'adjustment',
        'transfer', 'damage', 'pos_sale', 'pos_return'
    )),
    quantity INT NOT NULL, -- positive for IN, negative for OUT
    previous_quantity INT NOT NULL,
    new_quantity INT NOT NULL,
    reference_type VARCHAR(50), -- 'order', 'pos_transaction', 'manual'
    reference_id UUID,
    notes TEXT,
    performed_by UUID, -- user_id from auth service
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Customers & Addresses

```sql
-- Customers (linked to auth service users)
CREATE TABLE customers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE, -- from auth service
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    avatar_url VARCHAR(500),
    date_of_birth DATE,
    gender VARCHAR(20),
    notes TEXT,
    total_orders INT DEFAULT 0,
    total_spent DECIMAL(12,2) DEFAULT 0,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Addresses
CREATE TABLE addresses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    label VARCHAR(50) DEFAULT 'Home',
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    address_line_1 VARCHAR(255) NOT NULL,
    address_line_2 VARCHAR(255),
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100),
    postal_code VARCHAR(20),
    country_code CHAR(2) NOT NULL DEFAULT 'US',
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);
```

### Cart

```sql
-- Cart
CREATE TABLE carts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID REFERENCES customers(id) ON DELETE CASCADE,
    session_id VARCHAR(255), -- for guest carts
    coupon_id UUID REFERENCES coupons(id) ON DELETE SET NULL,
    subtotal DECIMAL(10,2) DEFAULT 0,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    notes TEXT,
    expires_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cart Items
CREATE TABLE cart_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE,
    product_variant_id UUID NOT NULL REFERENCES product_variants(id) ON DELETE CASCADE,
    quantity INT NOT NULL DEFAULT 1 CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(cart_id, product_variant_id)
);
```

### Orders & Payments

```sql
-- Orders
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_number VARCHAR(20) NOT NULL UNIQUE,
    customer_id UUID NOT NULL REFERENCES customers(id),
    shipping_address_id UUID REFERENCES addresses(id),
    billing_address_id UUID REFERENCES addresses(id),
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN (
        'pending', 'confirmed', 'processing', 'shipped',
        'delivered', 'completed', 'cancelled', 'returned',
        'refunded', 'payment_failed', 'on_hold', 'delivery_failed'
    )),
    payment_method VARCHAR(30) NOT NULL CHECK (payment_method IN (
        'stripe', 'cod', 'pos_cash', 'pos_card'
    )),
    payment_status VARCHAR(20) DEFAULT 'pending' CHECK (payment_status IN (
        'pending', 'paid', 'partially_paid', 'refunded',
        'partially_refunded', 'failed'
    )),
    source VARCHAR(20) DEFAULT 'web' CHECK (source IN (
        'web', 'mobile', 'pos'
    )),
    subtotal DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    shipping_amount DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    currency CHAR(3) DEFAULT 'USD',
    coupon_id UUID REFERENCES coupons(id) ON DELETE SET NULL,
    coupon_code VARCHAR(50),
    shipping_method VARCHAR(50),
    tracking_number VARCHAR(100),
    tracking_url VARCHAR(500),
    notes TEXT,
    customer_notes TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    metadata JSONB DEFAULT '{}',
    confirmed_at TIMESTAMPTZ,
    shipped_at TIMESTAMPTZ,
    delivered_at TIMESTAMPTZ,
    cancelled_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Order Items
CREATE TABLE order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    product_variant_id UUID NOT NULL REFERENCES product_variants(id),
    product_name VARCHAR(255) NOT NULL, -- snapshot
    variant_name VARCHAR(255), -- snapshot
    sku VARCHAR(100), -- snapshot
    quantity INT NOT NULL CHECK (quantity > 0),
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Order Status History
CREATE TABLE order_status_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    from_status VARCHAR(30),
    to_status VARCHAR(30) NOT NULL,
    notes TEXT,
    changed_by UUID, -- user_id
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Payments
CREATE TABLE payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    method VARCHAR(30) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN (
        'pending', 'processing', 'succeeded', 'failed', 'cancelled', 'refunded'
    )),
    amount DECIMAL(10,2) NOT NULL,
    currency CHAR(3) DEFAULT 'USD',
    stripe_payment_intent_id VARCHAR(255),
    stripe_charge_id VARCHAR(255),
    gateway_response JSONB,
    paid_at TIMESTAMPTZ,
    failed_at TIMESTAMPTZ,
    failure_reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Refunds
CREATE TABLE refunds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    payment_id UUID REFERENCES payments(id),
    amount DECIMAL(10,2) NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN (
        'pending', 'processing', 'completed', 'failed'
    )),
    stripe_refund_id VARCHAR(255),
    refunded_by UUID, -- user_id
    refunded_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Coupons & Promotions

```sql
-- Coupons
CREATE TABLE coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code VARCHAR(50) NOT NULL UNIQUE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('percentage', 'fixed', 'free_shipping')),
    value DECIMAL(10,2) NOT NULL,
    minimum_order_amount DECIMAL(10,2),
    maximum_discount_amount DECIMAL(10,2),
    usage_limit INT,
    usage_limit_per_user INT DEFAULT 1,
    used_count INT DEFAULT 0,
    applicable_products JSONB, -- null = all products
    applicable_categories JSONB, -- null = all categories
    starts_at TIMESTAMPTZ,
    expires_at TIMESTAMPTZ,
    is_active BOOLEAN DEFAULT TRUE,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Coupon Usage tracking
CREATE TABLE coupon_usages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_id UUID NOT NULL REFERENCES coupons(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    discount_amount DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Shipping & Tax

```sql
-- Shipping Zones
CREATE TABLE shipping_zones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    countries JSONB NOT NULL DEFAULT '[]', -- ["US", "CA"]
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Shipping Rates
CREATE TABLE shipping_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shipping_zone_id UUID NOT NULL REFERENCES shipping_zones(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL, -- "Standard", "Express"
    type VARCHAR(20) NOT NULL CHECK (type IN ('flat', 'weight_based', 'price_based', 'free')),
    price DECIMAL(10,2) DEFAULT 0,
    min_weight DECIMAL(8,2),
    max_weight DECIMAL(8,2),
    min_order_amount DECIMAL(10,2),
    max_order_amount DECIMAL(10,2),
    estimated_days_min INT,
    estimated_days_max INT,
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tax Rules
CREATE TABLE tax_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) NOT NULL,
    country_code CHAR(2),
    state VARCHAR(100),
    tax_class VARCHAR(50) DEFAULT 'standard',
    rate DECIMAL(5,4) NOT NULL, -- e.g., 0.0800 for 8%
    is_compound BOOLEAN DEFAULT FALSE,
    priority INT DEFAULT 0,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Reviews & Wishlist

```sql
-- Reviews
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    title VARCHAR(255),
    content TEXT,
    is_verified_purchase BOOLEAN DEFAULT FALSE,
    is_approved BOOLEAN DEFAULT FALSE,
    approved_by UUID,
    approved_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ,
    UNIQUE(product_id, customer_id) -- one review per product per customer
);

-- Wishlist
CREATE TABLE wishlists (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(customer_id, product_id)
);
```

### CMS & Content

```sql
-- Banners
CREATE TABLE banners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255),
    subtitle VARCHAR(500),
    image_url VARCHAR(500) NOT NULL,
    mobile_image_url VARCHAR(500),
    link_url VARCHAR(500),
    link_text VARCHAR(100),
    position VARCHAR(50) DEFAULT 'home_top', -- home_top, home_middle, category_top, etc.
    background_color VARCHAR(7),
    text_color VARCHAR(7),
    is_active BOOLEAN DEFAULT TRUE,
    starts_at TIMESTAMPTZ,
    ends_at TIMESTAMPTZ,
    sort_order INT DEFAULT 0,
    target_apps JSONB DEFAULT '["web", "mobile"]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Sliders
CREATE TABLE sliders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    position VARCHAR(50) DEFAULT 'home_hero',
    autoplay BOOLEAN DEFAULT TRUE,
    autoplay_speed INT DEFAULT 5000, -- milliseconds
    is_active BOOLEAN DEFAULT TRUE,
    target_apps JSONB DEFAULT '["web", "mobile"]',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Slider Items
CREATE TABLE slider_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    slider_id UUID NOT NULL REFERENCES sliders(id) ON DELETE CASCADE,
    title VARCHAR(255),
    subtitle VARCHAR(500),
    description TEXT,
    image_url VARCHAR(500) NOT NULL,
    mobile_image_url VARCHAR(500),
    video_url VARCHAR(500),
    link_url VARCHAR(500),
    link_text VARCHAR(100),
    text_position VARCHAR(20) DEFAULT 'center', -- left, center, right
    text_color VARCHAR(7) DEFAULT '#FFFFFF',
    overlay_color VARCHAR(9), -- with alpha: #00000080
    is_active BOOLEAN DEFAULT TRUE,
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- CMS Pages
CREATE TABLE pages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL UNIQUE,
    content TEXT, -- HTML or Markdown
    type VARCHAR(30) DEFAULT 'page' CHECK (type IN ('page', 'landing', 'policy')),
    is_published BOOLEAN DEFAULT FALSE,
    meta_title VARCHAR(255),
    meta_description TEXT,
    published_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

-- Page Blocks (for block-based page building)
CREATE TABLE page_blocks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    page_id UUID NOT NULL REFERENCES pages(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL, -- 'hero', 'text', 'image', 'video', 'products', 'newsletter', 'cta'
    content JSONB NOT NULL DEFAULT '{}',
    -- content example for 'hero': {"heading": "...", "subheading": "...", "image_url": "...", "cta_text": "...", "cta_link": "..."}
    settings JSONB DEFAULT '{}',
    -- settings example: {"background_color": "#fff", "padding": "lg", "full_width": true}
    sort_order INT DEFAULT 0,
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Media Library
CREATE TABLE media (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    filename VARCHAR(255) NOT NULL,
    original_filename VARCHAR(255) NOT NULL,
    mime_type VARCHAR(100) NOT NULL,
    size INT NOT NULL, -- bytes
    path VARCHAR(500) NOT NULL,
    url VARCHAR(500) NOT NULL,
    alt_text VARCHAR(255),
    folder VARCHAR(100) DEFAULT 'general',
    width INT,
    height INT,
    thumbnails JSONB DEFAULT '{}',
    -- thumbnails: {"sm": "url", "md": "url", "lg": "url"}
    uploaded_by UUID, -- user_id
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);
```

### Settings & Theme

```sql
-- Currencies
CREATE TABLE currencies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code CHAR(3) NOT NULL UNIQUE,                -- 'USD', 'SYR', 'EUR', 'SAR'
    name VARCHAR(100) NOT NULL,                  -- 'US Dollar'
    name_ar VARCHAR(100),                        -- 'دولار أمريكي'
    symbol VARCHAR(10) NOT NULL,                 -- '$', 'ل.س', '€'
    symbol_native VARCHAR(10),                   -- '$', 'ل.س'
    decimal_digits INT DEFAULT 2,                -- 2 for USD, 0 for SYR
    rounding DECIMAL(10,4) DEFAULT 0,            -- smallest unit rounding
    is_base BOOLEAN DEFAULT FALSE,               -- TRUE = store's base currency (only one)
    is_active BOOLEAN DEFAULT TRUE,
    position VARCHAR(10) DEFAULT 'before',       -- 'before' ($100) or 'after' (100 ل.س)
    thousands_separator VARCHAR(5) DEFAULT ',',
    decimal_separator VARCHAR(5) DEFAULT '.',
    space_between BOOLEAN DEFAULT FALSE,         -- space between symbol and amount
    sort_order INT DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exchange Rates (live + manual)
CREATE TABLE exchange_rates (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    base_currency_id UUID NOT NULL REFERENCES currencies(id) ON DELETE CASCADE,
    target_currency_id UUID NOT NULL REFERENCES currencies(id) ON DELETE CASCADE,
    rate DECIMAL(18,8) NOT NULL,                 -- e.g., 1 USD = 14500.00000000 SYR
    buy_rate DECIMAL(18,8),                      -- optional buy/sell spread
    sell_rate DECIMAL(18,8),
    source VARCHAR(30) DEFAULT 'manual',         -- 'manual', 'api', 'central_bank', 'market'
    source_name VARCHAR(100),                    -- 'Central Bank of Syria', 'Open Market'
    is_active BOOLEAN DEFAULT TRUE,
    priority INT DEFAULT 0,                      -- higher = preferred when multiple rates exist
    valid_from TIMESTAMPTZ DEFAULT NOW(),
    valid_until TIMESTAMPTZ,                     -- NULL = no expiry
    updated_by UUID,                             -- user_id from auth
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(base_currency_id, target_currency_id, source)
);

-- Exchange Rate History (audit trail + charts)
CREATE TABLE exchange_rate_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    base_currency_id UUID NOT NULL REFERENCES currencies(id) ON DELETE CASCADE,
    target_currency_id UUID NOT NULL REFERENCES currencies(id) ON DELETE CASCADE,
    rate DECIMAL(18,8) NOT NULL,
    buy_rate DECIMAL(18,8),
    sell_rate DECIMAL(18,8),
    source VARCHAR(30) DEFAULT 'manual',
    recorded_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB DEFAULT '{}'                  -- extra info (market conditions, notes)
);

-- Currency Conversion Log (tracks every conversion for reconciliation)
CREATE TABLE currency_conversions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    order_id UUID REFERENCES orders(id) ON DELETE SET NULL,
    from_currency_id UUID NOT NULL REFERENCES currencies(id),
    to_currency_id UUID NOT NULL REFERENCES currencies(id),
    original_amount DECIMAL(18,4) NOT NULL,
    converted_amount DECIMAL(18,4) NOT NULL,
    rate_used DECIMAL(18,8) NOT NULL,
    rate_source VARCHAR(30),
    conversion_type VARCHAR(20) DEFAULT 'order', -- 'order', 'display', 'report', 'pos'
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Settings (key-value store)
CREATE TABLE settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    group_name VARCHAR(50) NOT NULL, -- 'general', 'payment', 'shipping', 'email', 'seo'
    key VARCHAR(100) NOT NULL UNIQUE,
    value TEXT,
    type VARCHAR(20) DEFAULT 'string', -- string, number, boolean, json, file
    is_public BOOLEAN DEFAULT FALSE, -- visible to frontend without auth
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Theme Configuration (per-app customization)
CREATE TABLE theme_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id VARCHAR(50) NOT NULL, -- 'web', 'mobile', 'pos', 'dashboard'
    config JSONB NOT NULL DEFAULT '{}',
    -- config: {
    --   "primary_color": "#3B82F6",
    --   "secondary_color": "#10B981",
    --   "accent_color": "#F59E0B",
    --   "background_color": "#FFFFFF",
    --   "text_color": "#1F2937",
    --   "font_family": "Inter",
    --   "border_radius": "8px",
    --   "logo_url": "...",
    --   "dark_mode": { ... }
    -- }
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- App Metadata (per-app metadata like icons, names)
CREATE TABLE app_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_id VARCHAR(50) NOT NULL UNIQUE,
    app_name VARCHAR(100) NOT NULL DEFAULT 'Call Me',
    app_short_name VARCHAR(50) DEFAULT 'CallMe',
    description TEXT,
    tagline VARCHAR(255),
    favicon_url VARCHAR(500),
    icon_192_url VARCHAR(500),
    icon_512_url VARCHAR(500),
    apple_touch_icon_url VARCHAR(500),
    splash_screen_url VARCHAR(500),
    og_image_url VARCHAR(500),
    theme_color VARCHAR(7) DEFAULT '#3B82F6',
    background_color VARCHAR(7) DEFAULT '#FFFFFF',
    msapplication_tile_color VARCHAR(7),
    manifest_extra JSONB DEFAULT '{}',
    seo_title VARCHAR(255),
    seo_description TEXT,
    seo_keywords TEXT,
    google_analytics_id VARCHAR(50),
    facebook_pixel_id VARCHAR(50),
    custom_head_scripts TEXT,
    custom_body_scripts TEXT,
    social_links JSONB DEFAULT '{}',
    -- social_links: {"facebook": "url", "instagram": "url", "twitter": "url", "tiktok": "url"}
    contact_info JSONB DEFAULT '{}',
    -- contact_info: {"email": "...", "phone": "...", "address": "...", "whatsapp": "..."}
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Feature Toggles

```sql
-- Feature Toggles (activate/deactivate platform features from dashboard)
CREATE TABLE feature_toggles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    key VARCHAR(100) NOT NULL UNIQUE,           -- 'taxes', 'coupons', 'reviews', 'wishlist', etc.
    name VARCHAR(255) NOT NULL,                  -- Human-readable: 'Tax Calculation'
    description TEXT,                            -- 'Enable tax calculation on orders'
    is_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    group_name VARCHAR(50) DEFAULT 'general',    -- 'general', 'checkout', 'catalog', 'pos'
    config JSONB DEFAULT '{}',                   -- Feature-specific config when enabled
    -- config example for 'taxes': {"default_rate": 0.08, "inclusive": false}
    -- config example for 'reviews': {"require_approval": true, "min_purchase": true}
    target_apps JSONB DEFAULT '["web", "mobile", "pos", "dashboard"]',
    sort_order INT DEFAULT 0,
    updated_by UUID,                             -- user_id from auth
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Translations (i18n)

```sql
-- Translatable content (for products, categories, brands, pages, etc.)
CREATE TABLE translations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    translatable_type VARCHAR(100) NOT NULL,     -- 'product', 'category', 'brand', 'page', 'banner', etc.
    translatable_id UUID NOT NULL,               -- ID of the source record
    locale CHAR(2) NOT NULL,                     -- 'en', 'ar'
    field VARCHAR(100) NOT NULL,                 -- 'name', 'description', 'short_description', 'meta_title', etc.
    value TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(translatable_type, translatable_id, locale, field)
);

CREATE INDEX idx_translations_lookup ON translations(translatable_type, translatable_id, locale);
CREATE INDEX idx_translations_locale ON translations(locale);
```

### POS

```sql
-- POS Shifts
CREATE TABLE pos_shifts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cashier_id UUID NOT NULL, -- user_id from auth
    cashier_name VARCHAR(255) NOT NULL,
    opened_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    closed_at TIMESTAMPTZ,
    opening_cash DECIMAL(10,2) DEFAULT 0,
    closing_cash DECIMAL(10,2),
    expected_cash DECIMAL(10,2),
    cash_difference DECIMAL(10,2),
    total_sales DECIMAL(10,2) DEFAULT 0,
    total_refunds DECIMAL(10,2) DEFAULT 0,
    total_transactions INT DEFAULT 0,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'open' CHECK (status IN ('open', 'closed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- POS Transactions
CREATE TABLE pos_transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    shift_id UUID NOT NULL REFERENCES pos_shifts(id),
    order_id UUID REFERENCES orders(id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('sale', 'refund', 'void')),
    payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('cash', 'card', 'split')),
    amount DECIMAL(10,2) NOT NULL,
    cash_received DECIMAL(10,2),
    change_due DECIMAL(10,2),
    receipt_number VARCHAR(50),
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Notifications

```sql
-- Notifications (in-app)
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL, -- from auth service
    type VARCHAR(50) NOT NULL, -- 'order_created', 'order_shipped', 'low_stock', etc.
    title VARCHAR(255) NOT NULL,
    body TEXT,
    data JSONB DEFAULT '{}',
    -- data: {"order_id": "...", "action_url": "/orders/123"}
    channel VARCHAR(20) DEFAULT 'in_app', -- 'in_app', 'push', 'email'
    read_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FCM Device Tokens
CREATE TABLE device_tokens (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    token VARCHAR(500) NOT NULL,
    device_type VARCHAR(20) NOT NULL CHECK (device_type IN ('ios', 'android', 'web')),
    device_name VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, token)
);
```

---

## Indexes & Performance

```sql
-- Products
CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_brand ON products(brand_id);
CREATE INDEX idx_products_slug ON products(slug);
CREATE INDEX idx_products_active ON products(is_active);
CREATE INDEX idx_products_featured ON products(is_featured) WHERE is_featured = TRUE;
CREATE INDEX idx_products_price ON products(base_price);
CREATE INDEX idx_products_search ON products USING GIN(search_vector);
CREATE INDEX idx_products_created ON products(created_at DESC);
CREATE INDEX idx_products_deleted ON products(deleted_at) WHERE deleted_at IS NULL;

-- Variants
CREATE INDEX idx_variants_product ON product_variants(product_id);
CREATE INDEX idx_variants_sku ON product_variants(sku);
CREATE INDEX idx_variants_barcode ON product_variants(barcode);

-- Orders
CREATE INDEX idx_orders_customer ON orders(customer_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_number ON orders(order_number);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_source ON orders(source);
CREATE INDEX idx_orders_payment_status ON orders(payment_status);

-- Cart
CREATE INDEX idx_carts_customer ON carts(customer_id);
CREATE INDEX idx_carts_session ON carts(session_id);
CREATE INDEX idx_cart_items_cart ON cart_items(cart_id);

-- Inventory
CREATE INDEX idx_inventory_variant ON inventory(product_variant_id);
CREATE INDEX idx_inventory_low ON inventory(quantity) WHERE quantity <= low_stock_threshold;
CREATE INDEX idx_inventory_movements_variant ON inventory_movements(product_variant_id);
CREATE INDEX idx_inventory_movements_created ON inventory_movements(created_at DESC);

-- Reviews
CREATE INDEX idx_reviews_product ON reviews(product_id);
CREATE INDEX idx_reviews_customer ON reviews(customer_id);
CREATE INDEX idx_reviews_approved ON reviews(is_approved) WHERE is_approved = TRUE;

-- Notifications
CREATE INDEX idx_notifications_user ON notifications(user_id);
CREATE INDEX idx_notifications_unread ON notifications(user_id) WHERE read_at IS NULL;
CREATE INDEX idx_notifications_created ON notifications(created_at DESC);

-- CMS
CREATE INDEX idx_banners_active ON banners(is_active, position);
CREATE INDEX idx_sliders_active ON sliders(is_active, position);
CREATE INDEX idx_pages_slug ON pages(slug);

-- POS
CREATE INDEX idx_pos_shifts_cashier ON pos_shifts(cashier_id);
CREATE INDEX idx_pos_shifts_status ON pos_shifts(status);
CREATE INDEX idx_pos_transactions_shift ON pos_transactions(shift_id);

-- Currencies
CREATE INDEX idx_currencies_code ON currencies(code);
CREATE INDEX idx_currencies_active ON currencies(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_currencies_base ON currencies(is_base) WHERE is_base = TRUE;
CREATE INDEX idx_exchange_rates_pair ON exchange_rates(base_currency_id, target_currency_id);
CREATE INDEX idx_exchange_rates_active ON exchange_rates(is_active) WHERE is_active = TRUE;
CREATE INDEX idx_exchange_rate_history_pair ON exchange_rate_history(base_currency_id, target_currency_id);
CREATE INDEX idx_exchange_rate_history_recorded ON exchange_rate_history(recorded_at DESC);
CREATE INDEX idx_currency_conversions_order ON currency_conversions(order_id);
CREATE INDEX idx_currency_conversions_created ON currency_conversions(created_at DESC);

-- Feature Toggles
CREATE INDEX idx_feature_toggles_key ON feature_toggles(key);
CREATE INDEX idx_feature_toggles_group ON feature_toggles(group_name);
CREATE INDEX idx_feature_toggles_enabled ON feature_toggles(is_enabled);

-- Full text search trigger
CREATE OR REPLACE FUNCTION products_search_trigger() RETURNS trigger AS $$
BEGIN
    NEW.search_vector :=
        setweight(to_tsvector('english', COALESCE(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', COALESCE(NEW.short_description, '')), 'B') ||
        setweight(to_tsvector('english', COALESCE(NEW.description, '')), 'C');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER products_search_update
    BEFORE INSERT OR UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION products_search_trigger();
```

---

## Seed Data

### Default Settings

```sql
INSERT INTO settings (group_name, key, value, type, is_public, description) VALUES
-- General
('general', 'store_name', 'Call Me', 'string', TRUE, 'Store name'),
('general', 'store_email', 'info@callme.com', 'string', FALSE, 'Store email'),
('general', 'store_phone', '+1234567890', 'string', TRUE, 'Store phone'),
('general', 'store_address', '', 'string', TRUE, 'Store physical address'),
('general', 'store_currency', 'USD', 'string', TRUE, 'Store currency'),
('general', 'store_currency_symbol', '$', 'string', TRUE, 'Currency symbol'),
('general', 'store_locale', 'en', 'string', TRUE, 'Default locale'),
('general', 'store_timezone', 'UTC', 'string', FALSE, 'Timezone'),
-- Payment
('payment', 'stripe_enabled', 'true', 'boolean', FALSE, 'Enable Stripe payments'),
('payment', 'cod_enabled', 'true', 'boolean', FALSE, 'Enable Cash on Delivery'),
('payment', 'cod_extra_fee', '0', 'number', FALSE, 'COD extra fee'),
-- Shipping
('shipping', 'free_shipping_threshold', '50', 'number', TRUE, 'Free shipping minimum'),
('shipping', 'default_weight_unit', 'g', 'string', FALSE, 'Default weight unit'),
-- SEO
('seo', 'meta_title', 'Call Me - Tech Store', 'string', TRUE, 'Default page title'),
('seo', 'meta_description', 'Your one-stop shop for phones, accessories, and tech', 'string', TRUE, 'Default meta description'),
-- Inventory
('inventory', 'low_stock_threshold', '5', 'number', FALSE, 'Default low stock alert threshold'),
('inventory', 'track_inventory', 'true', 'boolean', FALSE, 'Enable inventory tracking');

-- Default Feature Toggles
INSERT INTO feature_toggles (key, name, description, is_enabled, group_name, config) VALUES
('taxes', 'Tax Calculation', 'Enable tax calculation on orders and POS', TRUE, 'checkout', '{"default_rate": 0.08, "inclusive": false, "display_in_cart": true}'),
('coupons', 'Coupons & Discounts', 'Enable coupon codes and promotional discounts', TRUE, 'checkout', '{"max_per_order": 1, "allow_stacking": false}'),
('reviews', 'Product Reviews', 'Allow customers to leave product reviews', TRUE, 'catalog', '{"require_approval": true, "require_purchase": true, "allow_images": true}'),
('wishlist', 'Wishlist', 'Enable product wishlist for customers', TRUE, 'catalog', '{}'),
('cod', 'Cash on Delivery', 'Allow Cash on Delivery payment method', TRUE, 'checkout', '{"extra_fee": 0}'),
('stripe', 'Stripe Payments', 'Enable Stripe card payment processing', TRUE, 'checkout', '{}'),
('shipping_calculation', 'Shipping Calculation', 'Enable shipping zone-based rate calculation', TRUE, 'checkout', '{"free_shipping_threshold": 50}'),
('newsletter', 'Newsletter Signup', 'Show newsletter signup forms', TRUE, 'catalog', '{}'),
('barcode_scanner', 'Barcode Scanner', 'Enable barcode scanning in POS and mobile', TRUE, 'pos', '{}'),
('pos_offline', 'POS Offline Mode', 'Enable offline sales capability in POS', TRUE, 'pos', '{"max_offline_hours": 24}'),
('push_notifications', 'Push Notifications', 'Enable FCM push notifications', TRUE, 'general', '{}'),
('multi_language', 'Multi-Language', 'Enable AR/EN localization', TRUE, 'general', '{"default_locale": "en", "available_locales": ["en", "ar"]}'),
('google_maps', 'Google Maps', 'Use Google Maps instead of OpenStreetMap', FALSE, 'general', '{"api_key": ""}'),
('product_comparison', 'Product Comparison', 'Allow customers to compare products side by side', FALSE, 'catalog', '{"max_items": 4}'),
('live_chat', 'Live Chat', 'Enable customer live chat support', FALSE, 'general', '{"provider": ""}');

-- Default App Metadata
INSERT INTO app_metadata (app_id, app_name, app_short_name, description, theme_color) VALUES
('web', 'Call Me', 'CallMe', 'Your one-stop shop for phones and tech', '#3B82F6'),
('mobile', 'Call Me', 'CallMe', 'Your one-stop shop for phones and tech', '#3B82F6'),
('dashboard', 'Call Me Dashboard', 'Dashboard', 'Call Me Admin Dashboard', '#1F2937'),
('pos', 'Call Me POS', 'POS', 'Call Me Point of Sale', '#059669');

-- Default Currencies
INSERT INTO currencies (code, name, name_ar, symbol, symbol_native, decimal_digits, is_base, position, space_between, sort_order) VALUES
('USD', 'US Dollar', 'دولار أمريكي', '$', '$', 2, TRUE, 'before', FALSE, 1),
('SYR', 'Syrian Pound', 'ليرة سورية', 'S£', 'ل.س', 0, FALSE, 'after', TRUE, 2),
('EUR', 'Euro', 'يورو', '€', '€', 2, FALSE, 'before', FALSE, 3),
('SAR', 'Saudi Riyal', 'ريال سعودي', 'SR', 'ر.س', 2, FALSE, 'after', TRUE, 4),
('AED', 'UAE Dirham', 'درهم إماراتي', 'AED', 'د.إ', 2, FALSE, 'after', TRUE, 5),
('TRY', 'Turkish Lira', 'ليرة تركية', '₺', '₺', 2, FALSE, 'before', FALSE, 6);

-- Default Exchange Rates (sample — must be updated regularly)
INSERT INTO exchange_rates (base_currency_id, target_currency_id, rate, buy_rate, sell_rate, source, source_name)
SELECT
    (SELECT id FROM currencies WHERE code = 'USD'),
    (SELECT id FROM currencies WHERE code = 'SYR'),
    14500.00000000,
    14400.00000000,
    14600.00000000,
    'manual',
    'Open Market Rate';

INSERT INTO exchange_rates (base_currency_id, target_currency_id, rate, source, source_name)
SELECT
    (SELECT id FROM currencies WHERE code = 'USD'),
    (SELECT id FROM currencies WHERE code = 'SYR'),
    13000.00000000,
    'central_bank',
    'Central Bank of Syria';

INSERT INTO exchange_rates (base_currency_id, target_currency_id, rate, source)
SELECT
    (SELECT id FROM currencies WHERE code = 'USD'),
    (SELECT id FROM currencies WHERE code = 'EUR'),
    0.92000000,
    'api';

INSERT INTO exchange_rates (base_currency_id, target_currency_id, rate, source)
SELECT
    (SELECT id FROM currencies WHERE code = 'USD'),
    (SELECT id FROM currencies WHERE code = 'SAR'),
    3.75000000,
    'api';

INSERT INTO exchange_rates (base_currency_id, target_currency_id, rate, source)
SELECT
    (SELECT id FROM currencies WHERE code = 'USD'),
    (SELECT id FROM currencies WHERE code = 'AED'),
    3.67250000,
    'api';

INSERT INTO exchange_rates (base_currency_id, target_currency_id, rate, source)
SELECT
    (SELECT id FROM currencies WHERE code = 'USD'),
    (SELECT id FROM currencies WHERE code = 'TRY'),
    38.50000000,
    'api';

-- Default Theme Configs
INSERT INTO theme_configs (app_id, config) VALUES
('web', '{
    "primary_color": "#3B82F6",
    "secondary_color": "#10B981",
    "accent_color": "#F59E0B",
    "background_color": "#FFFFFF",
    "surface_color": "#F9FAFB",
    "text_color": "#1F2937",
    "text_secondary_color": "#6B7280",
    "border_color": "#E5E7EB",
    "error_color": "#EF4444",
    "success_color": "#10B981",
    "warning_color": "#F59E0B",
    "info_color": "#3B82F6",
    "font_family": "Inter",
    "heading_font": "Inter",
    "border_radius": "8px",
    "button_radius": "8px"
}'),
('mobile', '{
    "primary_color": "#3B82F6",
    "secondary_color": "#10B981",
    "accent_color": "#F59E0B",
    "background_color": "#FFFFFF",
    "surface_color": "#F9FAFB",
    "text_color": "#1F2937",
    "font_family": "Inter"
}');
```
