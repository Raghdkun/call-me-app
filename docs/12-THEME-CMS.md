# Call Me — Theme System & CMS

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Theme Architecture](#theme-architecture)
3. [Theme Configuration Schema](#theme-configuration-schema)
4. [Theme API](#theme-api)
5. [Theme Propagation Flow](#theme-propagation-flow)
6. [Web Theme Implementation](#web-theme-implementation)
7. [Mobile Theme Implementation](#mobile-theme-implementation)
8. [CMS Content System](#cms-content-system)
9. [App Metadata System](#app-metadata-system)
10. [Landing Page System](#landing-page-system)
11. [Implementation Tasks](#implementation-tasks)

---

## Overview

The Call Me platform features a **centralized dynamic theming and CMS system** controlled entirely from the dashboard. Theme changes and CMS content updates propagate to all apps (web store, POS, mobile) automatically through the API and real-time events.

**Key Principles:**
- Single source of truth: Dashboard controls all visual and content customization
- Per-app configuration: Each app can have unique theme overrides
- Real-time propagation: Changes reflect immediately via WebSocket events
- Offline resilience: Mobile and POS cache theme/content for offline use
- No code deploys needed: All visual changes are runtime-configurable

---

## Theme Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    DASHBOARD                                 │
│                                                              │
│  ┌──────────────────┐  ┌──────────────────┐                 │
│  │  Theme Editor     │  │  Metadata Editor  │                │
│  │  - Colors         │  │  - App names      │                │
│  │  - Fonts          │  │  - Icons          │                │
│  │  - Border radius  │  │  - SEO            │                │
│  │  - Logo           │  │  - Analytics      │                │
│  │  - Per-app config │  │  - Contact info   │                │
│  └────────┬─────────┘  └────────┬──────────┘                │
│           │                      │                            │
│           └──────────┬───────────┘                            │
│                      ▼                                        │
│              POST /api/theme                                  │
│              POST /api/metadata                               │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
              ┌─────────────────┐
              │  Laravel API     │
              │                  │
              │  theme_configs   │──── DB (PostgreSQL)
              │  app_metadata    │
              │  settings        │
              │                  │
              │  → Reverb Event  │─── theme.updated
              │  → Redis cache   │─── invalidate
              │  → NATS publish  │─── cache.invalidate.theme
              └─────────────────┘
                       │
           ┌───────────┼───────────┐
           ▼           ▼           ▼
     ┌──────────┐ ┌──────────┐ ┌──────────┐
     │ Web Store│ │   POS    │ │ Mobile   │
     │          │ │          │ │          │
     │ CSS vars │ │ CSS vars │ │ ThemeData│
     │ fetch    │ │ fetch    │ │ fetch    │
     │ on load  │ │ on load  │ │ on start │
     │ + WS     │ │ + WS     │ │ + cache  │
     └──────────┘ └──────────┘ └──────────┘
```

---

## Theme Configuration Schema

### Database Table: `theme_configs`

```sql
CREATE TABLE theme_configs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app VARCHAR(20) NOT NULL UNIQUE, -- 'web', 'mobile', 'pos', 'dashboard'
    config JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### Config JSONB Structure

```json
{
  "colors": {
    "primary": "#2563EB",
    "primary_foreground": "#FFFFFF",
    "secondary": "#7C3AED",
    "secondary_foreground": "#FFFFFF",
    "accent": "#F59E0B",
    "accent_foreground": "#000000",
    "background": "#FFFFFF",
    "foreground": "#0F172A",
    "card": "#FFFFFF",
    "card_foreground": "#0F172A",
    "muted": "#F1F5F9",
    "muted_foreground": "#64748B",
    "border": "#E2E8F0",
    "input": "#E2E8F0",
    "ring": "#2563EB",
    "destructive": "#EF4444",
    "destructive_foreground": "#FFFFFF",
    "success": "#22C55E",
    "success_foreground": "#FFFFFF",
    "warning": "#F59E0B",
    "warning_foreground": "#000000",
    "info": "#3B82F6",
    "info_foreground": "#FFFFFF"
  },
  "dark_colors": {
    "primary": "#3B82F6",
    "primary_foreground": "#FFFFFF",
    "background": "#0F172A",
    "foreground": "#F8FAFC",
    "card": "#1E293B",
    "card_foreground": "#F8FAFC",
    "muted": "#1E293B",
    "muted_foreground": "#94A3B8",
    "border": "#334155",
    "input": "#334155",
    "ring": "#3B82F6"
  },
  "typography": {
    "font_family": "Inter",
    "heading_font_family": "Inter",
    "font_size_base": "16px",
    "line_height_base": "1.5"
  },
  "borders": {
    "radius_sm": "0.375rem",
    "radius_md": "0.5rem",
    "radius_lg": "0.75rem",
    "radius_full": "9999px"
  },
  "branding": {
    "logo_light": "/storage/branding/logo-light.svg",
    "logo_dark": "/storage/branding/logo-dark.svg",
    "logo_icon": "/storage/branding/logo-icon.svg",
    "favicon": "/storage/branding/favicon.ico"
  },
  "layout": {
    "header_style": "sticky",
    "footer_style": "full",
    "sidebar_style": "collapsible",
    "max_width": "1280px"
  }
}
```

---

## Theme API

### Endpoints

| Method | Endpoint | Auth | Description |
|--------|----------|:----:|-------------|
| `GET` | `/api/theme/:app` | No | Get theme config for app |
| `PUT` | `/api/theme/:app` | Admin | Update theme config |
| `GET` | `/api/theme` | No | Get all theme configs |
| `POST` | `/api/theme/reset/:app` | Admin | Reset app theme to defaults |
| `POST` | `/api/theme/preview` | Admin | Generate preview CSS |

### Response: `GET /api/theme/web`

```json
{
  "success": true,
  "data": {
    "app": "web",
    "config": {
      "colors": { ... },
      "dark_colors": { ... },
      "typography": { ... },
      "borders": { ... },
      "branding": { ... },
      "layout": { ... }
    },
    "css": ":root { --primary: 37 99 235; --primary-foreground: 255 255 255; ... }",
    "updated_at": "2026-03-03T12:00:00Z"
  }
}
```

### Backend Processing

```php
// app/Services/ThemeService.php
class ThemeService
{
    public function getThemeForApp(string $app): ThemeConfig
    {
        return Cache::remember(
            "theme:{$app}",
            now()->addHours(6),
            fn () => ThemeConfig::where('app', $app)->firstOrFail()
        );
    }

    public function updateTheme(string $app, array $config): ThemeConfig
    {
        $theme = ThemeConfig::updateOrCreate(
            ['app' => $app],
            ['config' => $config]
        );

        // Invalidate cache
        Cache::forget("theme:{$app}");

        // Broadcast to all connected clients
        broadcast(new ThemeUpdated($app, $config));

        // Notify other services
        Nats::publish('cache.invalidate.theme', [
            'app' => $app,
            'updated_at' => now()->toISOString(),
        ]);

        return $theme;
    }

    public function generateCSS(array $config): string
    {
        $css = ':root {';
        foreach ($config['colors'] as $key => $value) {
            $rgb = $this->hexToRGB($value);
            $cssKey = str_replace('_', '-', $key);
            $css .= " --{$cssKey}: {$rgb};";
        }
        if (isset($config['typography'])) {
            $css .= " --font-family: '{$config['typography']['font_family']}', sans-serif;";
        }
        if (isset($config['borders'])) {
            foreach ($config['borders'] as $key => $value) {
                $cssKey = str_replace('_', '-', $key);
                $css .= " --{$cssKey}: {$value};";
            }
        }
        $css .= ' }';

        // Dark mode
        if (isset($config['dark_colors'])) {
            $css .= ' .dark {';
            foreach ($config['dark_colors'] as $key => $value) {
                $rgb = $this->hexToRGB($value);
                $cssKey = str_replace('_', '-', $key);
                $css .= " --{$cssKey}: {$rgb};";
            }
            $css .= ' }';
        }

        return $css;
    }

    private function hexToRGB(string $hex): string
    {
        $hex = ltrim($hex, '#');
        return implode(' ', [
            hexdec(substr($hex, 0, 2)),
            hexdec(substr($hex, 2, 2)),
            hexdec(substr($hex, 4, 2)),
        ]);
    }
}
```

---

## Theme Propagation Flow

### Initial Load

```
App starts → GET /api/theme/{app}
  ↓
Receives { config, css, updated_at }
  ↓
Web/POS: Inject CSS variables into <style> tag
Mobile: Build ThemeData from config
  ↓
Cache locally (localStorage / Hive)
```

### Real-Time Update

```
Admin saves theme in Dashboard
  ↓
PUT /api/theme/{app}
  ↓
Laravel broadcasts ThemeUpdated event via Reverb
  ↓
Web/POS/Dashboard receive WebSocket event
  ↓
Re-fetch theme → Apply new CSS variables instantly
  ↓
Mobile: Next app start fetches new theme (background refresh)
```

### WebSocket Event

```typescript
// All web apps listen for theme changes
echo.private('app.theme')
  .listen('ThemeUpdated', (e: { app: string; config: ThemeConfig }) => {
    if (e.app === currentApp || e.app === 'all') {
      applyTheme(e.config);
      toast.info('Theme updated');
    }
  });
```

---

## Web Theme Implementation

### Tailwind CSS 4 Integration

```css
/* app/globals.css */
@import "tailwindcss";

@theme {
  /* These are the static defaults — overridden by dynamic CSS vars */
  --color-primary: oklch(0.55 0.2 260);
  --color-primary-foreground: oklch(1 0 0);
  --color-secondary: oklch(0.5 0.15 300);
  --color-secondary-foreground: oklch(1 0 0);
  --color-accent: oklch(0.75 0.15 85);
  --color-accent-foreground: oklch(0 0 0);
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.15 0.02 260);
  --color-card: oklch(1 0 0);
  --color-card-foreground: oklch(0.15 0.02 260);
  --color-muted: oklch(0.96 0.005 260);
  --color-muted-foreground: oklch(0.5 0.02 260);
  --color-border: oklch(0.92 0.005 260);
  --color-destructive: oklch(0.55 0.2 25);
  --color-success: oklch(0.6 0.2 145);
  --color-warning: oklch(0.75 0.15 85);
  
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
  
  --font-sans: 'Inter', sans-serif;
}
```

### Dynamic Theme Provider

```typescript
// providers/ThemeProvider.tsx
'use client';

import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';

export function DynamicThemeProvider({ children }: { children: React.ReactNode }) {
  const { data: theme } = useQuery({
    queryKey: ['theme'],
    queryFn: () => api.theme.getTheme('web'),
    staleTime: 1000 * 60 * 60, // 1 hour
    gcTime: 1000 * 60 * 60 * 24, // 24 hours
  });

  useEffect(() => {
    if (theme?.css) {
      // Inject CSS custom properties
      let styleEl = document.getElementById('dynamic-theme');
      if (!styleEl) {
        styleEl = document.createElement('style');
        styleEl.id = 'dynamic-theme';
        document.head.appendChild(styleEl);
      }
      styleEl.textContent = theme.css;
    }
  }, [theme]);

  // Listen for real-time theme updates
  useEffect(() => {
    const channel = echo.private('app.theme');
    channel.listen('ThemeUpdated', (e: any) => {
      if (e.app === 'web' || e.app === 'all') {
        queryClient.invalidateQueries({ queryKey: ['theme'] });
      }
    });
    return () => channel.stopListening('ThemeUpdated');
  }, []);

  return <>{children}</>;
}
```

### Logo Component (Dynamic)

```typescript
// components/common/Logo.tsx
'use client';

import { useTheme } from 'next-themes';
import { useQuery } from '@tanstack/react-query';

export function Logo({ className }: { className?: string }) {
  const { resolvedTheme } = useTheme();
  const { data: theme } = useQuery({ queryKey: ['theme'] });
  
  const logoSrc = resolvedTheme === 'dark'
    ? theme?.config.branding.logo_dark
    : theme?.config.branding.logo_light;
  
  const fallback = resolvedTheme === 'dark'
    ? '/images/logo-dark.svg'
    : '/images/logo-light.svg';
  
  return (
    <img
      src={logoSrc || fallback}
      alt={theme?.config.branding?.name || 'Call Me'}
      className={className}
    />
  );
}
```

---

## Mobile Theme Implementation

### Flutter ThemeData Builder

```dart
// lib/core/theme/dynamic_theme.dart

class DynamicThemeBuilder {
  static ThemeData buildLight(ThemeConfig config) {
    final primary = _parseColor(config.colors.primary);
    final secondary = _parseColor(config.colors.secondary);
    
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.light,
      colorScheme: ColorScheme.light(
        primary: primary,
        onPrimary: _parseColor(config.colors.primaryForeground),
        secondary: secondary,
        onSecondary: _parseColor(config.colors.secondaryForeground),
        surface: _parseColor(config.colors.card),
        onSurface: _parseColor(config.colors.cardForeground),
        error: _parseColor(config.colors.destructive),
        onError: _parseColor(config.colors.destructiveForeground),
      ),
      scaffoldBackgroundColor: _parseColor(config.colors.background),
      fontFamily: config.typography.fontFamily,
      cardTheme: CardTheme(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(
            _parseRadius(config.borders.radiusLg),
          ),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          backgroundColor: primary,
          foregroundColor: _parseColor(config.colors.primaryForeground),
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(
              _parseRadius(config.borders.radiusMd),
            ),
          ),
        ),
      ),
      inputDecorationTheme: InputDecorationTheme(
        border: OutlineInputBorder(
          borderRadius: BorderRadius.circular(
            _parseRadius(config.borders.radiusMd),
          ),
        ),
        enabledBorder: OutlineInputBorder(
          borderRadius: BorderRadius.circular(
            _parseRadius(config.borders.radiusMd),
          ),
          borderSide: BorderSide(color: _parseColor(config.colors.border)),
        ),
      ),
      appBarTheme: AppBarTheme(
        backgroundColor: _parseColor(config.colors.background),
        foregroundColor: _parseColor(config.colors.foreground),
        elevation: 0,
      ),
      dividerColor: _parseColor(config.colors.border),
    );
  }

  static ThemeData buildDark(ThemeConfig config) {
    final darkColors = config.darkColors;
    final primary = _parseColor(darkColors.primary);
    
    return ThemeData(
      useMaterial3: true,
      brightness: Brightness.dark,
      colorScheme: ColorScheme.dark(
        primary: primary,
        onPrimary: _parseColor(darkColors.primaryForeground),
        surface: _parseColor(darkColors.card),
        onSurface: _parseColor(darkColors.cardForeground),
      ),
      scaffoldBackgroundColor: _parseColor(darkColors.background),
      fontFamily: config.typography.fontFamily,
      // ... same structure as light with dark colors
    );
  }

  static Color _parseColor(String hex) {
    return Color(int.parse(hex.replaceFirst('#', '0xFF')));
  }
  
  static double _parseRadius(String radius) {
    return double.tryParse(radius.replaceAll('rem', '')) ?? 0.5 * 16;
  }
}
```

### Theme BLoC

```dart
// lib/features/theme/presentation/bloc/theme_bloc.dart

class ThemeBloc extends Bloc<ThemeEvent, ThemeState> {
  final ThemeRepository _repo;
  
  ThemeBloc(this._repo) : super(ThemeInitial()) {
    on<LoadTheme>(_onLoad);
    on<ThemeChangedRemotely>(_onRemoteChange);
  }
  
  Future<void> _onLoad(LoadTheme event, Emitter<ThemeState> emit) async {
    // Try cache first
    final cached = await _repo.getCachedTheme();
    if (cached != null) {
      emit(ThemeLoaded(
        light: DynamicThemeBuilder.buildLight(cached),
        dark: DynamicThemeBuilder.buildDark(cached),
        config: cached,
      ));
    }
    
    // Fetch fresh
    final result = await _repo.fetchTheme('mobile');
    result.fold(
      (failure) {
        if (cached == null) emit(ThemeError(failure.message));
      },
      (config) {
        _repo.cacheTheme(config);
        emit(ThemeLoaded(
          light: DynamicThemeBuilder.buildLight(config),
          dark: DynamicThemeBuilder.buildDark(config),
          config: config,
        ));
      },
    );
  }
}
```

### MaterialApp Integration

```dart
// lib/app.dart
class CallMeApp extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return BlocBuilder<ThemeBloc, ThemeState>(
      builder: (context, themeState) {
        final lightTheme = themeState is ThemeLoaded
            ? themeState.light
            : DynamicThemeBuilder.buildLight(ThemeConfig.defaults());
        final darkTheme = themeState is ThemeLoaded
            ? themeState.dark
            : DynamicThemeBuilder.buildDark(ThemeConfig.defaults());
        
        return MaterialApp.router(
          title: 'Call Me',
          theme: lightTheme,
          darkTheme: darkTheme,
          themeMode: ThemeMode.system,
          routerConfig: router,
        );
      },
    );
  }
}
```

---

## CMS Content System

### Content Types

| Type | Description | Target Apps | Managed In |
|------|-------------|:-----------:|:----------:|
| Banners | Promotional images with CTA | web, mobile | Dashboard |
| Sliders | Image/video carousels | web, mobile | Dashboard |
| Pages | Custom content pages | web | Dashboard |
| Landing Page | Home page sections | web | Dashboard |
| Announcements | Store-wide alerts | web, mobile, pos | Dashboard |

### Banner API

```
GET  /api/cms/banners?position=home_top&app=web
POST /api/cms/banners                           (admin)
PUT  /api/cms/banners/:id                       (admin)
DELETE /api/cms/banners/:id                     (admin)
```

### Banner Response

```json
{
  "data": [
    {
      "id": "uuid",
      "title": "Summer Sale",
      "subtitle": "Up to 50% off on all accessories",
      "image": "https://api.callme.com/storage/banners/summer-sale.jpg",
      "mobile_image": "https://api.callme.com/storage/banners/summer-sale-mobile.jpg",
      "link_url": "/collections/summer-sale",
      "link_text": "Shop Now",
      "position": "home_top",
      "target_apps": ["web", "mobile"],
      "starts_at": "2026-06-01T00:00:00Z",
      "ends_at": "2026-06-30T23:59:59Z",
      "is_active": true,
      "sort_order": 1
    }
  ]
}
```

### Slider API

```
GET  /api/cms/sliders?position=home_hero&app=web
GET  /api/cms/sliders/:id                       (with items)
POST /api/cms/sliders                           (admin)
PUT  /api/cms/sliders/:id                       (admin)
DELETE /api/cms/sliders/:id                     (admin)

POST /api/cms/sliders/:id/items                 (admin)
PUT  /api/cms/sliders/:id/items/:itemId         (admin)
PUT  /api/cms/sliders/:id/items/reorder         (admin)
DELETE /api/cms/sliders/:id/items/:itemId       (admin)
```

### Page Builder API

```
GET  /api/cms/pages
GET  /api/cms/pages/:slug
POST /api/cms/pages                             (admin)
PUT  /api/cms/pages/:id                         (admin)
DELETE /api/cms/pages/:id                       (admin)

POST /api/cms/pages/:id/blocks                  (admin)
PUT  /api/cms/pages/:id/blocks/:blockId         (admin)
PUT  /api/cms/pages/:id/blocks/reorder          (admin)
DELETE /api/cms/pages/:id/blocks/:blockId       (admin)
```

### Page Block Types

```typescript
type PageBlock = {
  id: string;
  type: BlockType;
  content: Record<string, any>;
  settings: Record<string, any>;
  sort_order: number;
};

type BlockType =
  | 'hero'           // { heading, subheading, bg_image, bg_video, cta_text, cta_link }
  | 'text'           // { html_content }
  | 'image'          // { src, alt, caption, link }
  | 'video'          // { provider: 'youtube'|'vimeo'|'upload', url, title }
  | 'product_grid'   // { product_ids?: string[], source?: 'bestsellers'|'new'|'featured', limit }
  | 'cta'            // { heading, text, button_text, button_link, bg_color }
  | 'newsletter'     // { heading, text, placeholder }
  | 'testimonials'   // { items: { name, avatar, text, rating }[] }
  | 'features'       // { items: { icon, title, description }[] }
  | 'custom_html';   // { html }
```

### Landing Page Builder

The landing page is a special CMS page (slug: `landing`) with real-time preview:

```typescript
// Dashboard: CMS → Landing Page Editor

interface LandingPageEditorProps {
  blocks: PageBlock[];
  onSave: (blocks: PageBlock[]) => void;
}

// Features:
// - Drag & drop block reordering (@dnd-kit)
// - Block type sidebar (click to add)
// - Per-block edit panel
// - Live preview (iframe with current theme)
// - Mobile/Desktop preview toggle
// - Save as draft / Publish
// - Version history
```

### CMS Real-Time Events

```typescript
// When CMS content is updated in dashboard:
broadcast(new ContentUpdated('banner', $bannerId));
broadcast(new ContentUpdated('slider', $sliderId));
broadcast(new ContentUpdated('page', $pageId));

// Web store listens:
echo.private('app.content')
  .listen('ContentUpdated', (e) => {
    queryClient.invalidateQueries({ queryKey: ['cms', e.type] });
  });
```

---

## App Metadata System

### Database Table: `app_metadata`

```sql
CREATE TABLE app_metadata (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app VARCHAR(20) NOT NULL UNIQUE,
    metadata JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT NOW(),
    updated_at TIMESTAMP DEFAULT NOW()
);
```

### Metadata JSONB Structure

```json
{
  "identity": {
    "name": "Call Me",
    "short_name": "CallMe",
    "description": "Your one-stop shop for phones and accessories",
    "tagline": "Tech at your fingertips"
  },
  "icons": {
    "favicon": "/storage/metadata/favicon.ico",
    "icon_16": "/storage/metadata/icon-16.png",
    "icon_32": "/storage/metadata/icon-32.png",
    "icon_192": "/storage/metadata/icon-192.png",
    "icon_512": "/storage/metadata/icon-512.png",
    "apple_touch_icon": "/storage/metadata/apple-touch-icon.png",
    "splash_screen": "/storage/metadata/splash.png",
    "og_image": "/storage/metadata/og-image.jpg"
  },
  "pwa": {
    "theme_color": "#2563EB",
    "background_color": "#FFFFFF",
    "display": "standalone",
    "orientation": "any",
    "start_url": "/",
    "scope": "/"
  },
  "seo": {
    "title_template": "%s | Call Me",
    "default_title": "Call Me — Phones & Accessories",
    "description": "Shop the latest phones, cases, chargers and accessories at Call Me.",
    "keywords": ["phones", "accessories", "tech", "electronics"],
    "robots": "index, follow"
  },
  "analytics": {
    "google_analytics_id": "",
    "google_tag_manager_id": "",
    "facebook_pixel_id": "",
    "hotjar_id": ""
  },
  "social": {
    "facebook": "https://facebook.com/callme",
    "instagram": "https://instagram.com/callme",
    "twitter": "https://twitter.com/callme",
    "tiktok": "https://tiktok.com/@callme",
    "youtube": ""
  },
  "contact": {
    "email": "info@callme.com",
    "phone": "+1 (555) 123-4567",
    "whatsapp": "+15551234567",
    "address": "123 Main Street, City, State 12345",
    "working_hours": "Mon-Sat: 10 AM - 9 PM"
  },
  "scripts": {
    "head": "",
    "body_start": "",
    "body_end": ""
  }
}
```

### Metadata API

```
GET  /api/metadata/:app          (public - used by apps on load)
PUT  /api/metadata/:app          (admin - dashboard editor)
POST /api/metadata/:app/icon     (admin - icon upload)
```

### Web Store Metadata Integration

```typescript
// app/layout.tsx
import { Metadata } from 'next';

export async function generateMetadata(): Promise<Metadata> {
  const meta = await api.metadata.get('web');
  
  return {
    title: {
      template: meta.seo.title_template,
      default: meta.seo.default_title,
    },
    description: meta.seo.description,
    keywords: meta.seo.keywords,
    robots: meta.seo.robots,
    icons: {
      icon: [
        { url: meta.icons.icon_16, sizes: '16x16' },
        { url: meta.icons.icon_32, sizes: '32x32' },
      ],
      apple: meta.icons.apple_touch_icon,
    },
    openGraph: {
      title: meta.seo.default_title,
      description: meta.seo.description,
      images: [meta.icons.og_image],
      siteName: meta.identity.name,
    },
    manifest: '/manifest.json',
    themeColor: meta.pwa.theme_color,
  };
}

// app/manifest.ts (dynamic PWA manifest)
export default async function manifest() {
  const meta = await api.metadata.get('web');
  
  return {
    name: meta.identity.name,
    short_name: meta.identity.short_name,
    description: meta.identity.description,
    start_url: meta.pwa.start_url,
    scope: meta.pwa.scope,
    display: meta.pwa.display,
    orientation: meta.pwa.orientation,
    theme_color: meta.pwa.theme_color,
    background_color: meta.pwa.background_color,
    icons: [
      { src: meta.icons.icon_192, sizes: '192x192', type: 'image/png' },
      { src: meta.icons.icon_512, sizes: '512x512', type: 'image/png' },
    ],
  };
}
```

### Mobile Metadata Integration

```dart
// Used for splash screen, app bar title, about page
class AppMetadata {
  final String name;
  final String shortName;
  final String description;
  final String tagline;
  final ContactInfo contact;
  final SocialLinks social;
  
  // Fetched on app start, cached in Hive
  static Future<AppMetadata> fetch() async {
    final cached = Hive.box('metadata').get('mobile');
    if (cached != null) return AppMetadata.fromJson(cached);
    
    final response = await dio.get('/api/metadata/mobile');
    final metadata = AppMetadata.fromJson(response.data['data']['metadata']);
    await Hive.box('metadata').put('mobile', response.data['data']['metadata']);
    return metadata;
  }
}
```

---

## Landing Page System

### How the Landing Page Works

```
Dashboard Editor                     Web Store
┌─────────────────┐                 ┌─────────────────┐
│                  │   PUT /api/    │                  │
│  Block Editor    │ ──────────►   │  / (Home)        │
│                  │  cms/pages/   │                  │
│  [Hero Block   ] │  landing      │  ┌─────────────┐ │
│  [Products     ] │               │  │ Hero        │ │
│  [Brands       ] │  Reverb ──►   │  │ Products    │ │
│  [CTA          ] │               │  │ Brands      │ │
│  [Testimonials ] │               │  │ CTA         │ │
│  [Newsletter   ] │               │  │ Testimonials│ │
│                  │               │  │ Newsletter  │ │
└─────────────────┘                └──┴─────────────┴─┘
```

### Landing Page Renderer (Web Store)

```typescript
// components/cms/BlockRenderer.tsx
export function BlockRenderer({ block }: { block: PageBlock }) {
  switch (block.type) {
    case 'hero':
      return <HeroBlock content={block.content} settings={block.settings} />;
    case 'text':
      return <TextBlock content={block.content} />;
    case 'image':
      return <ImageBlock content={block.content} />;
    case 'video':
      return <VideoBlock content={block.content} />;
    case 'product_grid':
      return <ProductGridBlock content={block.content} />;
    case 'cta':
      return <CTABlock content={block.content} settings={block.settings} />;
    case 'newsletter':
      return <NewsletterBlock content={block.content} />;
    case 'testimonials':
      return <TestimonialsBlock content={block.content} />;
    case 'features':
      return <FeaturesBlock content={block.content} />;
    case 'custom_html':
      return <CustomHTMLBlock content={block.content} />;
    default:
      return null;
  }
}

// app/page.tsx (Home Page)
export default async function HomePage() {
  const [landingPage, sliders, banners] = await Promise.all([
    api.cms.getPage('landing'),
    api.cms.getSliders({ position: 'home_hero', app: 'web' }),
    api.cms.getBanners({ position: 'home_top', app: 'web' }),
  ]);

  return (
    <main>
      {/* Main slider */}
      {sliders.length > 0 && <HeroSlider slides={sliders[0].items} />}
      
      {/* Promotional banners */}
      {banners.length > 0 && <BannerRow banners={banners} />}
      
      {/* Dynamic landing page blocks */}
      {landingPage?.blocks
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((block) => (
          <BlockRenderer key={block.id} block={block} />
        ))}
    </main>
  );
}
```

### Mobile Landing Page

```dart
// The mobile home screen also renders CMS blocks
class HomeScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return BlocBuilder<HomeBloc, HomeState>(
      builder: (context, state) {
        if (state is HomeLoaded) {
          return RefreshIndicator(
            onRefresh: () async {
              context.read<HomeBloc>().add(RefreshHome());
            },
            child: CustomScrollView(
              slivers: [
                // Slider
                SliverToBoxAdapter(
                  child: SliderWidget(items: state.sliders),
                ),
                // Banners
                SliverToBoxAdapter(
                  child: BannerRow(banners: state.banners),
                ),
                // CMS Blocks (mapped to Flutter widgets)
                ...state.landingBlocks.map((block) => SliverToBoxAdapter(
                  child: MobileBlockRenderer(block: block),
                )),
              ],
            ),
          );
        }
        return const ShimmerHomeLoading();
      },
    );
  }
}
```

---

## Implementation Tasks

### Phase 1: Theme Backend

- [ ] ThemeConfig model + migration
- [ ] ThemeService (get, update, generate CSS)
- [ ] Theme API endpoints
- [ ] Theme cache with Redis
- [ ] ThemeUpdated Reverb event
- [ ] NATS cache invalidation on theme change
- [ ] Default theme seed data (all 4 apps)
- [ ] Tests

### Phase 2: Theme Frontend (Web)

- [ ] DynamicThemeProvider component
- [ ] CSS variable injection
- [ ] WebSocket listener for ThemeUpdated
- [ ] Logo component (dynamic light/dark)
- [ ] Tailwind CSS 4 @theme base config
- [ ] LocalStorage caching
- [ ] Tests

### Phase 3: Theme Dashboard Editor

- [ ] ThemeEditor page
- [ ] Color picker for all colors (light + dark)
- [ ] Font family selector
- [ ] Border radius slider
- [ ] Logo uploader (light + dark)
- [ ] Per-app tab selector
- [ ] Live preview panel
- [ ] Reset to defaults button
- [ ] Tests

### Phase 4: Theme Mobile

- [ ] ThemeConfig model (freezed)
- [ ] ThemeRepository (fetch + cache)
- [ ] ThemeBloc
- [ ] DynamicThemeBuilder (light + dark)
- [ ] Hive caching
- [ ] Background refresh
- [ ] Tests

### Phase 5: Metadata System

- [ ] AppMetadata model + migration
- [ ] Metadata API endpoints
- [ ] Metadata seed data (all 4 apps)
- [ ] Dashboard metadata editor page
- [ ] Icon upload handler
- [ ] Web store generateMetadata integration
- [ ] Web store dynamic manifest.ts
- [ ] Mobile metadata fetch + cache
- [ ] POS metadata integration
- [ ] Tests

### Phase 6: CMS Backend

- [ ] Banner CRUD service + endpoints
- [ ] Slider CRUD service + endpoints
- [ ] Slider item management
- [ ] CMS page CRUD service + endpoints
- [ ] Page block management (CRUD + reorder)
- [ ] Media library service
- [ ] File upload handler (images, videos)
- [ ] Content filtering (by app, position, date)
- [ ] ContentUpdated Reverb events
- [ ] Tests

### Phase 7: CMS Dashboard

- [ ] Banner manager (list, create, edit, delete)
- [ ] Banner form (title, image upload, scheduling, target apps)
- [ ] Slider manager
- [ ] Slider item manager (drag to reorder)
- [ ] CMS page list
- [ ] Page builder (drag & drop blocks)
- [ ] All block type editors (hero, text, image, video, product grid, CTA, newsletter, testimonials, features, custom HTML)
- [ ] Landing page editor (special instance)
- [ ] Preview mode (iframe)
- [ ] Mobile/Desktop preview toggle
- [ ] Media library UI (browse, upload, delete)
- [ ] Rich text editor for text blocks
- [ ] Tests

### Phase 8: CMS Frontend (Web)

- [ ] BlockRenderer component
- [ ] HeroBlock component
- [ ] TextBlock component
- [ ] ImageBlock component
- [ ] VideoBlock component
- [ ] ProductGridBlock component
- [ ] CTABlock component
- [ ] NewsletterBlock component
- [ ] TestimonialsBlock component
- [ ] FeaturesBlock component
- [ ] CustomHTMLBlock component
- [ ] Home page with dynamic blocks
- [ ] Banner display component
- [ ] Slider display component
- [ ] WebSocket content update listener
- [ ] Tests

### Phase 9: CMS Mobile

- [ ] MobileBlockRenderer
- [ ] Mobile block widgets (hero, products, CTA, etc.)
- [ ] SliderWidget
- [ ] BannerWidget
- [ ] Home screen with CMS blocks
- [ ] CMS content caching (Hive)
- [ ] Tests
