# Call Me — Admin Dashboard (callme-dashboard)

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Project Structure](#project-structure)
4. [Pages & Routes](#pages--routes)
5. [shadcn/ui Components](#shadcnui-components)
6. [Real-Time Features](#real-time-features)
7. [Roles & Permissions UI](#roles--permissions-ui)
8. [Theme & Metadata Manager](#theme--metadata-manager)
9. [Feature Toggle Manager](#feature-toggle-manager)
10. [Localization (AR/EN)](#localization-aren)
11. [Currency Manager](#currency-manager)
12. [CMS Manager](#cms-manager)
13. [Implementation Tasks](#implementation-tasks)

---

## Overview

The **callme-dashboard** is the admin management panel for the Call Me platform. It provides a comprehensive interface for managing products, orders, customers, inventory, CMS content, settings, and application theming. Built with Next.js 16 and shadcn/ui for a professional, accessible admin experience.

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Next.js | 16 | React framework (App Router) |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4 | Styling |
| shadcn/ui | Latest | UI component library |
| Radix UI | Latest | Headless primitives (via shadcn) |
| TanStack Query | v5 | Server state |
| TanStack Table | v8 | Data tables |
| React Hook Form | Latest | Forms |
| Zod | Latest | Validation |
| Recharts | Latest | Charts & analytics |
| Laravel Echo | Latest | WebSocket (Reverb) |
| Zustand | Latest | Client state |
| next-themes | Latest | Dark mode |
| date-fns | Latest | Date formatting |
| @dnd-kit | Latest | Drag and drop (CMS blocks, image ordering) |
| next-intl | Latest | Internationalization (AR/EN) |

---

## Project Structure

```
callme-dashboard/
├── app/
│   ├── (auth)/
│   │   ├── login/
│   │   │   └── page.tsx
│   │   └── layout.tsx
│   ├── (dashboard)/
│   │   ├── page.tsx                           # Dashboard overview
│   │   ├── products/
│   │   │   ├── page.tsx                       # Product list (data table)
│   │   │   ├── new/
│   │   │   │   └── page.tsx                   # Create product
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx                   # Edit product
│   │   │   │   └── variants/
│   │   │   │       └── page.tsx               # Manage variants
│   │   │   └── import/
│   │   │       └── page.tsx                   # Bulk import
│   │   ├── categories/
│   │   │   └── page.tsx                       # Category tree manager
│   │   ├── brands/
│   │   │   └── page.tsx                       # Brand management
│   │   ├── collections/
│   │   │   ├── page.tsx                       # Collection list
│   │   │   └── [id]/
│   │   │       └── page.tsx                   # Edit collection
│   │   ├── orders/
│   │   │   ├── page.tsx                       # Order list (data table)
│   │   │   └── [id]/
│   │   │       └── page.tsx                   # Order detail
│   │   ├── customers/
│   │   │   ├── page.tsx                       # Customer list
│   │   │   └── [id]/
│   │   │       └── page.tsx                   # Customer detail
│   │   ├── inventory/
│   │   │   ├── page.tsx                       # Inventory overview
│   │   │   └── movements/
│   │   │       └── page.tsx                   # Stock movement history
│   │   ├── coupons/
│   │   │   ├── page.tsx                       # Coupon list
│   │   │   └── new/
│   │   │       └── page.tsx                   # Create coupon
│   │   ├── reviews/
│   │   │   └── page.tsx                       # Review moderation
│   │   ├── cms/
│   │   │   ├── banners/
│   │   │   │   └── page.tsx                   # Banner management
│   │   │   ├── sliders/
│   │   │   │   ├── page.tsx                   # Slider list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx               # Edit slider items
│   │   │   ├── pages/
│   │   │   │   ├── page.tsx                   # CMS page list
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx               # Page builder
│   │   │   ├── landing/
│   │   │   │   └── page.tsx                   # Landing page builder
│   │   │   └── media/
│   │   │       └── page.tsx                   # Media library
│   │   ├── users/
│   │   │   ├── page.tsx                       # User list
│   │   │   └── [id]/
│   │   │       └── page.tsx                   # User detail + role assignment
│   │   ├── roles/
│   │   │   ├── page.tsx                       # Role list
│   │   │   └── [id]/
│   │   │       └── page.tsx                   # Role permissions editor
│   │   ├── reports/
│   │   │   ├── page.tsx                       # Reports overview
│   │   │   ├── sales/
│   │   │   │   └── page.tsx                   # Sales report
│   │   │   ├── products/
│   │   │   │   └── page.tsx                   # Product performance
│   │   │   └── customers/
│   │   │       └── page.tsx                   # Customer analytics
│   │   ├── settings/
│   │   │   ├── page.tsx                       # General settings
│   │   │   ├── payment/
│   │   │   │   └── page.tsx                   # Payment config
│   │   │   ├── shipping/
│   │   │   │   └── page.tsx                   # Shipping zones + rates
│   │   │   ├── tax/
│   │   │   │   └── page.tsx                   # Tax rules
│   │   │   ├── features/
│   │   │   │   └── page.tsx                   # Feature toggles manager
│   │   │   ├── localization/
│   │   │   │   └── page.tsx                   # Translation manager
│   │   │   ├── currencies/
│   │   │   │   └── page.tsx                   # Currency & exchange rate manager
│   │   │   ├── notifications/
│   │   │   │   └── page.tsx                   # Notification settings
│   │   │   └── email/
│   │   │       └── page.tsx                   # Email templates
│   │   ├── theme/
│   │   │   ├── page.tsx                       # Theme editor
│   │   │   └── metadata/
│   │   │       └── page.tsx                   # App metadata manager
│   │   ├── notifications/
│   │   │   └── page.tsx                       # Admin notifications
│   │   └── layout.tsx                         # Dashboard layout (sidebar)
│   ├── globals.css
│   ├── layout.tsx
│   └── not-found.tsx
├── components/
│   ├── ui/                                    # shadcn/ui components
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── data-table.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── select.tsx
│   │   ├── sheet.tsx
│   │   ├── skeleton.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   ├── badge.tsx
│   │   ├── avatar.tsx
│   │   ├── alert.tsx
│   │   ├── command.tsx
│   │   ├── popover.tsx
│   │   ├── calendar.tsx
│   │   ├── checkbox.tsx
│   │   ├── radio-group.tsx
│   │   ├── switch.tsx
│   │   ├── textarea.tsx
│   │   ├── toast.tsx
│   │   ├── tooltip.tsx
│   │   ├── separator.tsx
│   │   ├── scroll-area.tsx
│   │   ├── progress.tsx
│   │   ├── slider.tsx
│   │   ├── sonner.tsx
│   │   └── chart.tsx
│   ├── layout/
│   │   ├── Sidebar.tsx
│   │   ├── SidebarNav.tsx
│   │   ├── TopBar.tsx
│   │   ├── UserNav.tsx
│   │   ├── NotificationBell.tsx
│   │   ├── Breadcrumbs.tsx
│   │   ├── ThemeToggle.tsx
│   │   └── MobileSidebar.tsx
│   ├── dashboard/
│   │   ├── StatsCards.tsx
│   │   ├── SalesChart.tsx
│   │   ├── RevenueChart.tsx
│   │   ├── RecentOrders.tsx
│   │   ├── TopProducts.tsx
│   │   ├── LowStockAlerts.tsx
│   │   └── LiveActivityFeed.tsx
│   ├── products/
│   │   ├── ProductForm.tsx
│   │   ├── ProductTable.tsx
│   │   ├── ProductTableColumns.tsx
│   │   ├── VariantManager.tsx
│   │   ├── ImageUploader.tsx
│   │   ├── SpecificationEditor.tsx
│   │   ├── CategorySelector.tsx
│   │   ├── BrandSelector.tsx
│   │   └── ProductImportWizard.tsx
│   ├── orders/
│   │   ├── OrderTable.tsx
│   │   ├── OrderTableColumns.tsx
│   │   ├── OrderDetail.tsx
│   │   ├── OrderTimeline.tsx
│   │   ├── OrderStatusBadge.tsx
│   │   ├── OrderStatusUpdater.tsx
│   │   └── RefundDialog.tsx
│   ├── cms/
│   │   ├── BannerForm.tsx
│   │   ├── SliderForm.tsx
│   │   ├── SliderItemForm.tsx
│   │   ├── PageBuilder.tsx
│   │   ├── PageBlockEditor.tsx
│   │   ├── MediaLibrary.tsx
│   │   ├── MediaUploader.tsx
│   │   ├── RichTextEditor.tsx
│   │   └── LandingPageEditor.tsx
│   ├── theme/
│   │   ├── ThemeEditor.tsx
│   │   ├── ColorPicker.tsx
│   │   ├── ThemePreview.tsx
│   │   ├── MetadataForm.tsx
│   │   ├── IconUploader.tsx
│   │   └── AppSelector.tsx
│   ├── users/
│   │   ├── UserTable.tsx
│   │   ├── RoleSelector.tsx
│   │   ├── PermissionMatrix.tsx
│   │   └── RoleForm.tsx
│   ├── settings/
│   │   ├── GeneralSettingsForm.tsx
│   │   ├── PaymentSettingsForm.tsx
│   │   ├── ShippingZoneForm.tsx
│   │   ├── ShippingRateForm.tsx
│   │   ├── TaxRuleForm.tsx
│   │   └── NotificationSettingsForm.tsx
│   ├── reports/
│   │   ├── SalesReportChart.tsx
│   │   ├── RevenueBreakdown.tsx
│   │   ├── ProductPerformanceTable.tsx
│   │   ├── CustomerInsights.tsx
│   │   └── DateRangePicker.tsx
│   └── common/
│       ├── DataTable.tsx
│       ├── DataTableToolbar.tsx
│       ├── DataTablePagination.tsx
│       ├── DataTableFacetedFilter.tsx
│       ├── ConfirmDialog.tsx
│       ├── StatusBadge.tsx
│       ├── FileUploader.tsx
│       ├── SearchInput.tsx
│       ├── DatePicker.tsx
│       ├── EmptyState.tsx
│       └── PermissionGate.tsx
├── hooks/
│   ├── useAuth.ts
│   ├── usePermission.ts
│   ├── useProducts.ts
│   ├── useOrders.ts
│   ├── useCustomers.ts
│   ├── useInventory.ts
│   ├── useReports.ts
│   ├── useWebSocket.ts
│   ├── useSettings.ts
│   └── useTheme.ts
├── lib/
│   ├── api/
│   │   ├── client.ts
│   │   ├── products.ts
│   │   ├── orders.ts
│   │   ├── customers.ts
│   │   ├── inventory.ts
│   │   ├── cms.ts
│   │   ├── users.ts
│   │   ├── roles.ts
│   │   ├── settings.ts
│   │   ├── theme.ts
│   │   ├── reports.ts
│   │   └── media.ts
│   ├── echo.ts
│   ├── utils.ts
│   └── validators.ts
├── providers/
│   ├── QueryProvider.tsx
│   ├── AuthProvider.tsx
│   ├── ThemeProvider.tsx
│   ├── PermissionProvider.tsx
│   └── WebSocketProvider.tsx
├── stores/
│   ├── authStore.ts
│   ├── sidebarStore.ts
│   └── notificationStore.ts
├── types/
│   └── ... (shared types)
├── middleware.ts
├── next.config.ts
├── components.json                            # shadcn/ui config
├── tailwind.config.ts
├── package.json
├── Dockerfile
└── .env.local.example
```

---

## Pages & Routes

### Dashboard Overview

| Route | Page | Permission | Description |
|-------|------|:----------:|-------------|
| `/` | Dashboard | `dashboard.view` | Stats, charts, recent activity |
| `/products` | Products | `products.list` | Product data table |
| `/products/new` | New Product | `products.create` | Product creation form |
| `/products/[id]` | Edit Product | `products.update` | Edit product details |
| `/products/import` | Import | `products.import` | Bulk CSV/JSON import |
| `/categories` | Categories | `products.list` | Category tree manager |
| `/brands` | Brands | `products.list` | Brand management |
| `/collections` | Collections | `products.list` | Collection management |
| `/orders` | Orders | `orders.list` | Order data table |
| `/orders/[id]` | Order Detail | `orders.view` | View & manage order |
| `/customers` | Customers | `users.list` | Customer list |
| `/customers/[id]` | Customer Detail | `users.view` | Customer profile + orders |
| `/inventory` | Inventory | `inventory.view` | Stock overview |
| `/inventory/movements` | Movements | `inventory.view` | Stock history |
| `/coupons` | Coupons | `products.list` | Coupon management |
| `/reviews` | Reviews | `products.list` | Review moderation |
| `/cms/banners` | Banners | `cms.banners` | Banner management |
| `/cms/sliders` | Sliders | `cms.banners` | Slider management |
| `/cms/pages` | Pages | `cms.pages` | CMS page management |
| `/cms/landing` | Landing Page | `cms.pages` | Landing page builder |
| `/cms/media` | Media | `cms.media` | Media library |
| `/users` | Users | `users.list` | User management |
| `/roles` | Roles | `roles.list` | Role management |
| `/roles/[id]` | Edit Role | `roles.update` | Permission assignment |
| `/reports` | Reports | `reports.sales` | Report overview |
| `/reports/sales` | Sales | `reports.sales` | Sales analytics |
| `/reports/products` | Products | `reports.products` | Product performance |
| `/reports/customers` | Customers | `reports.customers` | Customer insights |
| `/settings` | General | `settings.general` | Store settings |
| `/settings/payment` | Payment | `settings.payment` | Stripe, COD config |
| `/settings/shipping` | Shipping | `settings.shipping` | Zones & rates |
| `/settings/tax` | Tax | `settings.general` | Tax rules |
| `/settings/currencies` | Currencies | `settings.currencies` | Currency & exchange rates |
| `/settings/notifications` | Notifications | `settings.notifications` | Alert config |
| `/theme` | Theme Editor | `settings.theme` | Colors, fonts, branding |
| `/theme/metadata` | App Metadata | `settings.theme` | Icons, names, SEO |

---

## shadcn/ui Components

### Required Components List

Install all needed shadcn/ui components:

```bash
npx shadcn@latest init
npx shadcn@latest add button card input label select textarea checkbox radio-group switch form dialog sheet dropdown-menu command popover calendar table tabs badge avatar alert separator scroll-area progress slider tooltip sonner skeleton
```

### Key Composite Components

#### DataTable (TanStack Table + shadcn)

Full-featured data table with:
- Column sorting
- Column filtering (faceted)
- Row selection
- Pagination
- Search
- Column visibility toggle
- Bulk actions
- Export

#### PageBuilder (CMS)

Drag-and-drop page builder using @dnd-kit:
- Block types: Hero, Text, Image, Video, Product Grid, CTA, Newsletter, Testimonials
- Block settings panel
- Preview mode
- Mobile/desktop preview toggle

#### ThemeEditor

Visual theme editor:
- Color pickers for all theme colors
- Font family selector
- Border radius slider
- Live preview panel
- Per-app configuration
- Reset to defaults

---

## Real-Time Features

### Dashboard Live Feed

```typescript
// Real-time activity stream on dashboard
echo.private('dashboard.admin')
  .listen('OrderCreated', (e) => {
    addToFeed({ type: 'order', message: `New order #${e.order_number}`, amount: e.total });
    invalidate(['dashboard-stats']);
  })
  .listen('LowStockAlert', (e) => {
    addToFeed({ type: 'alert', message: `Low stock: ${e.product_name}` });
    toast.warning(`Low stock alert: ${e.product_name}`);
  })
  .listen('POSOrderCompleted', (e) => {
    addToFeed({ type: 'pos', message: `POS sale #${e.receipt_number}` });
  });
```

### Real-Time Notifications Bell

- Badge count for unread notifications
- Dropdown list with notification items
- Mark as read
- Click to navigate to relevant page

---

## Roles & Permissions UI

### Permission Gate Component

```typescript
// components/common/PermissionGate.tsx
export function PermissionGate({ 
  permission, 
  children, 
  fallback = null 
}: { 
  permission: string | string[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  const { hasPermission } = usePermission();
  
  const permissions = Array.isArray(permission) ? permission : [permission];
  const hasAccess = permissions.some(p => hasPermission(p));
  
  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

// Usage
<PermissionGate permission="products.create">
  <Button>Add Product</Button>
</PermissionGate>
```

### Permission Matrix Editor

Visual checkbox matrix for assigning permissions to roles:
- Rows: Permission groups (Products, Orders, Inventory, etc.)
- Columns: Actions (List, View, Create, Update, Delete)
- Select all per group / per action

---

## Theme & Metadata Manager

### Theme Editor Page

Controls that apply to ALL apps:

1. **Color Palette:** Primary, secondary, accent, background, surface, text, border, status colors
2. **Typography:** Font family, heading font
3. **Borders:** Border radius for buttons, cards, inputs
4. **Logo:** Upload light and dark logos
5. **Per-App Override:** Ability to set different values per app (web, mobile, POS, dashboard)

### App Metadata Manager

For each app (web, mobile, POS, dashboard):

1. **Identity:** App name, short name, description, tagline
2. **Icons:** Favicon, icon-192, icon-512, apple-touch-icon, splash screen
3. **SEO:** Meta title, description, keywords, OG image
4. **Colors:** Theme color, background color
5. **Tracking:** Google Analytics ID, Facebook Pixel ID
6. **Scripts:** Custom head/body scripts
7. **Social Links:** Facebook, Instagram, Twitter, TikTok
8. **Contact Info:** Email, phone, address, WhatsApp

---

## Feature Toggle Manager

### Feature Toggles Page (`/settings/features`)

Grouped toggle management interface:

```tsx
// components/features/FeatureToggleManager.tsx
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Switch } from '@/components/ui/switch';
import { api } from '@/lib/api';

interface FeatureToggle {
  id: number;
  key: string;
  name: string;
  description: string;
  is_enabled: boolean;
  group_name: string;
  target_apps: string[];
}

export function FeatureToggleManager() {
  const queryClient = useQueryClient();
  const { data: features } = useQuery({
    queryKey: ['features'],
    queryFn: () => api.get<FeatureToggle[]>('/admin/features'),
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) =>
      api.patch(`/admin/features/${id}`, { is_enabled: enabled }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['features'] }),
  });

  // Group by group_name
  const grouped = features?.data?.reduce((acc, f) => {
    (acc[f.group_name] ??= []).push(f);
    return acc;
  }, {} as Record<string, FeatureToggle[]>);

  return (
    <div className="space-y-8">
      {Object.entries(grouped ?? {}).map(([group, items]) => (
        <section key={group}>
          <h3 className="text-lg font-semibold capitalize mb-4">{group}</h3>
          <div className="space-y-3">
            {items.map((feature) => (
              <div key={feature.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">{feature.name}</p>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                  <div className="flex gap-1 mt-1">
                    {feature.target_apps.map((app) => (
                      <span key={app} className="text-xs bg-muted px-2 py-0.5 rounded">{app}</span>
                    ))}
                  </div>
                </div>
                <Switch
                  checked={feature.is_enabled}
                  onCheckedChange={(checked) =>
                    toggleMutation.mutate({ id: feature.id, enabled: checked })
                  }
                />
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
```

### Default Feature Groups

| Group | Features |
|-------|----------|
| **Commerce** | taxes, coupons, shipping_calculation |
| **Engagement** | reviews, wishlist, newsletter, live_chat, product_comparison |
| **Payment** | cod (Cash on Delivery), stripe |
| **POS** | barcode_scanner, pos_offline |
| **Infrastructure** | push_notifications, multi_language, google_maps |

### Real-Time Toggle Updates

When a toggle is changed, a WebSocket event (`FeatureToggleUpdated`) broadcasts to all connected apps so they update instantly without page refresh.

---

## Localization (AR/EN)

### Dashboard Localization Setup

Dashboard uses `next-intl` with the same pattern as `callme-front`:

```typescript
// i18n/routing.ts
import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['en', 'ar'],
  defaultLocale: 'en',
});
```

### Translation Manager Page (`/settings/localization`)

Admin interface for managing product/category translations:

```tsx
// components/localization/TranslationEditor.tsx
'use client';

interface TranslationEditorProps {
  entityType: 'product' | 'category' | 'page';
  entityId: number;
  fields: string[]; // ['name', 'description', 'meta_title']
}

export function TranslationEditor({ entityType, entityId, fields }: TranslationEditorProps) {
  // Displays side-by-side EN | AR fields for each translatable field
  // Fetches existing translations from GET /api/v1/admin/translations/{type}/{id}
  // Saves via PUT /api/v1/admin/translations/{type}/{id}
  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <h4 className="font-medium mb-3">English</h4>
        {fields.map((field) => (
          <FormField key={field} name={`en.${field}`} label={field} />
        ))}
      </div>
      <div dir="rtl">
        <h4 className="font-medium mb-3">العربية</h4>
        {fields.map((field) => (
          <FormField key={field} name={`ar.${field}`} label={field} />
        ))}
      </div>
    </div>
  );
}
```

### Language Switcher (TopBar)

```tsx
// components/layout/LanguageSwitcher.tsx
'use client';
import { useRouter, usePathname } from 'next/navigation';
import { useLocale } from 'next-intl';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LanguageSwitcher() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const toggle = () => {
    const newLocale = locale === 'en' ? 'ar' : 'en';
    router.push(pathname.replace(`/${locale}`, `/${newLocale}`));
  };

  return (
    <Button variant="ghost" size="icon" onClick={toggle}>
      <Globe className="h-4 w-4" />
      <span className="ms-1 text-xs">{locale === 'en' ? 'AR' : 'EN'}</span>
    </Button>
  );
}
```

### RTL Support

Dashboard sidebar flips to right side in Arabic. All `ms-*`/`me-*` logical properties ensure correct spacing without layout-specific CSS.

### Dashboard Translation Keys

```json
// messages/en.json (Dashboard-specific keys)
{
  "common": {
    "save": "Save",
    "cancel": "Cancel",
    "delete": "Delete",
    "edit": "Edit",
    "create": "Create",
    "update": "Update",
    "search": "Search...",
    "filter": "Filter",
    "export": "Export",
    "import": "Import",
    "actions": "Actions",
    "status": "Status",
    "active": "Active",
    "inactive": "Inactive",
    "enabled": "Enabled",
    "disabled": "Disabled",
    "yes": "Yes",
    "no": "No",
    "confirm": "Confirm",
    "loading": "Loading...",
    "noResults": "No results found",
    "showing": "Showing {from} to {to} of {total}",
    "rowsPerPage": "Rows per page",
    "selected": "{count, plural, one {# item selected} other {# items selected}}",
    "bulkDelete": "Delete Selected",
    "areYouSure": "Are you sure?",
    "cannotUndo": "This action cannot be undone.",
    "savedSuccessfully": "Saved successfully",
    "deletedSuccessfully": "Deleted successfully",
    "errorOccurred": "An error occurred. Please try again.",
    "unsavedChanges": "You have unsaved changes. Discard?"
  },
  "nav": {
    "dashboard": "Dashboard",
    "products": "Products",
    "categories": "Categories",
    "brands": "Brands",
    "collections": "Collections",
    "orders": "Orders",
    "customers": "Customers",
    "inventory": "Inventory",
    "stockMovements": "Stock Movements",
    "coupons": "Coupons",
    "reviews": "Reviews",
    "cms": "CMS",
    "banners": "Banners",
    "sliders": "Sliders",
    "pages": "Pages",
    "landingPage": "Landing Page",
    "media": "Media Library",
    "users": "Users",
    "roles": "Roles",
    "reports": "Reports",
    "salesReport": "Sales Report",
    "productReport": "Product Performance",
    "customerReport": "Customer Insights",
    "settings": "Settings",
    "general": "General",
    "payment": "Payment",
    "shipping": "Shipping",
    "tax": "Tax",
    "currencies": "Currencies",
    "features": "Feature Toggles",
    "localization": "Localization",
    "notifications": "Notifications",
    "emailTemplates": "Email Templates",
    "theme": "Theme",
    "metadata": "App Metadata"
  },
  "auth": {
    "login": "Login",
    "email": "Email",
    "password": "Password",
    "rememberMe": "Remember me",
    "forgotPassword": "Forgot password?",
    "loginTitle": "Admin Login",
    "loginSubtitle": "Sign in to your dashboard",
    "invalidCredentials": "Invalid email or password",
    "sessionExpired": "Session expired. Please login again."
  },
  "dashboard": {
    "overview": "Dashboard Overview",
    "totalOrders": "Total Orders",
    "totalRevenue": "Total Revenue",
    "totalCustomers": "Total Customers",
    "totalProducts": "Total Products",
    "todayOrders": "Today's Orders",
    "todayRevenue": "Today's Revenue",
    "salesChart": "Sales Overview",
    "revenueChart": "Revenue Trend",
    "recentOrders": "Recent Orders",
    "topProducts": "Top Selling Products",
    "lowStockAlerts": "Low Stock Alerts",
    "liveActivity": "Live Activity",
    "quickActions": "Quick Actions",
    "vsLastPeriod": "vs last period",
    "viewAll": "View All",
    "noActivity": "No recent activity"
  },
  "products": {
    "title": "Products",
    "addProduct": "Add Product",
    "editProduct": "Edit Product",
    "productName": "Product Name",
    "slug": "Slug",
    "description": "Description",
    "shortDescription": "Short Description",
    "sku": "SKU",
    "barcode": "Barcode",
    "price": "Price",
    "comparePrice": "Compare at Price",
    "costPrice": "Cost Price",
    "category": "Category",
    "brand": "Brand",
    "tags": "Tags",
    "status": "Status",
    "published": "Published",
    "draft": "Draft",
    "archived": "Archived",
    "images": "Images",
    "uploadImages": "Upload Images",
    "dragDropImages": "Drag & drop images here",
    "variants": "Variants",
    "addVariant": "Add Variant",
    "variantOptions": "Variant Options",
    "specifications": "Specifications",
    "addSpec": "Add Specification",
    "seo": "SEO",
    "metaTitle": "Meta Title",
    "metaDescription": "Meta Description",
    "weight": "Weight",
    "dimensions": "Dimensions",
    "taxable": "Taxable",
    "trackInventory": "Track Inventory",
    "stock": "Stock",
    "lowStockThreshold": "Low Stock Threshold",
    "importProducts": "Import Products",
    "importFile": "Upload CSV or JSON file",
    "importMapping": "Field Mapping",
    "importPreview": "Preview Import",
    "importConfirm": "Confirm Import",
    "bulkActivate": "Activate Selected",
    "bulkDeactivate": "Deactivate Selected",
    "bulkDeleteConfirm": "Delete {count, plural, one {# product} other {# products}}?",
    "noProducts": "No products yet. Create your first product."
  },
  "orders": {
    "title": "Orders",
    "orderNumber": "Order #",
    "customer": "Customer",
    "date": "Date",
    "total": "Total",
    "paymentStatus": "Payment",
    "fulfillmentStatus": "Fulfillment",
    "source": "Source",
    "sourceWeb": "Web",
    "sourceMobile": "Mobile",
    "sourcePOS": "POS",
    "pending": "Pending",
    "confirmed": "Confirmed",
    "processing": "Processing",
    "shipped": "Shipped",
    "delivered": "Delivered",
    "cancelled": "Cancelled",
    "refunded": "Refunded",
    "updateStatus": "Update Status",
    "timeline": "Order Timeline",
    "items": "Order Items",
    "shippingInfo": "Shipping Information",
    "paymentInfo": "Payment Information",
    "refund": "Issue Refund",
    "refundAmount": "Refund Amount",
    "refundReason": "Refund Reason",
    "partialRefund": "Partial Refund",
    "fullRefund": "Full Refund",
    "noOrders": "No orders yet."
  },
  "customers": {
    "title": "Customers",
    "name": "Name",
    "email": "Email",
    "phone": "Phone",
    "totalOrders": "Total Orders",
    "totalSpent": "Total Spent",
    "joinedDate": "Joined",
    "lastOrder": "Last Order",
    "orderHistory": "Order History",
    "addresses": "Addresses",
    "noCustomers": "No customers yet."
  },
  "inventory": {
    "title": "Inventory",
    "product": "Product",
    "variant": "Variant",
    "currentStock": "Current Stock",
    "adjustStock": "Adjust Stock",
    "adjustment": "Adjustment",
    "reason": "Reason",
    "reasonReceived": "Stock Received",
    "reasonDamaged": "Damaged",
    "reasonReturned": "Customer Return",
    "reasonCounted": "Inventory Count",
    "reasonOther": "Other",
    "movements": "Stock Movements",
    "movementDate": "Date",
    "movementType": "Type",
    "movementQty": "Quantity",
    "movementBy": "By",
    "lowStockItems": "Low Stock Items",
    "outOfStockItems": "Out of Stock Items",
    "noMovements": "No stock movements recorded."
  },
  "cms": {
    "bannersTitle": "Banners",
    "addBanner": "Add Banner",
    "bannerTitle": "Title",
    "bannerSubtitle": "Subtitle",
    "bannerImage": "Image",
    "bannerMobileImage": "Mobile Image",
    "bannerLink": "Link URL",
    "bannerLinkText": "Link Text",
    "bannerPosition": "Position",
    "bannerDateRange": "Date Range",
    "slidersTitle": "Sliders",
    "addSlider": "Add Slider",
    "sliderItems": "Slider Items",
    "addSliderItem": "Add Item",
    "dragToReorder": "Drag to reorder",
    "pagesTitle": "Pages",
    "addPage": "Add Page",
    "pageTitle": "Page Title",
    "pageSlug": "Page Slug",
    "pageContent": "Content",
    "pageBuilder": "Page Builder",
    "addBlock": "Add Block",
    "blockTypes": "Block Types",
    "heroBlock": "Hero",
    "textBlock": "Text",
    "imageBlock": "Image",
    "videoBlock": "Video",
    "productGridBlock": "Product Grid",
    "ctaBlock": "Call to Action",
    "newsletterBlock": "Newsletter",
    "testimonialsBlock": "Testimonials",
    "featuresBlock": "Features",
    "htmlBlock": "Custom HTML",
    "blockSettings": "Block Settings",
    "previewPage": "Preview",
    "publishPage": "Publish",
    "saveDraft": "Save Draft",
    "landingPage": "Landing Page",
    "mediaLibrary": "Media Library",
    "uploadMedia": "Upload Media",
    "mediaUsedIn": "Used in",
    "deleteMedia": "Delete Media"
  },
  "users": {
    "title": "Users",
    "addUser": "Add User",
    "userName": "Name",
    "userEmail": "Email",
    "userRole": "Role",
    "assignRole": "Assign Role",
    "lastLogin": "Last Login",
    "rolesTitle": "Roles",
    "addRole": "Add Role",
    "roleName": "Role Name",
    "roleDescription": "Description",
    "permissions": "Permissions",
    "permissionGroup": "Group",
    "permissionList": "List",
    "permissionView": "View",
    "permissionCreate": "Create",
    "permissionUpdate": "Update",
    "permissionDelete": "Delete",
    "selectAll": "Select All",
    "deselectAll": "Deselect All"
  },
  "reports": {
    "title": "Reports",
    "salesReport": "Sales Report",
    "totalSales": "Total Sales",
    "totalOrders": "Total Orders",
    "averageOrderValue": "Average Order Value",
    "topSellingProducts": "Top Selling Products",
    "salesBySource": "Sales by Source",
    "salesByPayment": "Sales by Payment Method",
    "revenueBreakdown": "Revenue Breakdown",
    "productPerformance": "Product Performance",
    "productViews": "Views",
    "productSales": "Sales",
    "conversionRate": "Conversion Rate",
    "customerInsights": "Customer Insights",
    "newVsReturning": "New vs Returning",
    "customerLifetimeValue": "Lifetime Value",
    "dateRange": "Date Range",
    "today": "Today",
    "yesterday": "Yesterday",
    "last7Days": "Last 7 Days",
    "last30Days": "Last 30 Days",
    "last90Days": "Last 90 Days",
    "thisYear": "This Year",
    "custom": "Custom Range",
    "exportCSV": "Export CSV",
    "exportPDF": "Export PDF"
  },
  "settings": {
    "generalTitle": "General Settings",
    "storeName": "Store Name",
    "storeEmail": "Store Email",
    "storePhone": "Store Phone",
    "storeAddress": "Store Address",
    "paymentTitle": "Payment Settings",
    "stripeEnabled": "Stripe Payments",
    "stripePublicKey": "Public Key",
    "stripeSecretKey": "Secret Key",
    "codEnabled": "Cash on Delivery",
    "shippingTitle": "Shipping",
    "addZone": "Add Zone",
    "zoneName": "Zone Name",
    "zoneCountries": "Countries",
    "shippingRates": "Shipping Rates",
    "addRate": "Add Rate",
    "rateName": "Rate Name",
    "rateType": "Type",
    "flatRate": "Flat Rate",
    "freeAbove": "Free Above",
    "weightBased": "Weight Based",
    "taxTitle": "Tax Settings",
    "addTaxRule": "Add Tax Rule",
    "taxName": "Tax Name",
    "taxRate": "Rate (%)",
    "taxRegion": "Region",
    "notificationsTitle": "Notification Settings",
    "emailNotifications": "Email Notifications",
    "orderConfirmation": "Order Confirmation",
    "orderShipped": "Order Shipped",
    "lowStockAlert": "Low Stock Alert",
    "pushNotifications": "Push Notifications"
  },
  "theme": {
    "title": "Theme Editor",
    "primaryColor": "Primary Color",
    "secondaryColor": "Secondary Color",
    "accentColor": "Accent Color",
    "backgroundColor": "Background Color",
    "surfaceColor": "Surface Color",
    "textColor": "Text Color",
    "borderColor": "Border Color",
    "fontFamily": "Font Family",
    "headingFont": "Heading Font",
    "borderRadius": "Border Radius",
    "preview": "Preview",
    "resetDefaults": "Reset to Defaults",
    "applyToApp": "Apply to App",
    "allApps": "All Apps",
    "metadataTitle": "App Metadata",
    "appName": "App Name",
    "shortName": "Short Name",
    "appDescription": "Description",
    "tagline": "Tagline",
    "favicon": "Favicon",
    "appIcons": "App Icons",
    "ogImage": "Social Share Image",
    "themeColor": "Theme Color",
    "analyticsId": "Google Analytics ID",
    "pixelId": "Facebook Pixel ID",
    "socialLinks": "Social Links"
  },
  "features": {
    "title": "Feature Toggles",
    "searchFeatures": "Search features...",
    "allGroups": "All Groups",
    "toggleEnabled": "Enabled",
    "toggleDisabled": "Disabled",
    "targetApps": "Target Apps",
    "noFeatures": "No feature toggles configured."
  },
  "currencies": {
    "title": "Currency Manager",
    "currenciesList": "Currencies",
    "exchangeRates": "Exchange Rates",
    "rateHistory": "Rate History",
    "converter": "Converter",
    "conversionLog": "Conversion Log",
    "addCurrency": "Add Currency",
    "currencyCode": "Code",
    "currencyName": "Name",
    "currencySymbol": "Symbol",
    "decimalDigits": "Decimal Digits",
    "symbolPosition": "Symbol Position",
    "positionBefore": "Before ($100)",
    "positionAfter": "After (100 ل.س)",
    "isBase": "Base Currency",
    "editRate": "Edit Rate",
    "rate": "Rate",
    "buyRate": "Buy Rate",
    "sellRate": "Sell Rate",
    "rateSource": "Source",
    "sourceManual": "Manual",
    "sourceCentralBank": "Central Bank",
    "sourceMarket": "Open Market",
    "sourceApi": "API",
    "validUntil": "Valid Until",
    "lastUpdated": "Last Updated",
    "staleWarning": "Rate is stale (>24h). Please update.",
    "syncFromApi": "Sync from API",
    "conversionDate": "Date",
    "conversionOrder": "Order #",
    "conversionFrom": "From",
    "conversionTo": "To",
    "conversionRate": "Rate Used",
    "conversionType": "Type"
  },
  "localization": {
    "title": "Translation Manager",
    "entityType": "Entity Type",
    "selectEntity": "Select Entity",
    "english": "English",
    "arabic": "العربية",
    "field": "Field",
    "translated": "Translated",
    "untranslated": "Untranslated",
    "bulkImport": "Bulk Import",
    "bulkExport": "Bulk Export",
    "importCSV": "Import CSV",
    "exportCSV": "Export CSV"
  },
  "notifications": {
    "title": "Notifications",
    "markAllRead": "Mark all read",
    "noNotifications": "No notifications",
    "newOrder": "New order #{number}",
    "lowStock": "Low stock: {product}",
    "newReview": "New review on {product}",
    "newCustomer": "New customer: {name}"
  }
}
```

```json
// messages/ar.json (Dashboard-specific keys)
{
  "common": {
    "save": "حفظ",
    "cancel": "إلغاء",
    "delete": "حذف",
    "edit": "تعديل",
    "create": "إنشاء",
    "update": "تحديث",
    "search": "بحث...",
    "filter": "تصفية",
    "export": "تصدير",
    "import": "استيراد",
    "actions": "الإجراءات",
    "status": "الحالة",
    "active": "نشط",
    "inactive": "غير نشط",
    "enabled": "مفعّل",
    "disabled": "معطّل",
    "yes": "نعم",
    "no": "لا",
    "confirm": "تأكيد",
    "loading": "جاري التحميل...",
    "noResults": "لا توجد نتائج",
    "showing": "عرض {from} إلى {to} من {total}",
    "rowsPerPage": "عدد الصفوف في الصفحة",
    "selected": "{count, plural, =0 {لا عناصر محددة} one {عنصر واحد محدد} two {عنصران محددان} few {# عناصر محددة} many {# عنصراً محدداً} other {# عنصر محدد}}",
    "bulkDelete": "حذف المحدد",
    "areYouSure": "هل أنت متأكد؟",
    "cannotUndo": "لا يمكن التراجع عن هذا الإجراء.",
    "savedSuccessfully": "تم الحفظ بنجاح",
    "deletedSuccessfully": "تم الحذف بنجاح",
    "errorOccurred": "حدث خطأ. يرجى المحاولة مرة أخرى.",
    "unsavedChanges": "لديك تغييرات غير محفوظة. هل تريد التجاهل؟"
  },
  "nav": {
    "dashboard": "لوحة التحكم",
    "products": "المنتجات",
    "categories": "الأقسام",
    "brands": "العلامات التجارية",
    "collections": "المجموعات",
    "orders": "الطلبات",
    "customers": "العملاء",
    "inventory": "المخزون",
    "stockMovements": "حركة المخزون",
    "coupons": "الكوبونات",
    "reviews": "التقييمات",
    "cms": "إدارة المحتوى",
    "banners": "البانرات",
    "sliders": "السلايدرات",
    "pages": "الصفحات",
    "landingPage": "الصفحة الرئيسية",
    "media": "مكتبة الوسائط",
    "users": "المستخدمون",
    "roles": "الأدوار",
    "reports": "التقارير",
    "salesReport": "تقرير المبيعات",
    "productReport": "أداء المنتجات",
    "customerReport": "تحليلات العملاء",
    "settings": "الإعدادات",
    "general": "عام",
    "payment": "الدفع",
    "shipping": "الشحن",
    "tax": "الضرائب",
    "currencies": "العملات",
    "features": "إدارة الميزات",
    "localization": "التعريب",
    "notifications": "الإشعارات",
    "emailTemplates": "قوالب البريد",
    "theme": "المظهر",
    "metadata": "بيانات التطبيق"
  },
  "auth": {
    "login": "تسجيل الدخول",
    "email": "البريد الإلكتروني",
    "password": "كلمة المرور",
    "rememberMe": "تذكرني",
    "forgotPassword": "نسيت كلمة المرور؟",
    "loginTitle": "دخول المشرف",
    "loginSubtitle": "سجّل الدخول إلى لوحة التحكم",
    "invalidCredentials": "بريد إلكتروني أو كلمة مرور غير صحيحة",
    "sessionExpired": "انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى."
  },
  "dashboard": {
    "overview": "نظرة عامة",
    "totalOrders": "إجمالي الطلبات",
    "totalRevenue": "إجمالي الإيرادات",
    "totalCustomers": "إجمالي العملاء",
    "totalProducts": "إجمالي المنتجات",
    "todayOrders": "طلبات اليوم",
    "todayRevenue": "إيرادات اليوم",
    "salesChart": "نظرة عامة على المبيعات",
    "revenueChart": "اتجاه الإيرادات",
    "recentOrders": "أحدث الطلبات",
    "topProducts": "المنتجات الأكثر مبيعاً",
    "lowStockAlerts": "تنبيهات المخزون المنخفض",
    "liveActivity": "النشاط المباشر",
    "quickActions": "إجراءات سريعة",
    "vsLastPeriod": "مقارنة بالفترة السابقة",
    "viewAll": "عرض الكل",
    "noActivity": "لا يوجد نشاط حديث"
  },
  "products": {
    "title": "المنتجات",
    "addProduct": "إضافة منتج",
    "editProduct": "تعديل المنتج",
    "productName": "اسم المنتج",
    "slug": "الرابط",
    "description": "الوصف",
    "shortDescription": "وصف مختصر",
    "sku": "رمز المنتج",
    "barcode": "الباركود",
    "price": "السعر",
    "comparePrice": "السعر قبل الخصم",
    "costPrice": "سعر التكلفة",
    "category": "القسم",
    "brand": "العلامة التجارية",
    "tags": "الوسوم",
    "status": "الحالة",
    "published": "منشور",
    "draft": "مسودة",
    "archived": "مؤرشف",
    "images": "الصور",
    "uploadImages": "رفع الصور",
    "dragDropImages": "اسحب وأفلت الصور هنا",
    "variants": "المتغيرات",
    "addVariant": "إضافة متغير",
    "variantOptions": "خيارات المتغير",
    "specifications": "المواصفات",
    "addSpec": "إضافة مواصفة",
    "seo": "تحسين محركات البحث",
    "metaTitle": "عنوان الميتا",
    "metaDescription": "وصف الميتا",
    "weight": "الوزن",
    "dimensions": "الأبعاد",
    "taxable": "خاضع للضريبة",
    "trackInventory": "تتبع المخزون",
    "stock": "المخزون",
    "lowStockThreshold": "حد المخزون المنخفض",
    "importProducts": "استيراد المنتجات",
    "importFile": "رفع ملف CSV أو JSON",
    "importMapping": "ربط الحقول",
    "importPreview": "معاينة الاستيراد",
    "importConfirm": "تأكيد الاستيراد",
    "bulkActivate": "تفعيل المحدد",
    "bulkDeactivate": "إلغاء تفعيل المحدد",
    "bulkDeleteConfirm": "{count, plural, =0 {حذف؟} one {حذف منتج واحد؟} two {حذف منتجين؟} few {حذف # منتجات؟} many {حذف # منتجاً؟} other {حذف # منتج؟}}",
    "noProducts": "لا توجد منتجات بعد. أنشئ منتجك الأول."
  },
  "orders": {
    "title": "الطلبات",
    "orderNumber": "رقم الطلب",
    "customer": "العميل",
    "date": "التاريخ",
    "total": "الإجمالي",
    "paymentStatus": "الدفع",
    "fulfillmentStatus": "التوصيل",
    "source": "المصدر",
    "sourceWeb": "الويب",
    "sourceMobile": "الموبايل",
    "sourcePOS": "نقطة البيع",
    "pending": "قيد الانتظار",
    "confirmed": "مؤكد",
    "processing": "قيد المعالجة",
    "shipped": "تم الشحن",
    "delivered": "تم التوصيل",
    "cancelled": "ملغى",
    "refunded": "مسترجع",
    "updateStatus": "تحديث الحالة",
    "timeline": "سجل الطلب",
    "items": "عناصر الطلب",
    "shippingInfo": "معلومات الشحن",
    "paymentInfo": "معلومات الدفع",
    "refund": "إصدار استرجاع",
    "refundAmount": "مبلغ الاسترجاع",
    "refundReason": "سبب الاسترجاع",
    "partialRefund": "استرجاع جزئي",
    "fullRefund": "استرجاع كامل",
    "noOrders": "لا توجد طلبات بعد."
  },
  "customers": {
    "title": "العملاء",
    "name": "الاسم",
    "email": "البريد الإلكتروني",
    "phone": "الهاتف",
    "totalOrders": "إجمالي الطلبات",
    "totalSpent": "إجمالي الإنفاق",
    "joinedDate": "تاريخ الانضمام",
    "lastOrder": "آخر طلب",
    "orderHistory": "سجل الطلبات",
    "addresses": "العناوين",
    "noCustomers": "لا يوجد عملاء بعد."
  },
  "inventory": {
    "title": "المخزون",
    "product": "المنتج",
    "variant": "المتغير",
    "currentStock": "المخزون الحالي",
    "adjustStock": "تعديل المخزون",
    "adjustment": "التعديل",
    "reason": "السبب",
    "reasonReceived": "استلام بضاعة",
    "reasonDamaged": "تالف",
    "reasonReturned": "مرتجع عميل",
    "reasonCounted": "جرد المخزون",
    "reasonOther": "أخرى",
    "movements": "حركة المخزون",
    "movementDate": "التاريخ",
    "movementType": "النوع",
    "movementQty": "الكمية",
    "movementBy": "بواسطة",
    "lowStockItems": "منتجات مخزون منخفض",
    "outOfStockItems": "منتجات نفدت",
    "noMovements": "لا توجد حركات مخزون مسجلة."
  },
  "cms": {
    "bannersTitle": "البانرات",
    "addBanner": "إضافة بانر",
    "bannerTitle": "العنوان",
    "bannerSubtitle": "العنوان الفرعي",
    "bannerImage": "الصورة",
    "bannerMobileImage": "صورة الموبايل",
    "bannerLink": "رابط URL",
    "bannerLinkText": "نص الرابط",
    "bannerPosition": "الموضع",
    "bannerDateRange": "نطاق التاريخ",
    "slidersTitle": "السلايدرات",
    "addSlider": "إضافة سلايدر",
    "sliderItems": "عناصر السلايدر",
    "addSliderItem": "إضافة عنصر",
    "dragToReorder": "اسحب لإعادة الترتيب",
    "pagesTitle": "الصفحات",
    "addPage": "إضافة صفحة",
    "pageTitle": "عنوان الصفحة",
    "pageSlug": "رابط الصفحة",
    "pageContent": "المحتوى",
    "pageBuilder": "منشئ الصفحات",
    "addBlock": "إضافة كتلة",
    "blockTypes": "أنواع الكتل",
    "heroBlock": "بطل",
    "textBlock": "نص",
    "imageBlock": "صورة",
    "videoBlock": "فيديو",
    "productGridBlock": "شبكة منتجات",
    "ctaBlock": "دعوة للإجراء",
    "newsletterBlock": "النشرة البريدية",
    "testimonialsBlock": "شهادات العملاء",
    "featuresBlock": "المميزات",
    "htmlBlock": "HTML مخصص",
    "blockSettings": "إعدادات الكتلة",
    "previewPage": "معاينة",
    "publishPage": "نشر",
    "saveDraft": "حفظ كمسودة",
    "landingPage": "الصفحة الرئيسية",
    "mediaLibrary": "مكتبة الوسائط",
    "uploadMedia": "رفع وسائط",
    "mediaUsedIn": "مستخدم في",
    "deleteMedia": "حذف الوسائط"
  },
  "users": {
    "title": "المستخدمون",
    "addUser": "إضافة مستخدم",
    "userName": "الاسم",
    "userEmail": "البريد الإلكتروني",
    "userRole": "الدور",
    "assignRole": "تعيين دور",
    "lastLogin": "آخر دخول",
    "rolesTitle": "الأدوار",
    "addRole": "إضافة دور",
    "roleName": "اسم الدور",
    "roleDescription": "الوصف",
    "permissions": "الصلاحيات",
    "permissionGroup": "المجموعة",
    "permissionList": "عرض",
    "permissionView": "مشاهدة",
    "permissionCreate": "إنشاء",
    "permissionUpdate": "تعديل",
    "permissionDelete": "حذف",
    "selectAll": "تحديد الكل",
    "deselectAll": "إلغاء تحديد الكل"
  },
  "reports": {
    "title": "التقارير",
    "salesReport": "تقرير المبيعات",
    "totalSales": "إجمالي المبيعات",
    "totalOrders": "إجمالي الطلبات",
    "averageOrderValue": "متوسط قيمة الطلب",
    "topSellingProducts": "المنتجات الأكثر مبيعاً",
    "salesBySource": "المبيعات حسب المصدر",
    "salesByPayment": "المبيعات حسب طريقة الدفع",
    "revenueBreakdown": "تفصيل الإيرادات",
    "productPerformance": "أداء المنتجات",
    "productViews": "المشاهدات",
    "productSales": "المبيعات",
    "conversionRate": "معدل التحويل",
    "customerInsights": "تحليلات العملاء",
    "newVsReturning": "جدد مقابل عائدين",
    "customerLifetimeValue": "القيمة الدائمة للعميل",
    "dateRange": "نطاق التاريخ",
    "today": "اليوم",
    "yesterday": "أمس",
    "last7Days": "آخر ٧ أيام",
    "last30Days": "آخر ٣٠ يوم",
    "last90Days": "آخر ٩٠ يوم",
    "thisYear": "هذا العام",
    "custom": "نطاق مخصص",
    "exportCSV": "تصدير CSV",
    "exportPDF": "تصدير PDF"
  },
  "settings": {
    "generalTitle": "الإعدادات العامة",
    "storeName": "اسم المتجر",
    "storeEmail": "بريد المتجر",
    "storePhone": "هاتف المتجر",
    "storeAddress": "عنوان المتجر",
    "paymentTitle": "إعدادات الدفع",
    "stripeEnabled": "الدفع بـ Stripe",
    "stripePublicKey": "المفتاح العام",
    "stripeSecretKey": "المفتاح السري",
    "codEnabled": "الدفع عند الاستلام",
    "shippingTitle": "الشحن",
    "addZone": "إضافة منطقة",
    "zoneName": "اسم المنطقة",
    "zoneCountries": "الدول",
    "shippingRates": "أسعار الشحن",
    "addRate": "إضافة سعر",
    "rateName": "اسم السعر",
    "rateType": "النوع",
    "flatRate": "سعر ثابت",
    "freeAbove": "مجاني فوق",
    "weightBased": "حسب الوزن",
    "taxTitle": "إعدادات الضرائب",
    "addTaxRule": "إضافة قاعدة ضريبية",
    "taxName": "اسم الضريبة",
    "taxRate": "النسبة (%)",
    "taxRegion": "المنطقة",
    "notificationsTitle": "إعدادات الإشعارات",
    "emailNotifications": "إشعارات البريد",
    "orderConfirmation": "تأكيد الطلب",
    "orderShipped": "تم شحن الطلب",
    "lowStockAlert": "تنبيه مخزون منخفض",
    "pushNotifications": "الإشعارات الفورية"
  },
  "theme": {
    "title": "محرر المظهر",
    "primaryColor": "اللون الأساسي",
    "secondaryColor": "اللون الثانوي",
    "accentColor": "لون التمييز",
    "backgroundColor": "لون الخلفية",
    "surfaceColor": "لون السطح",
    "textColor": "لون النص",
    "borderColor": "لون الحدود",
    "fontFamily": "نوع الخط",
    "headingFont": "خط العناوين",
    "borderRadius": "انحناء الحدود",
    "preview": "معاينة",
    "resetDefaults": "إعادة تعيين الافتراضي",
    "applyToApp": "تطبيق على التطبيق",
    "allApps": "جميع التطبيقات",
    "metadataTitle": "بيانات التطبيق",
    "appName": "اسم التطبيق",
    "shortName": "الاسم المختصر",
    "appDescription": "الوصف",
    "tagline": "الشعار",
    "favicon": "أيقونة الموقع",
    "appIcons": "أيقونات التطبيق",
    "ogImage": "صورة المشاركة",
    "themeColor": "لون المظهر",
    "analyticsId": "معرّف Google Analytics",
    "pixelId": "معرّف Facebook Pixel",
    "socialLinks": "روابط التواصل"
  },
  "features": {
    "title": "إدارة الميزات",
    "searchFeatures": "البحث عن ميزات...",
    "allGroups": "جميع المجموعات",
    "toggleEnabled": "مفعّل",
    "toggleDisabled": "معطّل",
    "targetApps": "التطبيقات المستهدفة",
    "noFeatures": "لا توجد ميزات مهيأة."
  },
  "currencies": {
    "title": "إدارة العملات",
    "currenciesList": "العملات",
    "exchangeRates": "أسعار الصرف",
    "rateHistory": "سجل الأسعار",
    "converter": "محول العملات",
    "conversionLog": "سجل التحويلات",
    "addCurrency": "إضافة عملة",
    "currencyCode": "الرمز",
    "currencyName": "الاسم",
    "currencySymbol": "الرمز",
    "decimalDigits": "خانات عشرية",
    "symbolPosition": "موضع الرمز",
    "positionBefore": "قبل (100$)",
    "positionAfter": "بعد (100 ل.س)",
    "isBase": "العملة الأساسية",
    "editRate": "تعديل السعر",
    "rate": "السعر",
    "buyRate": "سعر الشراء",
    "sellRate": "سعر البيع",
    "rateSource": "المصدر",
    "sourceManual": "يدوي",
    "sourceCentralBank": "البنك المركزي",
    "sourceMarket": "السوق الحر",
    "sourceApi": "API",
    "validUntil": "صالح حتى",
    "lastUpdated": "آخر تحديث",
    "staleWarning": "السعر قديم (أكثر من ٢٤ ساعة). يرجى التحديث.",
    "syncFromApi": "مزامنة من API",
    "conversionDate": "التاريخ",
    "conversionOrder": "رقم الطلب",
    "conversionFrom": "من",
    "conversionTo": "إلى",
    "conversionRate": "السعر المستخدم",
    "conversionType": "النوع"
  },
  "localization": {
    "title": "إدارة الترجمة",
    "entityType": "نوع العنصر",
    "selectEntity": "اختر العنصر",
    "english": "English",
    "arabic": "العربية",
    "field": "الحقل",
    "translated": "مترجم",
    "untranslated": "غير مترجم",
    "bulkImport": "استيراد جماعي",
    "bulkExport": "تصدير جماعي",
    "importCSV": "استيراد CSV",
    "exportCSV": "تصدير CSV"
  },
  "notifications": {
    "title": "الإشعارات",
    "markAllRead": "تعليم الكل كمقروء",
    "noNotifications": "لا توجد إشعارات",
    "newOrder": "طلب جديد #{number}",
    "lowStock": "مخزون منخفض: {product}",
    "newReview": "تقييم جديد على {product}",
    "newCustomer": "عميل جديد: {name}"
  }
}
```

---

## Currency Manager

### Currency Manager Page (`/settings/currencies`)

Full-featured currency and exchange rate administration:

#### Currency List Tab

```tsx
// components/currencies/CurrencyManager.tsx
'use client';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export function CurrencyManager() {
  return (
    <Tabs defaultValue="currencies">
      <TabsList>
        <TabsTrigger value="currencies">Currencies</TabsTrigger>
        <TabsTrigger value="rates">Exchange Rates</TabsTrigger>
        <TabsTrigger value="history">Rate History</TabsTrigger>
        <TabsTrigger value="converter">Converter</TabsTrigger>
        <TabsTrigger value="conversions">Conversion Log</TabsTrigger>
      </TabsList>

      <TabsContent value="currencies">
        <CurrencyList />
      </TabsContent>
      <TabsContent value="rates">
        <ExchangeRateEditor />
      </TabsContent>
      <TabsContent value="history">
        <RateHistoryChart />
      </TabsContent>
      <TabsContent value="converter">
        <CurrencyConverter />
      </TabsContent>
      <TabsContent value="conversions">
        <ConversionAuditLog />
      </TabsContent>
    </Tabs>
  );
}
```

#### Currency CRUD

| Field | Type | Description |
|-------|------|-------------|
| Code | Text (3 char) | ISO 4217 code (USD, SYR, EUR) |
| Name | Text | English name |
| Name (AR) | Text | Arabic name |
| Symbol | Text | Display symbol ($, ل.س, €) |
| Decimal Digits | Number | 2 for USD, 0 for SYR |
| Position | Select | 'before' ($100) or 'after' (100 ل.س) |
| Thousands Separator | Text | ',' or '.' |
| Decimal Separator | Text | '.' or ',' |
| Is Base | Toggle | Mark as store's base currency |
| Active | Toggle | Show/hide in storefront |

#### Exchange Rate Editor

```tsx
// components/currencies/ExchangeRateEditor.tsx
'use client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

interface ExchangeRateForm {
  baseCurrency: string;     // e.g., 'USD'
  targetCurrency: string;   // e.g., 'SYR'
  rate: number;             // 14500
  buyRate?: number;         // 14400 (what we buy USD for in SYR)
  sellRate?: number;        // 14600 (what we sell USD for in SYR)
  source: 'manual' | 'central_bank' | 'market' | 'api';
  sourceName?: string;      // 'Open Market Rate'
  validUntil?: string;      // ISO date or null for no expiry
}

export function ExchangeRateEditor() {
  // Displays a table of all exchange rate pairs
  // Each pair can have MULTIPLE sources (central bank vs. market)
  // Admin can edit rates inline or via modal
  // Priority field determines which rate is used for conversions
  // Buy/sell spread shown visually
  // "Sync from API" button for supported pairs (EUR, SAR, AED, TRY)
  // Last updated timestamp per rate
}
```

**Key UX for SYR rates:**
- Side-by-side display: Central Bank rate vs. Open Market rate
- Buy/sell spread visualization (bar chart)
- Quick-edit inline for fast rate updates
- "Last updated" timestamp with warning if stale (>24h)
- Rate change indicator (▲ ▼ with % change)

#### Rate History Chart

```tsx
// components/currencies/RateHistoryChart.tsx
'use client';
import { Line } from 'recharts'; // or Chart.js

export function RateHistoryChart() {
  // Currency pair selector (USD/SYR, USD/EUR, etc.)
  // Period selector: 7d, 30d, 90d, 1y
  // Line chart with rate over time
  // Buy/sell rate band (shaded area between buy and sell)
  // Min, max, average stats
  // Source filter (show central bank vs. market on same chart)
  // Export data (CSV)
}
```

#### Currency Converter Widget

```tsx
// components/currencies/CurrencyConverter.tsx
'use client';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';

export function CurrencyConverter() {
  const [from, setFrom] = useState('USD');
  const [to, setTo] = useState('SYR');
  const [amount, setAmount] = useState(1);
  const [source, setSource] = useState<'market' | 'central_bank'>('market');

  const { data } = useQuery({
    queryKey: ['convert', from, to, amount, source],
    queryFn: () => api.get('/currencies/convert', {
      params: { from, to, amount, source },
    }),
    enabled: amount > 0,
  });

  return (
    <div className="grid grid-cols-2 gap-6">
      <div>
        <label>From</label>
        <CurrencySelect value={from} onChange={setFrom} />
        <input type="number" value={amount} onChange={(e) => setAmount(+e.target.value)} />
      </div>
      <div>
        <label>To</label>
        <CurrencySelect value={to} onChange={setTo} />
        <div className="text-3xl font-bold">
          {data?.data?.converted_amount?.toLocaleString()}
          <span className="text-sm text-muted-foreground ms-2">{to}</span>
        </div>
      </div>
      <div className="col-span-2 text-sm text-muted-foreground">
        <p>Rate: 1 {from} = {data?.data?.rate} {to}</p>
        <p>Buy: {data?.data?.buy_rate} | Sell: {data?.data?.sell_rate}</p>
        <p>Source: {data?.data?.source_name}</p>
      </div>
      {/* Source toggle for SYR: Central Bank | Market */}
      {to === 'SYR' && (
        <div className="col-span-2 flex gap-2">
          <button onClick={() => setSource('central_bank')}
            className={source === 'central_bank' ? 'bg-primary text-white' : ''}>
            Central Bank
          </button>
          <button onClick={() => setSource('market')}
            className={source === 'market' ? 'bg-primary text-white' : ''}>
            Open Market
          </button>
        </div>
      )}
    </div>
  );
}
```

#### Conversion Audit Log

Data table showing all currency conversions performed:

| Column | Description |
|--------|-------------|
| Date | Conversion timestamp |
| Order # | Linked order (if checkout conversion) |
| From | Source currency + amount |
| To | Target currency + converted amount |
| Rate Used | Exchange rate at time of conversion |
| Source | Rate source (market, central_bank, api) |
| Type | order, display, report, pos |

---

## CMS Manager

### Banner Manager

| Field | Type | Description |
|-------|------|-------------|
| Title | Text | Banner headline |
| Subtitle | Text | Banner subtext |
| Image | Upload | Desktop image |
| Mobile Image | Upload | Mobile-optimized image |
| Link URL | Text | Click destination |
| Link Text | Text | CTA text |
| Position | Select | home_top, home_middle, category_top |
| Target Apps | Multi-select | web, mobile |
| Date Range | Date picker | Start/end dates |
| Active | Toggle | Enable/disable |

### Slider Manager

Create sliders with multiple items:
- Drag to reorder items
- Per-item: title, subtitle, image, mobile image, video, link, text position, overlay
- Slider settings: autoplay, speed, position

### Page Builder

Block-based page building:
- **Hero Block:** Heading, subheading, background image/video, CTA
- **Text Block:** Rich text (WYSIWYG editor)
- **Image Block:** Image with caption, alt text
- **Video Block:** YouTube/Vimeo embed or uploaded video
- **Product Grid Block:** Select products or auto (bestsellers, new arrivals)
- **CTA Block:** Call-to-action with button
- **Newsletter Block:** Email signup form
- **Testimonials Block:** Customer quotes with avatars
- **Features Block:** Icon + title + description grid
- **Custom HTML Block:** Raw HTML for advanced users

### Landing Page Editor

Special instance of the page builder for the landing page with:
- Live preview
- Mobile/desktop toggle
- Publish/draft status
- Version history

---

## Implementation Tasks

### Phase 1: Foundation & Project Setup

- [ ] Initialize Next.js 16 project at `callme-dashboard/` with App Router, TypeScript strict mode, and `src/` directory alias (`@/`)
- [ ] Install and configure shadcn/ui: run `npx shadcn@latest init`, install all required components (button, card, input, label, select, textarea, checkbox, radio-group, switch, form, dialog, sheet, dropdown-menu, command, popover, calendar, table, tabs, badge, avatar, alert, separator, scroll-area, progress, slider, tooltip, sonner, skeleton, chart)
- [ ] Configure Tailwind CSS 4 with dark mode (`class` strategy via `next-themes`), custom design tokens for dashboard (compact spacing, data-dense tables), color palette matching brand
- [ ] Create `DashboardLayout` component (`app/(dashboard)/layout.tsx`): collapsible `Sidebar` (250px expanded / 64px collapsed) with `SidebarNav` items grouped by section (Commerce, Content, Users, Reports, Settings), `TopBar` with breadcrumbs + search + notification bell + user avatar + language switcher + theme toggle
- [ ] `MobileSidebar` component: sheet-based sidebar for screens <1024px, triggered by hamburger in `TopBar`; closes on route change
- [ ] Auth integration: `app/(auth)/login/page.tsx` with email/password form using React Hook Form + Zod validation; `POST /auth/login` → store JWT in httpOnly cookie via `middleware.ts`; `AuthProvider` context providing `user`, `logout()`, `isAuthenticated`; middleware redirects unauthenticated users to `/login`
- [ ] Role/permission system: `PermissionProvider` fetching permissions from `GET /auth/me` on mount; `usePermission()` hook with `hasPermission(key)` and `hasAnyPermission(keys[])`; `PermissionGate` component wrapping protected UI elements
- [ ] TanStack Query setup: `QueryProvider` with `QueryClient` defaults (`staleTime: 2min`, `retry: 1`), global error handler showing sonner toast on 4xx/5xx
- [ ] API client (`lib/api/client.ts`): Axios instance with `NEXT_PUBLIC_API_URL` base, JWT cookie interceptor, 401 → redirect to login, response type generics `api.get<Product[]>(url)`
- [ ] Toast notifications: configure `sonner` with position `top-right`, dark mode aware; `useToast()` wrapper for success/error/info/warning
- [ ] `Breadcrumbs` component: auto-generated from route segments using `usePathname()`; last segment as current page title; clickable parent segments
- [ ] Create `Dockerfile` (Node 22 Alpine, multi-stage) and `docker-compose.yml` service on port 3001
- [ ] `DataTable` base component (`components/common/DataTable.tsx`): TanStack Table v8 wrapper with column sorting, column visibility, row selection, pagination, faceted filters, search, bulk actions toolbar, export button, loading skeleton state, empty state

**Tests:**
- [ ] **Unit/Vitest:** `usePermission` — mock user with `['products.list', 'products.create']`, verify `hasPermission('products.list')` → true, `hasPermission('orders.list')` → false
- [ ] **Unit/Vitest:** API client — verify JWT attached to requests, 401 triggers redirect, error transformation
- [ ] **Component/RTL:** Render `PermissionGate` with permission user has → children visible; without → fallback shown
- [ ] **Component/RTL:** Render `DashboardLayout` → verify sidebar, topbar, breadcrumbs present
- [ ] **Component/RTL:** Render `DataTable` with mock data → verify columns rendered, sorting works, pagination shows correct counts
- [ ] **E2E/Playwright:** Login flow — enter credentials → redirected to dashboard → sidebar visible → logout → redirected to login
- [ ] **E2E/Playwright:** Unauthorized user visits `/products` → redirected to login

### Phase 2: Dashboard Overview

- [ ] `StatsCards` component: 4 cards in responsive grid (2×2 on mobile, 4×1 on desktop) — Total Orders, Total Revenue, Total Customers, Total Products; each card shows current value, percentage change vs. last period (green ▲ / red ▼), sparkline mini chart; data from `GET /admin/dashboard/stats`
- [ ] `SalesChart` component: Recharts `AreaChart` showing daily sales for last 30 days; period selector tabs (7d, 30d, 90d); tooltip with date + amount; fill gradient matching primary color; data from `GET /admin/dashboard/sales-chart?period=30d`
- [ ] `RevenueChart` component: Recharts `BarChart` with revenue breakdown by source (Web / Mobile / POS) stacked; period selector; data from `GET /admin/dashboard/revenue-chart`
- [ ] `RecentOrders` table: last 10 orders with columns (Order #, Customer, Total, Status badge, Source icon, Date); click row → navigate to `/orders/[id]`; real-time updates via WebSocket; data from `GET /admin/orders?per_page=10&sort=-created_at`
- [ ] `TopProducts` component: list of top 5 selling products with thumbnail, name, units sold, revenue; data from `GET /admin/dashboard/top-products`
- [ ] `LowStockAlerts` panel: list of products with stock below threshold; each item shows product name, current stock, threshold; click → navigate to `/inventory`; badge count in sidebar nav; data from `GET /admin/dashboard/low-stock`
- [ ] `LiveActivityFeed` component: real-time feed showing new orders, new customers, POS sales, review submissions; WebSocket channels `dashboard.admin` listening for `OrderCreated`, `CustomerRegistered`, `POSOrderCompleted`, `ReviewSubmitted`; max 20 items, auto-scroll
- [ ] Quick actions bar: shortcut buttons — "Add Product", "View Orders", "Export Sales Report"; permission-gated

**Tests:**
- [ ] **Unit/Vitest:** Stats percentage change calculation: current=150, previous=100 → +50%; current=80, previous=100 → -20%
- [ ] **Component/RTL:** Render `StatsCards` with mock data → verify 4 cards with correct values and trend indicators
- [ ] **Component/RTL:** Render `RecentOrders` with mock orders → verify order numbers, status badges, click navigates
- [ ] **Component/RTL:** Render `LowStockAlerts` with 3 items → verify product names and stock levels shown
- [ ] **E2E/Playwright:** Load dashboard → verify all panels render with data → click recent order → navigates to order detail
- [ ] **Visual regression:** Screenshot dashboard at 1920×1080 (light + dark mode)

### Phase 3: Product Management

- [ ] `ProductTable` component: `DataTable` configured with columns — Thumbnail (40×40), Name (sortable, searchable), SKU, Price (formatted with currency), Stock (color-coded badge), Status (Published/Draft/Archived badge), Category, Actions (Edit/Delete dropdown); data from `GET /admin/products` with server-side pagination, sorting, filtering
- [ ] `ProductTableColumns.tsx`: column definitions using TanStack Table `columnHelper`; cell renderers for image thumbnail, price formatting, stock badge, status badge
- [ ] `ProductForm` component (`products/new/page.tsx` and `products/[id]/page.tsx`): React Hook Form with Zod schema; tabs: General (name, slug auto-generated, description via rich text editor, short description), Pricing (price, compare price, cost price), Media (ImageUploader), Variants (VariantManager), Inventory (stock, low stock threshold, track inventory toggle), SEO (meta title, description, OG image), Organization (category selector, brand selector, tags, collections)
- [ ] `ImageUploader` component: drag-and-drop zone using `react-dropzone`; image preview grid; reorder via `@dnd-kit/sortable`; upload to `POST /admin/media` → get URL; delete image; max 10 images; first image = primary
- [ ] `VariantManager` component: define option types (Size, Color, Material); auto-generate variant combinations; per-variant: SKU, price override, stock, image; bulk edit price/stock; delete variant
- [ ] `SpecificationEditor` component: dynamic key-value pairs; add/remove rows; common keys dropdown (Weight, Dimensions, Material, etc.)
- [ ] `CategoryTreeManager` page: tree view of categories using recursive component; drag-to-reorder and reparent via `@dnd-kit`; inline edit name; create/delete; data from `GET /admin/categories/tree`
- [ ] `BrandManager` page: simple DataTable CRUD — name, slug, logo upload, description; `GET /admin/brands`
- [ ] `CollectionManager` page: DataTable listing collections; edit page with manual product picker or auto-rules (category, tag, price range); `GET /admin/collections`
- [ ] `ProductImportWizard` component: multi-step wizard (Upload CSV/JSON → Field Mapping → Preview → Confirm); validate rows, show errors inline; `POST /admin/products/import`
- [ ] Bulk actions: select rows in table → toolbar shows "X selected" with buttons (Delete, Activate, Deactivate); `ConfirmDialog` before destructive actions; `POST /admin/products/bulk-action`

**Tests:**
- [ ] **Unit/Vitest:** Product Zod schema validation — valid product passes, missing name fails, negative price fails, slug auto-generation from name
- [ ] **Unit/Vitest:** Variant combination generator — 3 sizes × 2 colors = 6 variants
- [ ] **Component/RTL:** Render `ProductTable` with 5 products → verify columns, click sort on Name → verify API called with sort param
- [ ] **Component/RTL:** Render `ProductForm`, fill required fields, submit → verify `POST /admin/products` called with correct payload
- [ ] **Component/RTL:** Render `ImageUploader`, drop 3 images → verify 3 previews; drag to reorder → verify order updated
- [ ] **Component/RTL:** Render `CategoryTreeManager` with nested categories → verify tree structure; collapse/expand works
- [ ] **E2E/Playwright:** Create product flow — fill form → upload images → add variants → set stock → publish → verify in product list
- [ ] **E2E/Playwright:** Product import — upload CSV → map fields → preview 5 rows → confirm → verify products created
- [ ] **E2E/Playwright:** Bulk delete — select 3 products → click delete → confirm → verify removed from table

### Phase 4: Order Management

- [ ] `OrderTable` component: `DataTable` with columns — Order # (clickable link), Customer name, Date (formatted with `date-fns`), Total (currency formatted), Payment status (badge: Paid/Pending/Refunded), Fulfillment status (badge: Unfulfilled/Shipped/Delivered), Source (icon: web/mobile/POS); server-side pagination + filtering; faceted filters for status, date range, source; data from `GET /admin/orders`
- [ ] `OrderDetail` page (`orders/[id]/page.tsx`): full order view with sections — Order header (number, date, status badges), Items table (product thumbnail, name, variant, qty, unit price, line total), Order Summary (subtotal, shipping, tax, discount, total in base + local currency), Customer info card (name, email, phone, link to customer profile), Shipping address card, Payment info card (method, transaction ID, amount), `OrderTimeline`
- [ ] `OrderTimeline` component: vertical timeline showing order lifecycle events — Created, Confirmed, Payment received, Processing, Shipped (with tracking #), Delivered; each event with timestamp and actor (system/admin name); data from `GET /admin/orders/{id}/timeline`
- [ ] `OrderStatusUpdater` component: dropdown button to change status; confirm dialog with optional note; `PUT /admin/orders/{id}/status` with `{ status, note }`; permission-gated to `orders.update`
- [ ] `RefundDialog` component: dialog showing order items with checkboxes for partial refund; refund amount input (auto-calculated from selected items); reason dropdown; full refund shortcut button; `POST /admin/orders/{id}/refund` with `{ items, amount, reason }`; blocks items already refunded
- [ ] Order filters: status multi-select (Pending, Confirmed, Processing, Shipped, Delivered, Cancelled), date range picker, source filter (Web/Mobile/POS), payment status filter; persist in URL query params

**Tests:**
- [ ] **Unit/Vitest:** Order total calculation with tax + shipping + discount
- [ ] **Unit/Vitest:** Partial refund amount calculation — select 2 of 4 items → verify refund = sum of selected
- [ ] **Component/RTL:** Render `OrderTable` with mock orders → verify filter by status shows correct subset
- [ ] **Component/RTL:** Render `OrderDetail` → verify all sections rendered with correct data
- [ ] **Component/RTL:** Render `OrderTimeline` with 4 events → verify chronological order and timestamps
- [ ] **Component/RTL:** Render `RefundDialog` → select items → verify refund amount updates → submit → verify API called
- [ ] **E2E/Playwright:** View order → update status to Shipped → add tracking number → verify timeline updated
- [ ] **E2E/Playwright:** Process refund — open order → issue partial refund → confirm → verify refund recorded

### Phase 5: Customer & User Management

- [ ] `CustomerTable` component: `DataTable` with columns — Name, Email, Phone, Total Orders (number), Total Spent (currency), Joined date, Last order date; search by name/email/phone; data from `GET /admin/customers`
- [ ] `CustomerDetail` page (`customers/[id]/page.tsx`): profile card (name, email, phone, joined date, avatar), stats cards (total orders, total spent, average order value), order history table (recent orders with status), addresses list (shipping addresses on file), notes section (admin notes about customer)
- [ ] `UserTable` component: DataTable for admin users — Name, Email, Role (badge), Last Login (relative time via `date-fns`), Status (Active/Inactive); search by name/email; data from `GET /admin/users`
- [ ] User detail page (`users/[id]/page.tsx`): profile info, `RoleSelector` dropdown to assign role, activity log; `PUT /admin/users/{id}` to update role; permission-gated to `users.update`
- [ ] `RoleManager` page (`roles/page.tsx`): DataTable listing roles — Name, Description, Users count, Actions; create/edit role → `RoleForm` with name, description, `PermissionMatrix`
- [ ] `PermissionMatrix` component: grid layout — rows = permission groups (Products, Orders, Inventory, CMS, Users, Roles, Settings, Reports), columns = actions (List, View, Create, Update, Delete); checkbox at each intersection; "Select All" per row and per column; visual indication of inherited vs. explicit permissions; data from `GET /admin/permissions/groups`

**Tests:**
- [ ] **Unit/Vitest:** Permission matrix — select all for "Products" group → verify all 5 action permissions checked
- [ ] **Component/RTL:** Render `CustomerDetail` with mock customer → verify stats cards show correct totals
- [ ] **Component/RTL:** Render `PermissionMatrix` with mock permissions → toggle a checkbox → verify updated
- [ ] **Component/RTL:** Render `RoleSelector` → change role → verify `PUT /admin/users/{id}` called
- [ ] **E2E/Playwright:** Create role → assign permissions → assign to user → login as that user → verify correct access
- [ ] **E2E/Playwright:** View customer detail → verify order history matches → click order → navigates to order detail

### Phase 6: Inventory Management

- [ ] `InventoryOverview` page (`inventory/page.tsx`): DataTable with columns — Product (name + thumbnail), Variant, Current Stock (color-coded: green >threshold, yellow ≤threshold, red =0), Low Stock Threshold, Actions (Adjust); summary cards at top: Total Products, In Stock, Low Stock, Out of Stock; filter by stock status; data from `GET /admin/inventory`
- [ ] `StockAdjustmentDialog` component: dialog to adjust stock for a product/variant; input for adjustment quantity (+/-); reason selector (Stock Received, Damaged, Customer Return, Inventory Count, Other) + notes; submit → `POST /admin/inventory/{id}/adjust` with `{ adjustment, reason, notes }`
- [ ] `StockMovementHistory` page (`inventory/movements/page.tsx`): DataTable showing all stock movements — Date, Product, Variant, Type (In/Out badge), Quantity (+/-), Reason, Adjusted By (admin name); filter by product, type, date range; data from `GET /admin/inventory/movements`
- [ ] `LowStockConfig` component: settings form for configuring default low stock threshold (global), per-product threshold override; email alert toggle; data from `GET /admin/settings/inventory`

**Tests:**
- [ ] **Unit/Vitest:** Stock status logic: stock=50, threshold=10 → "in_stock"; stock=8, threshold=10 → "low_stock"; stock=0 → "out_of_stock"
- [ ] **Component/RTL:** Render `InventoryOverview` → verify summary cards with correct counts → filter to "Low Stock" → verify table shows only low stock items
- [ ] **Component/RTL:** Render `StockAdjustmentDialog` → enter +20, reason "Stock Received" → submit → verify API called with correct payload
- [ ] **Component/RTL:** Render `StockMovementHistory` → verify movements listed in chronological order with correct type badges
- [ ] **E2E/Playwright:** Adjust stock → verify inventory table updated → verify movement recorded in history
- [ ] **E2E/Playwright:** View low stock items → click product → navigate to product edit page

### Phase 7: CMS Management

- [ ] `BannerManager` page (`cms/banners/page.tsx`): DataTable listing banners with columns — Thumbnail, Title, Position, Date Range, Target Apps (badges), Status (Active/Inactive), Actions; `BannerForm` dialog/page with fields: title, subtitle, desktop image upload, mobile image upload, link URL, link text, position selector (home_top, home_middle, category_top), target apps multi-select, date range picker, active toggle; `POST/PUT /admin/cms/banners`
- [ ] `SliderManager` page (`cms/sliders/page.tsx`): list of sliders with CRUD; edit page (`cms/sliders/[id]/page.tsx`) with `SliderItemForm` for each item: title, subtitle, image, mobile image, video URL, link, text position (left/center/right), overlay opacity; drag-to-reorder items via `@dnd-kit/sortable`; slider settings: autoplay toggle, speed, position; `POST/PUT /admin/cms/sliders`
- [ ] `PageBuilder` page (`cms/pages/[id]/page.tsx`): drag-and-drop block editor using `@dnd-kit`; left panel: block type palette (Hero, Text, Image, Video, Product Grid, CTA, Newsletter, Testimonials, Features, Custom HTML); center: visual canvas with block previews; right panel: block settings form (specific to block type); `RichTextEditor` using TipTap for text blocks; `POST/PUT /admin/cms/pages`
- [ ] `LandingPageEditor` page (`cms/landing/page.tsx`): specialized `PageBuilder` instance for the homepage; live preview toggle (desktop/mobile); publish/draft toggle with version history; `POST/PUT /admin/cms/landing`
- [ ] `MediaLibrary` page (`cms/media/page.tsx`): grid of uploaded media files with thumbnail, filename, size, type, used-in count; upload button (drag-and-drop or file picker); delete with usage warning; search/filter by type (image, video, document); `GET /admin/media`, `POST /admin/media`, `DELETE /admin/media/{id}`
- [ ] `RichTextEditor` component: TipTap editor with toolbar (bold, italic, underline, headings, lists, link, image embed, code block, blockquote); output HTML; used in product descriptions, CMS page text blocks, banner subtitles

**Tests:**
- [ ] **Unit/Vitest:** Block type registry — all 10 block types registered with correct default props
- [ ] **Component/RTL:** Render `BannerForm`, fill fields, toggle active → submit → verify API payload includes all fields
- [ ] **Component/RTL:** Render `PageBuilder` with 3 blocks → drag block 3 to position 1 → verify order updated
- [ ] **Component/RTL:** Render `MediaLibrary` with 10 items → filter by "image" → verify only images shown
- [ ] **Component/RTL:** Render `RichTextEditor`, type text, apply bold → verify HTML output contains `<strong>`
- [ ] **E2E/Playwright:** Create banner → preview on frontend → deactivate → verify not shown on frontend
- [ ] **E2E/Playwright:** Build CMS page with Hero + Text + Product Grid blocks → publish → verify renders on frontend
- [ ] **E2E/Playwright:** Upload media → use in banner → try delete → verify warning about usage shown

### Phase 8: Reports & Analytics

- [ ] `SalesReport` page (`reports/sales/page.tsx`): `DateRangePicker` at top (presets: Today, Yesterday, Last 7/30/90 days, This Year, Custom); Recharts `AreaChart` for daily sales trend; summary cards (Total Sales, Total Orders, Average Order Value, Total Refunds); breakdown table by payment method (Cash/Card/COD) and by source (Web/Mobile/POS); data from `GET /admin/reports/sales?from=&to=`
- [ ] `RevenueBreakdown` component: Recharts `PieChart` showing revenue by category; `BarChart` comparing periods; net revenue (gross - refunds - discounts); export to CSV button
- [ ] `ProductPerformance` page (`reports/products/page.tsx`): DataTable with columns — Product name, Views, Add-to-cart count, Orders, Revenue, Conversion rate (views → orders %); sortable by any column; date range filter; top/bottom performers toggle; data from `GET /admin/reports/products`
- [ ] `CustomerInsights` page (`reports/customers/page.tsx`): new vs returning customer chart; customer lifetime value distribution; top customers by spend; acquisition source breakdown; date range filter; data from `GET /admin/reports/customers`
- [ ] `DateRangePicker` component: calendar-based range picker using shadcn Calendar; preset buttons (Today, Last 7 days, etc.); custom range with start/end inputs; stores dates in URL params for shareable reports
- [ ] Export functionality: "Export CSV" and "Export PDF" buttons on all report pages; CSV via client-side generation (`papaparse`); PDF via `jsPDF` with basic table layout; includes date range and filters applied

**Tests:**
- [ ] **Unit/Vitest:** Date range presets: "Last 7 days" → correct from/to dates; "This Year" → Jan 1 to today
- [ ] **Unit/Vitest:** Conversion rate calculation: 1000 views, 50 orders → 5.0%
- [ ] **Unit/Vitest:** CSV generation — pass mock data → verify correct CSV string output with headers
- [ ] **Component/RTL:** Render `SalesReport` with mock data → verify chart renders, summary cards show correct totals
- [ ] **Component/RTL:** Render `DateRangePicker`, select "Last 30 Days" → verify from/to dates in URL params
- [ ] **Component/RTL:** Render `ProductPerformance` table → sort by Revenue desc → verify top product first
- [ ] **E2E/Playwright:** View sales report → change date range → verify chart and numbers update → export CSV → verify file downloaded
- [ ] **E2E/Playwright:** Product performance → filter last 30 days → sort by conversion rate → verify data makes sense

### Phase 9: Settings & Theme Management

- [ ] `GeneralSettingsForm` (`settings/page.tsx`): React Hook Form for store-wide settings — store name, email, phone, address, default locale, timezone, base currency; Zod validation; `GET/PUT /admin/settings/general`
- [ ] `PaymentSettingsForm` (`settings/payment/page.tsx`): Stripe configuration (public key, secret key with masked display, webhook secret), enabled toggle; Cash on Delivery enabled toggle with description field; test mode toggle; `GET/PUT /admin/settings/payment`
- [ ] `ShippingZoneManager` (`settings/shipping/page.tsx`): list of shipping zones; each zone has name, countries (multi-select), shipping rates; `ShippingZoneForm` dialog for create/edit zone; `ShippingRateForm` for adding rates to a zone (Flat Rate / Free above amount / Weight-based tiers); `GET/POST/PUT/DELETE /admin/shipping/zones`
- [ ] `TaxRuleManager` (`settings/tax/page.tsx`): DataTable of tax rules with columns — Name, Rate (%), Region, Status; `TaxRuleForm` dialog for CRUD; tax-inclusive toggle; `GET/POST/PUT/DELETE /admin/settings/tax-rules`
- [ ] `NotificationSettings` (`settings/notifications/page.tsx`): toggle switches for email notifications (order confirmation, order shipped, low stock alert, new review, new customer registration); push notification toggle; admin notification preferences; `GET/PUT /admin/settings/notifications`
- [ ] `ThemeEditor` page (`theme/page.tsx`): `ColorPicker` components for all theme colors (primary, secondary, accent, background, surface, text, border, status colors); font family selector (Google Fonts list from API); `borderRadius` slider (0-24px); `ThemePreview` panel showing live sample UI elements; `AppSelector` to choose which app (All, Web, Mobile, POS, Dashboard); reset to defaults button; `GET/PUT /admin/settings/theme`
- [ ] `MetadataForm` page (`theme/metadata/page.tsx`): per-app metadata — app name, short name, description, tagline; `IconUploader` for favicon (16×16, 32×32), icon-192, icon-512, apple-touch-icon; OG image upload; theme color, background color; Google Analytics ID, Facebook Pixel ID; social links (Facebook, Instagram, Twitter, TikTok, WhatsApp); custom head/body scripts; `GET/PUT /admin/settings/metadata/{app}`

**Tests:**
- [ ] **Unit/Vitest:** Settings Zod validation — valid settings pass; empty store name fails; invalid email fails
- [ ] **Unit/Vitest:** Shipping rate calculation — flat rate $5; free above $50 (total $60 → $0, total $30 → $5); weight-based tiers
- [ ] **Component/RTL:** Render `GeneralSettingsForm` with mock data → edit store name → submit → verify PUT called with new name
- [ ] **Component/RTL:** Render `ThemeEditor` → change primary color → verify preview updates in real-time
- [ ] **Component/RTL:** Render `ShippingZoneManager` → add zone → add flat rate → verify displayed in list
- [ ] **Component/RTL:** Render `MetadataForm` → upload favicon → verify preview shows uploaded image
- [ ] **E2E/Playwright:** Change theme colors → save → reload → verify colors persisted
- [ ] **E2E/Playwright:** Configure shipping zone → add rate → create order on frontend → verify shipping calculated correctly
- [ ] **E2E/Playwright:** Update store name in settings → verify reflected in frontend footer

### Phase 10: Real-Time Features & Polish

- [ ] WebSocket integration: `WebSocketProvider` using Laravel Echo client connecting to Reverb at `WS_URL`; private channel `dashboard.admin` authentication via JWT; reconnect on disconnect with exponential backoff
- [ ] `NotificationBell` component: icon button in TopBar with unread count badge; dropdown panel showing recent notifications (OrderCreated, LowStockAlert, NewReview, NewCustomer); mark as read on click; mark all read button; click notification → navigate to relevant page; data from `GET /admin/notifications` + real-time via `Notification` channel event
- [ ] `LiveActivityFeed` component: real-time feed on dashboard home; listen for events on `dashboard.admin` channel; render event type icon + message + relative timestamp; auto-scroll with "pause on hover"; max 50 items in buffer; animated entry (fade in from top)
- [ ] Accessibility audit: all interactive elements have `aria-label`/`aria-description`; keyboard navigation through sidebar (arrow keys), data tables (Tab + Enter), dialogs (Esc to close, focus trap); color contrast ≥ 4.5:1 in both light and dark mode; screen reader testing with VoiceOver
- [ ] Dark mode polish: verify all pages render correctly in dark mode; borders, shadows, hover states, chart colors, status badges, empty states all adapt; `next-themes` `ThemeToggle` in TopBar with system/light/dark options
- [ ] Responsive testing: verify all pages at breakpoints 1920px (desktop), 1366px (laptop), 1024px (tablet landscape), 768px (tablet portrait); sidebar collapses to icon-only below 1024px; data tables scroll horizontally below 768px
- [ ] Loading states: `Skeleton` patterns for every page — `DashboardSkeleton`, `ProductTableSkeleton`, `OrderDetailSkeleton`, `ReportChartSkeleton`; match exact layout of loaded state; shown during initial load and React suspense boundaries
- [ ] Error states: `ErrorBoundary` per route segment; error page with message + retry button; API error toasts with action button; form validation errors inline with red borders + error text
- [ ] Empty states: `EmptyState` component with illustration, title, description, action button; used for empty product list ("No products yet. Create your first product."), empty orders, empty media library, etc.
- [ ] Performance optimization: route-based code splitting (dynamic imports); image optimization via `next/image`; `useMemo`/`useCallback` for expensive table renderers; React Query `staleTime` tuning; bundle analysis with `@next/bundle-analyzer`

**Tests:**
- [ ] **Unit/Vitest:** Notification data transformation — API response → notification list items with correct icons and messages
- [ ] **Component/RTL:** Render `NotificationBell` with 3 unread → verify badge shows "3"; click → dropdown opens; click notification → verify navigation
- [ ] **Component/RTL:** Render each skeleton component → verify correct number of skeleton elements matching real layout
- [ ] **Component/RTL:** Render `EmptyState` with props → verify illustration, title, description, action button visible
- [ ] **Accessibility/axe:** Run axe-core on dashboard home, product list, order detail, settings page → zero violations
- [ ] **Accessibility/axe:** Keyboard-only navigation through entire sidebar → verify all items reachable and focusable
- [ ] **E2E/Playwright:** Receive real-time order notification → bell badge increments → click → dropdown shows new notification → click → navigates to order
- [ ] **Visual regression:** Screenshot all major pages in light mode + dark mode at 1920×1080

### Phase 11: Feature Toggles & Localization

- [ ] `FeatureToggleManager` page (`settings/features/page.tsx`): grouped card layout — each group (Commerce, Engagement, Payment, POS, Infrastructure) as a section with heading; each toggle card shows: name, description, target apps badges, `Switch` component; search/filter input at top; `GET /admin/features`; toggle via `PATCH /admin/features/{id}` with optimistic UI update using TanStack Query `onMutate`/`onError` rollback
- [ ] Feature toggle search: `SearchInput` at top filters toggles by name/description across all groups; empty state if no matches; debounced 300ms
- [ ] WebSocket listener for `FeatureToggleUpdated` event: when another admin changes a toggle, invalidate `['features']` query → UI refreshes instantly; show toast "Feature '{name}' was {enabled/disabled} by {admin}"
- [ ] Install and configure `next-intl`: add package; create `i18n/request.ts` with `getRequestConfig`; `middleware.ts` locale detection (cookie → header → default); wrap `app/layout.tsx` in `NextIntlClientProvider`; create `messages/en.json` and `messages/ar.json` with all dashboard keys (as defined in Localization section above)
- [ ] `LanguageSwitcher` component in TopBar: button showing current locale code (EN/AR); click toggles; persist to cookie + `localStorage`; applies immediately without full page reload using `useRouter().replace()`
- [ ] RTL layout support: `dir="rtl"` on `<html>` when `locale === 'ar'`; sidebar flips to right side; table text alignment flips; form labels align right; breadcrumbs reverse; all padding/margin use logical properties (`ms-*`/`me-*`/`ps-*`/`pe-*`)
- [ ] `TranslationEditor` page (`settings/localization/page.tsx`): entity type selector (Product, Category, Page, Banner); entity search/select; side-by-side EN|AR fields for all translatable fields (name, description, meta_title, meta_description); save → `PUT /admin/translations/{type}/{id}`; progress indicator (X% translated)
- [ ] Bulk translation import/export: export all translations for an entity type to CSV; import CSV with translations; validation + preview before apply; `GET/POST /admin/translations/export|import`
- [ ] Localize all dashboard surfaces: every label, button, table header, dialog title, toast message, placeholder, empty state uses `t('key')` — no hardcoded English strings; verified by ESLint `no-raw-text` rule

**Tests:**
- [ ] **Unit/Vitest:** Feature toggle optimistic update — toggle fires, UI updates immediately, on error reverts to previous state
- [ ] **Unit/Vitest:** Translation progress calculation — 8 of 10 fields translated → 80%
- [ ] **Component/RTL:** Render `FeatureToggleManager` with mock toggles → search "barcode" → verify only barcode toggle visible
- [ ] **Component/RTL:** Render `FeatureToggleManager` → toggle switch → verify optimistic update + API call
- [ ] **Component/RTL:** Render `TranslationEditor` for product → verify EN and AR fields side by side → edit AR name → save → verify API called
- [ ] **Component/RTL:** Render layout in AR locale → verify sidebar on right, text aligned right, breadcrumbs reversed
- [ ] **E2E/Playwright:** Switch locale to AR → verify all labels in Arabic → sidebar on right → switch back to EN → verify restored
- [ ] **E2E/Playwright:** Toggle feature → WebSocket simulated → another admin sees updated state
- [ ] **i18n completeness:** Automated test that all keys in `en.json` exist in `ar.json` and vice versa; no missing translations

### Phase 12: Currency Management

- [ ] `CurrencyList` component (`settings/currencies/page.tsx`, Currencies tab): DataTable with columns — Code, Name, Name (AR), Symbol, Decimal Digits, Position, Is Base (star icon), Active (toggle switch); create/edit currency → `CurrencyForm` dialog with all fields from Currency CRUD spec; delete with confirmation (block if currency has existing rates); `GET/POST/PUT/DELETE /admin/currencies`
- [ ] `ExchangeRateEditor` component (Rates tab): DataTable of currency pairs — Base, Target, Rate, Buy Rate, Sell Rate, Source (badge), Source Name, Valid Until, Last Updated (with stale warning if >24h in red), Priority, Actions (Edit/Delete); inline quick-edit for rate value; `ExchangeRateForm` dialog for full edit: rate, buy rate, sell rate, source dropdown (Manual/Central Bank/Open Market/API), source name, valid until date; `GET/POST/PUT/DELETE /admin/currencies/rates`
- [ ] Multiple rate sources per pair: a pair like USD/SYR can have multiple entries (Central Bank rate + Open Market rate); priority field determines which is used for conversions by default; visual side-by-side comparison for SYR rates
- [ ] Buy/sell spread visualization: for each pair, show buy rate, mid-market rate, sell rate in a horizontal bar chart; spread percentage calculated and displayed
- [ ] `RateHistoryChart` component (History tab): Recharts `LineChart` showing rate over time; currency pair selector dropdown; period selector (7d, 30d, 90d, 1y); buy/sell rate band (shaded area between buy and sell); hover tooltip with date + rates; min/max/average stats below chart; source filter to overlay central bank vs. market lines; export data to CSV; data from `GET /admin/currencies/rates/history?pair=USD_SYR&period=30d`
- [ ] `CurrencyConverter` widget (Converter tab): from currency selector + amount input → to currency selector + converted result; source toggle for SYR (Central Bank vs. Open Market); live calculation using `GET /currencies/convert`; swap button (↔); shows rate used, buy rate, sell rate, source name
- [ ] `ConversionAuditLog` component (Conversion Log tab): DataTable with columns — Date, Order # (linked), From (currency + amount), To (currency + amount), Rate Used, Source, Type (order/display/report/pos); date range filter, source filter, type filter; data from `GET /admin/currencies/conversions`
- [ ] "Sync from API" button: for supported pairs (EUR, SAR, AED, TRY vs. USD), fetch latest rate from external API → save; loading state while syncing; success/error toast; `POST /admin/currencies/rates/sync`
- [ ] Stale rate warning: rates not updated in >24h show amber warning badge; >72h show red critical badge; `RateIndicator` component used in header
- [ ] `ExchangeRateUpdated` WebSocket listener: when any rate changes → invalidate `['currencies', 'rates']` query → table refreshes; toast notification "Exchange rate USD/SYR updated to 14,500"

**Tests:**
- [ ] **Unit/Vitest:** Currency validation — duplicate code rejected; base currency can't be deleted; decimal digits 0-4 range
- [ ] **Unit/Vitest:** Buy/sell spread calculation — buy=14400, sell=14600, mid=14500 → spread=1.38%
- [ ] **Unit/Vitest:** Stale rate detection — lastUpdated 2h ago → fresh (green); 25h ago → stale (amber); 73h ago → critical (red)
- [ ] **Component/RTL:** Render `CurrencyList` → click Add → fill form → save → verify new currency in table
- [ ] **Component/RTL:** Render `ExchangeRateEditor` → inline edit rate → verify `PUT` called with new value
- [ ] **Component/RTL:** Render `RateHistoryChart` with mock data → select 30d → verify chart renders with correct data points
- [ ] **Component/RTL:** Render `CurrencyConverter` → enter 100 USD → verify SYR result displayed; toggle source → verify rate changes
- [ ] **Component/RTL:** Render `ConversionAuditLog` → filter by "order" type → verify only order conversions shown
- [ ] **E2E/Playwright:** Full currency lifecycle — create SYR → add USD/SYR rate → verify in converter → update rate → verify history chart shows both points
- [ ] **E2E/Playwright:** Sync rates from API → verify new rate saved → verify stale warning cleared
