# Call Me — Mobile App (call_me_app_mobile)

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Tech Stack](#tech-stack)
3. [Architecture](#architecture)
4. [Project Structure](#project-structure)
5. [Screens & Navigation](#screens--navigation)
6. [BLoC State Management](#bloc-state-management)
7. [API Integration](#api-integration)
8. [Push Notifications (FCM)](#push-notifications-fcm)
9. [Offline Caching](#offline-caching)
10. [Maps Integration](#maps-integration)
11. [OTA Updates (Shorebird)](#ota-updates-shorebird)
12. [Dynamic Theming](#dynamic-theming)
13. [Localization (AR/EN)](#localization-aren)
14. [Feature Toggles](#feature-toggles)
15. [Currency Support](#currency-support)
16. [Deep Linking & App Links](#deep-linking--app-links)
17. [Implementation Tasks](#implementation-tasks)

---

## Overview

The **call_me_app_mobile** is a Flutter mobile application providing the same shopping experience as the web store, optimized for iOS and Android. It uses the BLoC pattern for state management, Firebase Cloud Messaging for push notifications, and Shorebird for over-the-air updates.

**Key Features:**
- Full e-commerce shopping experience (browse, search, cart, checkout)
- Push notifications for order updates, promotions
- Offline product browsing
- Barcode scanning for in-store price checking
- Map-based store locator and delivery tracking
- Dynamic theming synced from dashboard
- OTA updates via Shorebird (no App Store resubmission)
- Deep linking support
- Biometric authentication

---

## Tech Stack

| Technology | Version | Purpose |
|-----------|---------|---------|
| Flutter | 3.x (latest) | Cross-platform framework |
| Dart | 3.x | Language |
| flutter_bloc | ^8.0 | BLoC state management |
| bloc | ^8.0 | BLoC core |
| equatable | ^2.0 | Value equality for events/states |
| dio | ^5.0 | HTTP client |
| retrofit | ^4.0 | Type-safe API layer |
| freezed | ^2.0 | Immutable data classes |
| json_serializable | ^6.0 | JSON serialization |
| go_router | ^14.0 | Declarative routing |
| get_it | ^7.0 | Dependency injection |
| injectable | ^2.0 | DI code generation |
| hive | ^2.0 | Lightweight local DB |
| cached_network_image | ^3.0 | Image caching |
| firebase_messaging | Latest | FCM push notifications |
| firebase_core | Latest | Firebase setup |
| flutter_local_notifications | Latest | Local notifications |
| flutter_stripe | Latest | Stripe payments |
| google_maps_flutter | Latest | Google Maps |
| flutter_map | Latest | OpenStreetMap (Leaflet) |
| geolocator | Latest | GPS location |
| mobile_scanner | Latest | Barcode scanning |
| flutter_secure_storage | Latest | Secure token storage |
| local_auth | Latest | Biometric auth |
| connectivity_plus | Latest | Network status |
| shimmer | Latest | Loading skeletons |
| flutter_svg | Latest | SVG support |
| url_launcher | Latest | External links |
| share_plus | Latest | Share products |
| image_picker | Latest | Camera/gallery |
| shorebird_code_push | Latest | OTA updates |
| intl | Latest | i18n & date formatting |
| web_socket_channel | Latest | WebSocket for Reverb |
| app_links | Latest | Android App Links verification |
| uni_links | Latest | Deep link handling (fallback) |
| firebase_dynamic_links | Latest | Firebase Dynamic Links (optional) |

---

## Architecture

### Clean Architecture Layers

```
┌─────────────────────────────────────┐
│         Presentation Layer          │
│  (Screens, Widgets, BLoCs)          │
├─────────────────────────────────────┤
│          Domain Layer               │
│  (Entities, Repositories*, UseCases)│
├─────────────────────────────────────┤
│           Data Layer                │
│  (Models, API, Local Storage)       │
└─────────────────────────────────────┘

* Repository interfaces in domain, implementations in data
```

### BLoC Architecture Flow

```
UI Event → BLoC → Repository → DataSource → API/Cache
                                    ↓
UI State ← BLoC ← Repository ← DataSource ← Response
```

---

## Project Structure

```
call_me_app_mobile/
├── lib/
│   ├── main.dart
│   ├── app.dart                              # MaterialApp setup
│   ├── injection.dart                        # GetIt/Injectable config
│   ├── router.dart                           # GoRouter config
│   │
│   ├── core/
│   │   ├── constants/
│   │   │   ├── api_constants.dart            # Base URL, endpoints
│   │   │   ├── app_constants.dart            # App-wide constants
│   │   │   ├── storage_keys.dart             # Hive box keys
│   │   │   └── asset_paths.dart              # Asset paths
│   │   ├── error/
│   │   │   ├── exceptions.dart               # Custom exceptions
│   │   │   ├── failures.dart                 # Failure classes
│   │   │   └── error_handler.dart            # Global error handling
│   │   ├── network/
│   │   │   ├── dio_client.dart               # Dio setup + interceptors
│   │   │   ├── api_interceptor.dart          # Auth token injection
│   │   │   ├── error_interceptor.dart        # Error transformation
│   │   │   ├── connectivity_service.dart     # Network check
│   │   │   └── websocket_service.dart        # Reverb WebSocket
│   │   ├── theme/
│   │   │   ├── app_theme.dart                # ThemeData builder
│   │   │   ├── app_colors.dart               # Color constants
│   │   │   ├── app_typography.dart           # Text styles
│   │   │   ├── dynamic_theme.dart            # Remote theme loader
│   │   │   └── theme_extensions.dart         # Custom ThemeExtension
│   │   ├── utils/
│   │   │   ├── formatters.dart               # Currency, date formatting
│   │   │   ├── validators.dart               # Form validators
│   │   │   ├── extensions.dart               # Dart extensions
│   │   │   └── debouncer.dart                # Search debounce
│   │   └── widgets/
│   │       ├── app_scaffold.dart             # Common scaffold
│   │       ├── app_button.dart               # Styled buttons
│   │       ├── app_text_field.dart           # Styled inputs
│   │       ├── loading_overlay.dart          # Loading indicator
│   │       ├── error_widget.dart             # Error display
│   │       ├── empty_widget.dart             # Empty state
│   │       ├── shimmer_loading.dart          # Skeleton loading
│   │       ├── cached_image.dart             # Cached network image
│   │       ├── price_text.dart               # Formatted price
│   │       ├── badge_widget.dart             # Count badge
│   │       ├── star_rating.dart              # Rating display
│   │       └── connection_banner.dart        # Offline banner
│   │
│   ├── features/
│   │   ├── auth/
│   │   │   ├── data/
│   │   │   │   ├── datasources/
│   │   │   │   │   ├── auth_remote_datasource.dart
│   │   │   │   │   └── auth_local_datasource.dart
│   │   │   │   ├── models/
│   │   │   │   │   ├── user_model.dart
│   │   │   │   │   ├── token_model.dart
│   │   │   │   │   └── user_model.g.dart
│   │   │   │   └── repositories/
│   │   │   │       └── auth_repository_impl.dart
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   └── user.dart
│   │   │   │   ├── repositories/
│   │   │   │   │   └── auth_repository.dart
│   │   │   │   └── usecases/
│   │   │   │       ├── login.dart
│   │   │   │       ├── register.dart
│   │   │   │       ├── logout.dart
│   │   │   │       ├── refresh_token.dart
│   │   │   │       └── biometric_auth.dart
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── auth_bloc.dart
│   │   │       │   ├── auth_event.dart
│   │   │       │   └── auth_state.dart
│   │   │       ├── screens/
│   │   │       │   ├── login_screen.dart
│   │   │       │   ├── register_screen.dart
│   │   │       │   ├── forgot_password_screen.dart
│   │   │       │   └── otp_verification_screen.dart
│   │   │       └── widgets/
│   │   │           ├── login_form.dart
│   │   │           ├── register_form.dart
│   │   │           └── social_login_buttons.dart
│   │   │
│   │   ├── home/
│   │   │   ├── data/
│   │   │   │   ├── datasources/
│   │   │   │   │   └── home_remote_datasource.dart
│   │   │   │   ├── models/
│   │   │   │   │   ├── banner_model.dart
│   │   │   │   │   └── slider_model.dart
│   │   │   │   └── repositories/
│   │   │   │       └── home_repository_impl.dart
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── banner.dart
│   │   │   │   │   └── slider.dart
│   │   │   │   ├── repositories/
│   │   │   │   │   └── home_repository.dart
│   │   │   │   └── usecases/
│   │   │   │       ├── get_banners.dart
│   │   │   │       ├── get_sliders.dart
│   │   │   │       └── get_featured_products.dart
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── home_bloc.dart
│   │   │       │   ├── home_event.dart
│   │   │       │   └── home_state.dart
│   │   │       ├── screens/
│   │   │       │   └── home_screen.dart
│   │   │       └── widgets/
│   │   │           ├── slider_widget.dart
│   │   │           ├── banner_widget.dart
│   │   │           ├── category_grid.dart
│   │   │           ├── featured_products.dart
│   │   │           ├── new_arrivals.dart
│   │   │           ├── deals_section.dart
│   │   │           └── brand_row.dart
│   │   │
│   │   ├── products/
│   │   │   ├── data/
│   │   │   │   ├── datasources/
│   │   │   │   │   ├── product_remote_datasource.dart
│   │   │   │   │   └── product_local_datasource.dart
│   │   │   │   ├── models/
│   │   │   │   │   ├── product_model.dart
│   │   │   │   │   ├── variant_model.dart
│   │   │   │   │   ├── category_model.dart
│   │   │   │   │   └── brand_model.dart
│   │   │   │   └── repositories/
│   │   │   │       └── product_repository_impl.dart
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── product.dart
│   │   │   │   │   ├── variant.dart
│   │   │   │   │   ├── category.dart
│   │   │   │   │   └── brand.dart
│   │   │   │   ├── repositories/
│   │   │   │   │   └── product_repository.dart
│   │   │   │   └── usecases/
│   │   │   │       ├── get_products.dart
│   │   │   │       ├── get_product_detail.dart
│   │   │   │       ├── search_products.dart
│   │   │   │       └── get_categories.dart
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── product_list_bloc.dart
│   │   │       │   ├── product_list_event.dart
│   │   │       │   ├── product_list_state.dart
│   │   │       │   ├── product_detail_bloc.dart
│   │   │       │   ├── product_detail_event.dart
│   │   │       │   ├── product_detail_state.dart
│   │   │       │   ├── search_bloc.dart
│   │   │       │   ├── search_event.dart
│   │   │       │   └── search_state.dart
│   │   │       ├── screens/
│   │   │       │   ├── product_list_screen.dart
│   │   │       │   ├── product_detail_screen.dart
│   │   │       │   ├── category_screen.dart
│   │   │       │   ├── brand_screen.dart
│   │   │       │   ├── search_screen.dart
│   │   │       │   └── barcode_scan_screen.dart
│   │   │       └── widgets/
│   │   │           ├── product_card.dart
│   │   │           ├── product_grid.dart
│   │   │           ├── product_image_gallery.dart
│   │   │           ├── variant_selector.dart
│   │   │           ├── specification_table.dart
│   │   │           ├── review_section.dart
│   │   │           ├── related_products.dart
│   │   │           ├── filter_drawer.dart
│   │   │           ├── sort_options.dart
│   │   │           └── search_suggestions.dart
│   │   │
│   │   ├── cart/
│   │   │   ├── data/
│   │   │   │   ├── datasources/
│   │   │   │   │   └── cart_remote_datasource.dart
│   │   │   │   ├── models/
│   │   │   │   │   ├── cart_model.dart
│   │   │   │   │   └── cart_item_model.dart
│   │   │   │   └── repositories/
│   │   │   │       └── cart_repository_impl.dart
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── cart.dart
│   │   │   │   │   └── cart_item.dart
│   │   │   │   ├── repositories/
│   │   │   │   │   └── cart_repository.dart
│   │   │   │   └── usecases/
│   │   │   │       ├── get_cart.dart
│   │   │   │       ├── add_to_cart.dart
│   │   │   │       ├── update_cart_item.dart
│   │   │   │       ├── remove_from_cart.dart
│   │   │   │       └── apply_coupon.dart
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── cart_bloc.dart
│   │   │       │   ├── cart_event.dart
│   │   │       │   └── cart_state.dart
│   │   │       ├── screens/
│   │   │       │   └── cart_screen.dart
│   │   │       └── widgets/
│   │   │           ├── cart_item_tile.dart
│   │   │           ├── cart_summary.dart
│   │   │           ├── coupon_input.dart
│   │   │           └── empty_cart.dart
│   │   │
│   │   ├── checkout/
│   │   │   ├── data/
│   │   │   │   ├── datasources/
│   │   │   │   │   └── checkout_remote_datasource.dart
│   │   │   │   ├── models/
│   │   │   │   │   ├── order_model.dart
│   │   │   │   │   └── address_model.dart
│   │   │   │   └── repositories/
│   │   │   │       └── checkout_repository_impl.dart
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   ├── order.dart
│   │   │   │   │   └── address.dart
│   │   │   │   ├── repositories/
│   │   │   │   │   └── checkout_repository.dart
│   │   │   │   └── usecases/
│   │   │   │       ├── create_order.dart
│   │   │   │       ├── process_payment.dart
│   │   │   │       └── get_shipping_rates.dart
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── checkout_bloc.dart
│   │   │       │   ├── checkout_event.dart
│   │   │       │   └── checkout_state.dart
│   │   │       ├── screens/
│   │   │       │   ├── checkout_screen.dart
│   │   │       │   ├── address_screen.dart
│   │   │       │   ├── payment_screen.dart
│   │   │       │   └── order_confirmation_screen.dart
│   │   │       └── widgets/
│   │   │           ├── address_form.dart
│   │   │           ├── address_selector.dart
│   │   │           ├── shipping_method_selector.dart
│   │   │           ├── payment_method_selector.dart
│   │   │           ├── order_summary.dart
│   │   │           └── map_picker.dart
│   │   │
│   │   ├── orders/
│   │   │   ├── data/
│   │   │   │   ├── datasources/
│   │   │   │   │   └── order_remote_datasource.dart
│   │   │   │   ├── models/
│   │   │   │   │   └── order_model.dart
│   │   │   │   └── repositories/
│   │   │   │       └── order_repository_impl.dart
│   │   │   ├── domain/
│   │   │   │   ├── entities/
│   │   │   │   │   └── order.dart
│   │   │   │   ├── repositories/
│   │   │   │   │   └── order_repository.dart
│   │   │   │   └── usecases/
│   │   │   │       ├── get_orders.dart
│   │   │   │       ├── get_order_detail.dart
│   │   │   │       └── track_order.dart
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── orders_bloc.dart
│   │   │       │   ├── orders_event.dart
│   │   │       │   └── orders_state.dart
│   │   │       ├── screens/
│   │   │       │   ├── orders_screen.dart
│   │   │       │   ├── order_detail_screen.dart
│   │   │       │   └── order_tracking_screen.dart
│   │   │       └── widgets/
│   │   │           ├── order_card.dart
│   │   │           ├── order_timeline.dart
│   │   │           ├── delivery_map.dart
│   │   │           └── order_status_badge.dart
│   │   │
│   │   ├── wishlist/
│   │   │   ├── data/ ...
│   │   │   ├── domain/ ...
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── wishlist_bloc.dart
│   │   │       │   ├── wishlist_event.dart
│   │   │       │   └── wishlist_state.dart
│   │   │       ├── screens/
│   │   │       │   └── wishlist_screen.dart
│   │   │       └── widgets/
│   │   │           └── wishlist_item_tile.dart
│   │   │
│   │   ├── profile/
│   │   │   ├── data/ ...
│   │   │   ├── domain/ ...
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── profile_bloc.dart
│   │   │       │   ├── profile_event.dart
│   │   │       │   └── profile_state.dart
│   │   │       ├── screens/
│   │   │       │   ├── profile_screen.dart
│   │   │       │   ├── edit_profile_screen.dart
│   │   │       │   ├── addresses_screen.dart
│   │   │       │   ├── address_form_screen.dart
│   │   │       │   └── settings_screen.dart
│   │   │       └── widgets/
│   │   │           ├── profile_header.dart
│   │   │           ├── menu_item.dart
│   │   │           └── address_card.dart
│   │   │
│   │   ├── notifications/
│   │   │   ├── data/ ...
│   │   │   ├── domain/ ...
│   │   │   └── presentation/
│   │   │       ├── bloc/
│   │   │       │   ├── notification_bloc.dart
│   │   │       │   ├── notification_event.dart
│   │   │       │   └── notification_state.dart
│   │   │       ├── screens/
│   │   │       │   └── notifications_screen.dart
│   │   │       └── widgets/
│   │   │           └── notification_tile.dart
│   │   │
│   │   └── reviews/
│   │       ├── data/ ...
│   │       ├── domain/ ...
│   │       └── presentation/
│   │           ├── bloc/
│   │           │   ├── review_bloc.dart
│   │           │   ├── review_event.dart
│   │           │   └── review_state.dart
│   │           ├── screens/
│   │           │   └── write_review_screen.dart
│   │           └── widgets/
│   │               ├── review_card.dart
│   │               └── rating_input.dart
│   │
│   └── l10n/                                  # Localization
│       ├── app_en.arb
│       └── app_ar.arb
│
├── assets/
│   ├── images/
│   │   ├── logo.png
│   │   ├── logo_dark.png
│   │   ├── splash.png
│   │   └── placeholder.png
│   ├── icons/
│   │   ├── categories/
│   │   └── payment/
│   ├── fonts/
│   └── animations/
│       ├── loading.json                       # Lottie
│       ├── success.json
│       ├── empty_cart.json
│       └── no_internet.json
│
├── test/
│   ├── unit/
│   │   ├── blocs/
│   │   ├── repositories/
│   │   └── usecases/
│   ├── widget/
│   │   ├── screens/
│   │   └── widgets/
│   └── integration/
│       └── ...
│
├── android/
├── ios/
├── pubspec.yaml
└── analysis_options.yaml
```

---

## Screens & Navigation

### Navigation Structure

```
BottomNavBar:
├── Home (🏠)
├── Categories (📂)
├── Cart (🛒) [badge count]
├── Wishlist (❤️)
└── Profile (👤)
```

### Screen List

| Screen | Route | Auth Required | Description |
|--------|-------|:------------:|-------------|
| Splash | `/` | No | App loading + theme fetch |
| Onboarding | `/onboarding` | No | First-run tutorial (3 slides) |
| Login | `/login` | No | Email/password + social login |
| Register | `/register` | No | Registration form |
| Forgot Password | `/forgot-password` | No | Password reset |
| OTP Verify | `/verify-otp` | No | Email/phone verification |
| Home | `/home` | No | Sliders, banners, featured, deals |
| Categories | `/categories` | No | Category grid/list |
| Category Products | `/categories/:id` | No | Products in category |
| Brand Products | `/brands/:id` | No | Products by brand |
| Collection | `/collections/:id` | No | Collection products |
| Product List | `/products` | No | All products + filters |
| Product Detail | `/products/:id` | No | Full product page |
| Search | `/search` | No | Search with suggestions |
| Barcode Scanner | `/scan` | No | Scan barcode → product |
| Cart | `/cart` | Yes | Cart items + summary |
| Checkout | `/checkout` | Yes | Address → Shipping → Payment |
| Address Select | `/checkout/address` | Yes | Select/add address |
| Address Form | `/checkout/address/new` | Yes | Add new address |
| Map Picker | `/checkout/address/map` | Yes | Pick location on map |
| Payment | `/checkout/payment` | Yes | Payment method selection |
| Order Confirm | `/order-confirm/:id` | Yes | Success + order summary |
| Orders | `/orders` | Yes | Order history |
| Order Detail | `/orders/:id` | Yes | Order info + timeline |
| Order Tracking | `/orders/:id/track` | Yes | Live map tracking |
| Wishlist | `/wishlist` | Yes | Saved products |
| Profile | `/profile` | Yes | User profile |
| Edit Profile | `/profile/edit` | Yes | Update info |
| Addresses | `/profile/addresses` | Yes | Manage addresses |
| Settings | `/settings` | Yes | App settings |
| Notifications | `/notifications` | Yes | Notification center |
| Write Review | `/reviews/write/:id` | Yes | Submit product review |

### GoRouter Configuration

```dart
final router = GoRouter(
  initialLocation: '/splash',
  redirect: (context, state) {
    final isLoggedIn = authBloc.state is Authenticated;
    final isAuthRoute = state.uri.path.startsWith('/login') ||
        state.uri.path.startsWith('/register');
    
    // Protected routes
    final protectedRoutes = ['/cart', '/checkout', '/orders', '/profile', '/wishlist'];
    final isProtected = protectedRoutes.any((r) => state.uri.path.startsWith(r));
    
    if (isProtected && !isLoggedIn) return '/login?redirect=${state.uri.path}';
    if (isAuthRoute && isLoggedIn) return '/home';
    return null;
  },
  routes: [
    StatefulShellRoute.indexedStack(
      builder: (context, state, child) => MainShell(child: child),
      branches: [
        StatefulShellBranch(routes: [GoRoute(path: '/home', ...)]),
        StatefulShellBranch(routes: [GoRoute(path: '/categories', ...)]),
        StatefulShellBranch(routes: [GoRoute(path: '/cart', ...)]),
        StatefulShellBranch(routes: [GoRoute(path: '/wishlist', ...)]),
        StatefulShellBranch(routes: [GoRoute(path: '/profile', ...)]),
      ],
    ),
  ],
);
```

---

## BLoC State Management

### BLoC Pattern

Each feature follows the pattern:

```
Event → BLoC → State
         ↓
    Repository
         ↓
    DataSource (Remote / Local)
```

### Example: ProductListBloc

```dart
// Events
sealed class ProductListEvent extends Equatable {}

class LoadProducts extends ProductListEvent {
  final ProductFilter? filter;
  final int page;
  LoadProducts({this.filter, this.page = 1});
}

class LoadMoreProducts extends ProductListEvent {}
class RefreshProducts extends ProductListEvent {}
class FilterChanged extends ProductListEvent {
  final ProductFilter filter;
  FilterChanged(this.filter);
}

// States
sealed class ProductListState extends Equatable {}

class ProductListInitial extends ProductListState {}
class ProductListLoading extends ProductListState {}
class ProductListLoaded extends ProductListState {
  final List<Product> products;
  final bool hasMore;
  final int currentPage;
  final ProductFilter? activeFilter;
}
class ProductListError extends ProductListState {
  final String message;
}

// BLoC
class ProductListBloc extends Bloc<ProductListEvent, ProductListState> {
  final GetProducts _getProducts;
  
  ProductListBloc(this._getProducts) : super(ProductListInitial()) {
    on<LoadProducts>(_onLoadProducts);
    on<LoadMoreProducts>(_onLoadMore);
    on<RefreshProducts>(_onRefresh);
    on<FilterChanged>(_onFilterChanged);
  }
  
  Future<void> _onLoadProducts(
    LoadProducts event,
    Emitter<ProductListState> emit,
  ) async {
    emit(ProductListLoading());
    final result = await _getProducts(
      filter: event.filter,
      page: event.page,
    );
    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (paginatedProducts) => emit(ProductListLoaded(
        products: paginatedProducts.data,
        hasMore: paginatedProducts.hasMore,
        currentPage: paginatedProducts.currentPage,
        activeFilter: event.filter,
      )),
    );
  }
  
  // ... other handlers
}
```

### BLoC List

| BLoC | Feature | Description |
|------|---------|-------------|
| `AuthBloc` | Auth | Login, register, logout, token refresh |
| `HomeBloc` | Home | Banners, sliders, featured products |
| `ProductListBloc` | Products | Product listing with pagination |
| `ProductDetailBloc` | Products | Single product detail |
| `SearchBloc` | Products | Search with debounce |
| `CartBloc` | Cart | Cart CRUD + coupon |
| `CheckoutBloc` | Checkout | Checkout flow orchestration |
| `OrdersBloc` | Orders | Order history |
| `OrderDetailBloc` | Orders | Single order + tracking |
| `WishlistBloc` | Wishlist | Wishlist CRUD |
| `ProfileBloc` | Profile | Profile CRUD |
| `NotificationBloc` | Notifications | Notification list + read |
| `ReviewBloc` | Reviews | Submit reviews |
| `ThemeBloc` | Core | Dynamic theme loading |
| `ConnectivityBloc` | Core | Online/offline status |

---

## API Integration

### Dio Client Setup

```dart
class DioClient {
  late final Dio _dio;
  
  DioClient({
    required String baseUrl,
    required AuthLocalDataSource authLocal,
  }) {
    _dio = Dio(BaseOptions(
      baseUrl: baseUrl,
      connectTimeout: const Duration(seconds: 10),
      receiveTimeout: const Duration(seconds: 15),
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'X-App-Source': 'mobile',
      },
    ));
    
    _dio.interceptors.addAll([
      AuthInterceptor(authLocal: authLocal, dio: _dio),
      ErrorInterceptor(),
      if (kDebugMode) LogInterceptor(responseBody: true),
    ]);
  }
}
```

### Auth Interceptor (Token Refresh)

```dart
class AuthInterceptor extends Interceptor {
  final AuthLocalDataSource authLocal;
  final Dio dio;
  bool _isRefreshing = false;
  final _queue = <({RequestOptions options, ErrorInterceptorHandler handler})>[];

  @override
  void onRequest(RequestOptions options, RequestInterceptorHandler handler) async {
    final token = await authLocal.getAccessToken();
    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }
    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    if (err.response?.statusCode == 401) {
      if (!_isRefreshing) {
        _isRefreshing = true;
        try {
          final refreshToken = await authLocal.getRefreshToken();
          final response = await dio.post('/auth/refresh', data: {
            'refresh_token': refreshToken,
          });
          await authLocal.saveTokens(
            accessToken: response.data['access_token'],
            refreshToken: response.data['refresh_token'],
          );
          _isRefreshing = false;
          
          // Retry original request
          final retryResponse = await dio.fetch(err.requestOptions);
          handler.resolve(retryResponse);
          
          // Retry queued requests
          for (final item in _queue) {
            dio.fetch(item.options).then(
              (r) => item.handler.resolve(r),
              onError: (e) => item.handler.reject(e as DioException),
            );
          }
          _queue.clear();
        } catch (e) {
          _isRefreshing = false;
          _queue.clear();
          // Force logout
          handler.reject(err);
        }
      } else {
        _queue.add((options: err.requestOptions, handler: handler));
      }
    } else {
      handler.next(err);
    }
  }
}
```

### Repository Pattern

```dart
// Domain layer - abstract
abstract class ProductRepository {
  Future<Either<Failure, PaginatedResult<Product>>> getProducts({
    ProductFilter? filter,
    int page = 1,
  });
  Future<Either<Failure, Product>> getProductById(String id);
  Future<Either<Failure, List<Product>>> searchProducts(String query);
}

// Data layer - implementation
class ProductRepositoryImpl implements ProductRepository {
  final ProductRemoteDataSource remote;
  final ProductLocalDataSource local;
  final ConnectivityService connectivity;

  @override
  Future<Either<Failure, PaginatedResult<Product>>> getProducts({
    ProductFilter? filter,
    int page = 1,
  }) async {
    if (await connectivity.isConnected) {
      try {
        final result = await remote.getProducts(filter: filter, page: page);
        await local.cacheProducts(result.data); // Cache for offline
        return Right(result);
      } on ServerException catch (e) {
        return Left(ServerFailure(e.message));
      }
    } else {
      // Offline fallback
      try {
        final cached = await local.getCachedProducts(filter: filter);
        return Right(PaginatedResult(data: cached, hasMore: false, currentPage: 1));
      } on CacheException {
        return Left(CacheFailure('No cached products available'));
      }
    }
  }
}
```

---

## Push Notifications (FCM)

### Setup

```dart
class FCMService {
  final FirebaseMessaging _messaging = FirebaseMessaging.instance;
  
  Future<void> initialize() async {
    // Request permission
    final settings = await _messaging.requestPermission(
      alert: true,
      badge: true,
      sound: true,
    );
    
    // Get token
    final token = await _messaging.getToken();
    if (token != null) {
      await _registerDeviceToken(token);
    }
    
    // Listen for token refresh
    _messaging.onTokenRefresh.listen(_registerDeviceToken);
    
    // Foreground messages
    FirebaseMessaging.onMessage.listen(_handleForegroundMessage);
    
    // Background messages (when app is in background)
    FirebaseMessaging.onBackgroundMessage(_handleBackgroundMessage);
    
    // Handle notification tap (app was terminated)
    final initialMessage = await _messaging.getInitialMessage();
    if (initialMessage != null) {
      _handleNotificationTap(initialMessage);
    }
    
    // Handle notification tap (app was in background)
    FirebaseMessaging.onMessageOpenedApp.listen(_handleNotificationTap);
  }
  
  Future<void> _registerDeviceToken(String token) async {
    await api.post('/device-tokens', data: {
      'token': token,
      'platform': Platform.isIOS ? 'ios' : 'android',
      'device_name': await _getDeviceName(),
    });
  }
  
  void _handleForegroundMessage(RemoteMessage message) {
    // Show local notification
    FlutterLocalNotificationsPlugin().show(
      message.hashCode,
      message.notification?.title,
      message.notification?.body,
      notificationDetails,
      payload: jsonEncode(message.data),
    );
  }
  
  void _handleNotificationTap(RemoteMessage message) {
    // Deep link based on notification type
    final type = message.data['type'];
    switch (type) {
      case 'order_status':
        router.push('/orders/${message.data['order_id']}');
        break;
      case 'promotion':
        router.push('/products/${message.data['product_id']}');
        break;
      case 'general':
        router.push('/notifications');
        break;
    }
  }
}
```

### Notification Types

| Type | Trigger | Content | Action |
|------|---------|---------|--------|
| `order_confirmed` | Order placed | "Order #{number} confirmed" | Open order detail |
| `order_shipped` | Status → shipped | "Order #{number} shipped" | Open tracking |
| `order_delivered` | Status → delivered | "Order #{number} delivered" | Open review |
| `order_cancelled` | Status → cancelled | "Order #{number} cancelled" | Open order detail |
| `promotion` | Admin broadcast | Promo title + message | Open product/collection |
| `price_drop` | Wishlist item price down | "{product} is now ${price}" | Open product |
| `back_in_stock` | Wishlist item restocked | "{product} back in stock" | Open product |
| `review_reply` | Seller replies to review | "Reply to your review" | Open product reviews |

---

## Offline Caching

### Hive Boxes

```dart
// Hive box definitions
class HiveBoxes {
  static const String products = 'products_box';
  static const String categories = 'categories_box';
  static const String user = 'user_box';
  static const String cart = 'cart_box';
  static const String settings = 'settings_box';
  static const String theme = 'theme_box';
  static const String searchHistory = 'search_history_box';
}
```

### Caching Strategy

| Data | Strategy | TTL | Priority |
|------|----------|-----|----------|
| Products (browsed) | Cache on view | 1 hour | Medium |
| Product detail | Cache on view | 30 min | Medium |
| Categories | Cache on app start | 24 hours | High |
| Brands | Cache on app start | 24 hours | High |
| User profile | Cache on login | Session | High |
| Cart | Always synced | Session | Critical |
| Theme config | Cache + background refresh | 6 hours | High |
| Search history | Local only | Never | Low |
| Banners/Sliders | Cache on home load | 1 hour | Medium |

---

## Maps Integration

### Address Picker (Checkout)

```dart
class MapPickerScreen extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Stack(
        children: [
          // OpenStreetMap via flutter_map
          FlutterMap(
            options: MapOptions(
              initialCenter: currentLocation ?? defaultCenter,
              initialZoom: 15,
              onTap: (tapPosition, point) {
                context.read<AddressCubit>().setLocation(point);
              },
            ),
            children: [
              TileLayer(
                urlTemplate: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
              ),
              MarkerLayer(
                markers: [
                  Marker(
                    point: selectedPoint,
                    child: const Icon(Icons.location_pin, color: Colors.red, size: 40),
                  ),
                ],
              ),
            ],
          ),
          // Search bar overlay
          Positioned(
            top: 50,
            left: 16,
            right: 16,
            child: AddressSearchBar(
              onPlaceSelected: (place) {
                mapController.move(place.latLng, 17);
              },
            ),
          ),
          // Confirm button
          Positioned(
            bottom: 30,
            left: 16,
            right: 16,
            child: ElevatedButton(
              onPressed: () => _confirmAddress(context),
              child: const Text('Confirm Location'),
            ),
          ),
        ],
      ),
    );
  }
}
```

### Order Tracking Map

Live delivery tracking with marker updates via WebSocket.

---

## OTA Updates (Shorebird)

### Configuration

```dart
// main.dart
void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Check for Shorebird updates
  if (ShorebirdCodePush.isShorebirdAvailable()) {
    final shorebirdCodePush = ShorebirdCodePush();
    final isUpdateAvailable = await shorebirdCodePush.isNewPatchAvailableForDownload();
    
    if (isUpdateAvailable) {
      await shorebirdCodePush.downloadUpdateIfAvailable();
      // Next restart will use new patch
    }
  }
  
  await _initDependencies();
  runApp(const CallMeApp());
}
```

### Update Strategy

- **Silent updates:** Downloaded in background on app start
- **Applied on restart:** New patch active after app restart
- **Rollback support:** Shorebird auto-rolls back broken patches
- **No store submission:** Dart code updates ship without App Store/Play Store review

---

## Dynamic Theming

### Theme BLoC

```dart
class ThemeBloc extends Bloc<ThemeEvent, ThemeState> {
  final ThemeRepository _themeRepo;
  
  ThemeBloc(this._themeRepo) : super(ThemeInitial()) {
    on<LoadTheme>(_onLoadTheme);
  }
  
  Future<void> _onLoadTheme(LoadTheme event, Emitter<ThemeState> emit) async {
    final result = await _themeRepo.getThemeConfig('mobile');
    result.fold(
      (failure) => emit(ThemeLoaded(AppTheme.defaultTheme)),
      (config) => emit(ThemeLoaded(AppTheme.fromConfig(config))),
    );
  }
}

// Theme builder
class AppTheme {
  static ThemeData fromConfig(ThemeConfig config) {
    final colorScheme = ColorScheme.fromSeed(
      seedColor: Color(int.parse(config.primaryColor.replaceFirst('#', '0xFF'))),
      brightness: Brightness.light,
    ).copyWith(
      secondary: Color(int.parse(config.secondaryColor.replaceFirst('#', '0xFF'))),
    );
    
    return ThemeData(
      colorScheme: colorScheme,
      useMaterial3: true,
      fontFamily: config.fontFamily,
      cardTheme: CardTheme(
        shape: RoundedRectangleBorder(
          borderRadius: BorderRadius.circular(config.borderRadius),
        ),
      ),
      elevatedButtonTheme: ElevatedButtonThemeData(
        style: ElevatedButton.styleFrom(
          shape: RoundedRectangleBorder(
            borderRadius: BorderRadius.circular(config.borderRadius),
          ),
        ),
      ),
    );
  }
  
  static ThemeData get defaultTheme => fromConfig(ThemeConfig.defaults());
}
```

---

## Localization (AR/EN)

### Flutter Localization Setup

Using `flutter_localizations` + `intl` package with ARB files:

```yaml
# pubspec.yaml
dependencies:
  flutter_localizations:
    sdk: flutter
  intl: ^0.19.0

flutter:
  generate: true  # enables code generation from ARB files
```

```yaml
# l10n.yaml (project root)
arb-dir: lib/l10n
template-arb-file: app_en.arb
output-localization-file: app_localizations.dart
output-class: AppLocalizations
nullable-getter: false
```

### ARB Files

```json
// lib/l10n/app_en.arb
{
  "@@locale": "en",

  // ── App ──
  "appTitle": "Call Me",
  "loading": "Loading...",
  "retry": "Retry",
  "cancel": "Cancel",
  "confirm": "Confirm",
  "save": "Save",
  "delete": "Delete",
  "edit": "Edit",
  "done": "Done",
  "ok": "OK",
  "yes": "Yes",
  "no": "No",
  "back": "Back",
  "next": "Next",
  "skip": "Skip",
  "seeAll": "See All",
  "close": "Close",
  "apply": "Apply",
  "clear": "Clear",
  "share": "Share",
  "copyLink": "Copy Link",

  // ── Navigation ──
  "home": "Home",
  "categories": "Categories",
  "cart": "Cart",
  "profile": "Profile",
  "wishlist": "Wishlist",
  "orders": "Orders",
  "settings": "Settings",
  "notifications": "Notifications",

  // ── Auth ──
  "login": "Login",
  "register": "Register",
  "logout": "Logout",
  "email": "Email",
  "password": "Password",
  "confirmPassword": "Confirm Password",
  "forgotPassword": "Forgot Password?",
  "resetPassword": "Reset Password",
  "fullName": "Full Name",
  "phone": "Phone Number",
  "enterOtp": "Enter OTP",
  "otpSent": "OTP sent to {email}",
  "@otpSent": { "placeholders": { "email": { "type": "String" } } },
  "loginSuccess": "Welcome back!",
  "registerSuccess": "Account created successfully",
  "logoutConfirm": "Are you sure you want to logout?",
  "dontHaveAccount": "Don't have an account?",
  "alreadyHaveAccount": "Already have an account?",
  "agreeToTerms": "I agree to the Terms & Conditions",
  "biometricLogin": "Login with Biometrics",
  "biometricPrompt": "Authenticate to login",

  // ── Search ──
  "search": "Search products...",
  "searchResults": "Search Results",
  "noResults": "No results found",
  "recentSearches": "Recent Searches",
  "clearHistory": "Clear History",
  "searchResultsFor": "Results for \"{query}\"",
  "@searchResultsFor": { "placeholders": { "query": { "type": "String" } } },
  "resultsCount": "{count, plural, =0{No results} =1{1 result} other{{count} results}}",
  "@resultsCount": { "placeholders": { "count": { "type": "int" } } },

  // ── Home ──
  "featuredProducts": "Featured Products",
  "newArrivals": "New Arrivals",
  "bestSellers": "Best Sellers",
  "specialOffers": "Special Offers",
  "shopByCategory": "Shop by Category",
  "shopByBrand": "Shop by Brand",

  // ── Products ──
  "products": "Products",
  "productDetails": "Product Details",
  "addToCart": "Add to Cart",
  "addedToCart": "Added to cart",
  "outOfStock": "Out of Stock",
  "inStock": "In Stock",
  "lowStock": "Only {count} left",
  "@lowStock": { "placeholders": { "count": { "type": "int" } } },
  "quantity": "Quantity",
  "description": "Description",
  "specifications": "Specifications",
  "relatedProducts": "Related Products",
  "selectVariant": "Select {variant}",
  "@selectVariant": { "placeholders": { "variant": { "type": "String" } } },
  "color": "Color",
  "size": "Size",
  "shareProduct": "Check out {product} on Call Me!",
  "@shareProduct": { "placeholders": { "product": { "type": "String" } } },
  "addToWishlist": "Add to Wishlist",
  "removeFromWishlist": "Remove from Wishlist",
  "addedToWishlist": "Added to wishlist",
  "removedFromWishlist": "Removed from wishlist",
  "productNotFound": "Product not found",
  "scanBarcode": "Scan Barcode",

  // ── Reviews ──
  "reviews": "{count, plural, =0{No reviews} =1{1 review} other{{count} reviews}}",
  "@reviews": { "placeholders": { "count": { "type": "int" } } },
  "writeReview": "Write a Review",
  "yourRating": "Your Rating",
  "reviewHint": "Share your experience with this product...",
  "submitReview": "Submit Review",
  "reviewSubmitted": "Review submitted successfully",
  "allReviews": "All Reviews",
  "ratingDistribution": "Rating Distribution",
  "averageRating": "Average Rating",
  "addPhotos": "Add Photos",
  "maxPhotos": "Maximum {count} photos",
  "@maxPhotos": { "placeholders": { "count": { "type": "int" } } },

  // ── Filters ──
  "filters": "Filters",
  "sortBy": "Sort By",
  "priceRange": "Price Range",
  "minPrice": "Min Price",
  "maxPrice": "Max Price",
  "brands": "Brands",
  "rating": "Rating",
  "inStockOnly": "In Stock Only",
  "clearFilters": "Clear Filters",
  "applyFilters": "Apply Filters",
  "sortNewest": "Newest First",
  "sortPriceLow": "Price: Low to High",
  "sortPriceHigh": "Price: High to Low",
  "sortPopular": "Most Popular",
  "sortRating": "Highest Rated",

  // ── Cart ──
  "cartEmpty": "Your cart is empty",
  "startShopping": "Start Shopping",
  "itemsInCart": "{count, plural, =0{Cart is empty} =1{1 item} other{{count} items}}",
  "@itemsInCart": { "placeholders": { "count": { "type": "int" } } },
  "removeItem": "Remove Item",
  "removeItemConfirm": "Remove {product} from cart?",
  "@removeItemConfirm": { "placeholders": { "product": { "type": "String" } } },
  "subtotal": "Subtotal",
  "discount": "Discount",
  "shipping": "Shipping",
  "tax": "Tax",
  "total": "Total",
  "couponCode": "Coupon Code",
  "enterCoupon": "Enter coupon code",
  "applyCoupon": "Apply Coupon",
  "removeCoupon": "Remove Coupon",
  "couponApplied": "Coupon applied: {code}",
  "@couponApplied": { "placeholders": { "code": { "type": "String" } } },
  "invalidCoupon": "Invalid coupon code",
  "freeShipping": "Free Shipping",
  "estimatedDelivery": "Estimated Delivery",
  "moveToWishlist": "Move to Wishlist",
  "updateQuantity": "Update Quantity",

  // ── Checkout ──
  "checkout": "Checkout",
  "shippingAddress": "Shipping Address",
  "selectAddress": "Select Address",
  "addNewAddress": "Add New Address",
  "editAddress": "Edit Address",
  "deleteAddress": "Delete Address",
  "setDefault": "Set as Default",
  "defaultAddress": "Default",
  "addressName": "Label (Home, Work...)",
  "street": "Street Address",
  "city": "City",
  "area": "Area/District",
  "building": "Building",
  "floor": "Floor",
  "deliveryNotes": "Delivery Notes",
  "pickOnMap": "Pick on Map",
  "confirmLocation": "Confirm Location",
  "shippingMethod": "Shipping Method",
  "standardShipping": "Standard Shipping",
  "expressShipping": "Express Shipping",
  "estimatedDays": "{count, plural, =1{1 day} other{{count} days}}",
  "@estimatedDays": { "placeholders": { "count": { "type": "int" } } },
  "paymentMethod": "Payment Method",
  "creditCard": "Credit Card",
  "cashOnDelivery": "Cash on Delivery",
  "orderReview": "Order Review",
  "placeOrder": "Place Order",
  "orderPlaced": "Order Placed!",
  "orderNumber": "Order #{number}",
  "@orderNumber": { "placeholders": { "number": { "type": "String" } } },
  "orderConfirmation": "Your order has been placed successfully",
  "continueShopping": "Continue Shopping",
  "viewOrder": "View Order",

  // ── Orders ──
  "myOrders": "My Orders",
  "activeOrders": "Active",
  "completedOrders": "Completed",
  "cancelledOrders": "Cancelled",
  "orderDetails": "Order Details",
  "orderDate": "Order Date",
  "orderStatus": "Status",
  "orderItems": "Items",
  "orderTotal": "Order Total",
  "trackOrder": "Track Order",
  "cancelOrder": "Cancel Order",
  "cancelOrderConfirm": "Are you sure you want to cancel this order?",
  "orderCancelled": "Order cancelled",
  "reorder": "Reorder",
  "noOrders": "No orders yet",
  "orderTimeline": "Order Timeline",
  "statusPending": "Pending",
  "statusConfirmed": "Confirmed",
  "statusProcessing": "Processing",
  "statusShipped": "Shipped",
  "statusDelivered": "Delivered",
  "statusCancelled": "Cancelled",

  // ── Profile ──
  "myProfile": "My Profile",
  "editProfile": "Edit Profile",
  "changeAvatar": "Change Photo",
  "personalInfo": "Personal Information",
  "myAddresses": "My Addresses",
  "accountSettings": "Account Settings",
  "changePassword": "Change Password",
  "currentPassword": "Current Password",
  "newPassword": "New Password",
  "profileUpdated": "Profile updated successfully",

  // ── Settings ──
  "language": "Language",
  "english": "English",
  "arabic": "العربية",
  "darkMode": "Dark Mode",
  "currency": "Currency",
  "notificationSettings": "Notification Settings",
  "orderUpdates": "Order Updates",
  "promotions": "Promotions & Offers",
  "priceDropAlerts": "Price Drop Alerts",
  "about": "About",
  "termsOfService": "Terms of Service",
  "privacyPolicy": "Privacy Policy",
  "contactUs": "Contact Us",
  "appVersion": "Version {version}",
  "@appVersion": { "placeholders": { "version": { "type": "String" } } },

  // ── Notifications ──
  "notificationCenter": "Notification Center",
  "markAllRead": "Mark All Read",
  "noNotifications": "No notifications",
  "orderUpdateNotif": "Order Update",
  "promotionNotif": "Promotion",
  "priceDropNotif": "Price Drop",
  "systemNotif": "System",

  // ── Errors ──
  "errorGeneral": "Something went wrong. Please try again.",
  "errorNetwork": "No internet connection",
  "errorTimeout": "Request timed out",
  "errorServer": "Server error. Please try again later.",
  "errorUnauthorized": "Session expired. Please login again.",
  "errorNotFound": "Page not found",
  "errorEmpty": "No data available",

  // ── Validation ──
  "fieldRequired": "This field is required",
  "invalidEmail": "Please enter a valid email",
  "invalidPhone": "Please enter a valid phone number",
  "passwordTooShort": "Password must be at least 8 characters",
  "passwordsDoNotMatch": "Passwords do not match",
  "minLength": "Must be at least {count} characters",
  "@minLength": { "placeholders": { "count": { "type": "int" } } },
  "maxLength": "Must be at most {count} characters",
  "@maxLength": { "placeholders": { "count": { "type": "int" } } },

  // ── Currency ──
  "selectCurrency": "Select Currency",
  "exchangeRate": "Exchange Rate",
  "lastUpdated": "Last Updated: {date}",
  "@lastUpdated": { "placeholders": { "date": { "type": "String" } } },
  "priceInCurrency": "Price in {currency}",
  "@priceInCurrency": { "placeholders": { "currency": { "type": "String" } } },

  // ── Deep Linking ──
  "openInApp": "Open in App",
  "installApp": "Install Call Me App",
  "continueInBrowser": "Continue in Browser",

  // ── Onboarding ──
  "onboardingTitle1": "Welcome to Call Me",
  "onboardingDesc1": "Your favorite e-commerce store, now on mobile",
  "onboardingTitle2": "Browse & Discover",
  "onboardingDesc2": "Explore thousands of products across categories",
  "onboardingTitle3": "Fast & Secure",
  "onboardingDesc3": "Quick checkout with secure payment options",
  "getStarted": "Get Started",

  // ── Empty States ──
  "emptyWishlist": "Your wishlist is empty",
  "emptyOrders": "You haven't placed any orders yet",
  "emptyNotifications": "You're all caught up!",
  "emptyCart": "Your cart is empty",
  "emptySearch": "No products match your search",
  "emptyCategory": "No products in this category",

  // ── Misc ──
  "viewAll": "View All",
  "moreInfo": "More Info",
  "lastOrder": "Last order: {date}",
  "@lastOrder": { "placeholders": { "date": { "type": "String" } } },
  "itemCount": "{count, plural, =0{No items} =1{1 item} other{{count} items}}",
  "@itemCount": { "placeholders": { "count": { "type": "int" } } },
  "pullToRefresh": "Pull to refresh",
  "updateAvailable": "Update available",
  "updateNow": "Update Now",
  "offlineMode": "You're offline",
  "offlineBanner": "Some features may be limited",
  "permissionCamera": "Camera permission is required for barcode scanning",
  "permissionLocation": "Location permission is required for map",
  "permissionNotification": "Enable notifications to receive order updates"
}
```

```json
// lib/l10n/app_ar.arb
{
  "@@locale": "ar",

  // ── App ──
  "appTitle": "كول مي",
  "loading": "جاري التحميل...",
  "retry": "إعادة المحاولة",
  "cancel": "إلغاء",
  "confirm": "تأكيد",
  "save": "حفظ",
  "delete": "حذف",
  "edit": "تعديل",
  "done": "تم",
  "ok": "حسناً",
  "yes": "نعم",
  "no": "لا",
  "back": "رجوع",
  "next": "التالي",
  "skip": "تخطي",
  "seeAll": "عرض الكل",
  "close": "إغلاق",
  "apply": "تطبيق",
  "clear": "مسح",
  "share": "مشاركة",
  "copyLink": "نسخ الرابط",

  // ── Navigation ──
  "home": "الرئيسية",
  "categories": "الأقسام",
  "cart": "السلة",
  "profile": "الملف الشخصي",
  "wishlist": "المفضلة",
  "orders": "الطلبات",
  "settings": "الإعدادات",
  "notifications": "الإشعارات",

  // ── Auth ──
  "login": "تسجيل الدخول",
  "register": "إنشاء حساب",
  "logout": "تسجيل الخروج",
  "email": "البريد الإلكتروني",
  "password": "كلمة المرور",
  "confirmPassword": "تأكيد كلمة المرور",
  "forgotPassword": "نسيت كلمة المرور؟",
  "resetPassword": "إعادة تعيين كلمة المرور",
  "fullName": "الاسم الكامل",
  "phone": "رقم الهاتف",
  "enterOtp": "أدخل رمز التحقق",
  "otpSent": "تم إرسال رمز التحقق إلى {email}",
  "loginSuccess": "مرحباً بعودتك!",
  "registerSuccess": "تم إنشاء الحساب بنجاح",
  "logoutConfirm": "هل أنت متأكد من تسجيل الخروج؟",
  "dontHaveAccount": "ليس لديك حساب؟",
  "alreadyHaveAccount": "لديك حساب بالفعل؟",
  "agreeToTerms": "أوافق على الشروط والأحكام",
  "biometricLogin": "تسجيل الدخول بالبصمة",
  "biometricPrompt": "قم بالمصادقة لتسجيل الدخول",

  // ── Search ──
  "search": "ابحث عن المنتجات...",
  "searchResults": "نتائج البحث",
  "noResults": "لا توجد نتائج",
  "recentSearches": "عمليات البحث الأخيرة",
  "clearHistory": "مسح السجل",
  "searchResultsFor": "نتائج البحث عن \"{query}\"",
  "resultsCount": "{count, plural, =0{لا توجد نتائج} =1{نتيجة واحدة} two{نتيجتان} few{{count} نتائج} many{{count} نتيجة} other{{count} نتيجة}}",

  // ── Home ──
  "featuredProducts": "منتجات مميزة",
  "newArrivals": "وصل حديثاً",
  "bestSellers": "الأكثر مبيعاً",
  "specialOffers": "عروض خاصة",
  "shopByCategory": "تسوق حسب القسم",
  "shopByBrand": "تسوق حسب العلامة التجارية",

  // ── Products ──
  "products": "المنتجات",
  "productDetails": "تفاصيل المنتج",
  "addToCart": "أضف إلى السلة",
  "addedToCart": "تمت الإضافة إلى السلة",
  "outOfStock": "نفد من المخزون",
  "inStock": "متوفر",
  "lowStock": "بقي {count} فقط",
  "quantity": "الكمية",
  "description": "الوصف",
  "specifications": "المواصفات",
  "relatedProducts": "منتجات ذات صلة",
  "selectVariant": "اختر {variant}",
  "color": "اللون",
  "size": "المقاس",
  "shareProduct": "شاهد {product} على كول مي!",
  "addToWishlist": "أضف إلى المفضلة",
  "removeFromWishlist": "إزالة من المفضلة",
  "addedToWishlist": "تمت الإضافة إلى المفضلة",
  "removedFromWishlist": "تمت الإزالة من المفضلة",
  "productNotFound": "المنتج غير موجود",
  "scanBarcode": "مسح الباركود",

  // ── Reviews ──
  "reviews": "{count, plural, =0{لا توجد تقييمات} =1{تقييم واحد} two{تقييمان} few{{count} تقييمات} many{{count} تقييماً} other{{count} تقييم}}",
  "writeReview": "اكتب تقييماً",
  "yourRating": "تقييمك",
  "reviewHint": "شاركنا تجربتك مع هذا المنتج...",
  "submitReview": "إرسال التقييم",
  "reviewSubmitted": "تم إرسال التقييم بنجاح",
  "allReviews": "جميع التقييمات",
  "ratingDistribution": "توزيع التقييمات",
  "averageRating": "متوسط التقييم",
  "addPhotos": "إضافة صور",
  "maxPhotos": "الحد الأقصى {count} صور",

  // ── Filters ──
  "filters": "التصفية",
  "sortBy": "ترتيب حسب",
  "priceRange": "نطاق السعر",
  "minPrice": "أقل سعر",
  "maxPrice": "أعلى سعر",
  "brands": "العلامات التجارية",
  "rating": "التقييم",
  "inStockOnly": "المتوفر فقط",
  "clearFilters": "مسح التصفية",
  "applyFilters": "تطبيق التصفية",
  "sortNewest": "الأحدث أولاً",
  "sortPriceLow": "السعر: من الأقل للأعلى",
  "sortPriceHigh": "السعر: من الأعلى للأقل",
  "sortPopular": "الأكثر شعبية",
  "sortRating": "الأعلى تقييماً",

  // ── Cart ──
  "cartEmpty": "سلة التسوق فارغة",
  "startShopping": "ابدأ التسوق",
  "itemsInCart": "{count, plural, =0{السلة فارغة} =1{عنصر واحد} two{عنصران} few{{count} عناصر} many{{count} عنصراً} other{{count} عنصر}}",
  "removeItem": "إزالة المنتج",
  "removeItemConfirm": "إزالة {product} من السلة؟",
  "subtotal": "المجموع الفرعي",
  "discount": "الخصم",
  "shipping": "الشحن",
  "tax": "الضريبة",
  "total": "الإجمالي",
  "couponCode": "رمز الكوبون",
  "enterCoupon": "أدخل رمز الكوبون",
  "applyCoupon": "تطبيق الكوبون",
  "removeCoupon": "إزالة الكوبون",
  "couponApplied": "تم تطبيق الكوبون: {code}",
  "invalidCoupon": "رمز كوبون غير صالح",
  "freeShipping": "شحن مجاني",
  "estimatedDelivery": "التوصيل المتوقع",
  "moveToWishlist": "نقل إلى المفضلة",
  "updateQuantity": "تحديث الكمية",

  // ── Checkout ──
  "checkout": "إتمام الطلب",
  "shippingAddress": "عنوان الشحن",
  "selectAddress": "اختر العنوان",
  "addNewAddress": "إضافة عنوان جديد",
  "editAddress": "تعديل العنوان",
  "deleteAddress": "حذف العنوان",
  "setDefault": "تعيين كافتراضي",
  "defaultAddress": "افتراضي",
  "addressName": "التسمية (المنزل، العمل...)",
  "street": "الشارع",
  "city": "المدينة",
  "area": "المنطقة/الحي",
  "building": "البناء",
  "floor": "الطابق",
  "deliveryNotes": "ملاحظات التوصيل",
  "pickOnMap": "اختر على الخريطة",
  "confirmLocation": "تأكيد الموقع",
  "shippingMethod": "طريقة الشحن",
  "standardShipping": "شحن عادي",
  "expressShipping": "شحن سريع",
  "estimatedDays": "{count, plural, =1{يوم واحد} two{يومان} few{{count} أيام} many{{count} يوماً} other{{count} يوم}}",
  "paymentMethod": "طريقة الدفع",
  "creditCard": "بطاقة ائتمان",
  "cashOnDelivery": "الدفع عند الاستلام",
  "orderReview": "مراجعة الطلب",
  "placeOrder": "تأكيد الطلب",
  "orderPlaced": "تم تأكيد الطلب!",
  "orderNumber": "طلب #{number}",
  "orderConfirmation": "تم تقديم طلبك بنجاح",
  "continueShopping": "متابعة التسوق",
  "viewOrder": "عرض الطلب",

  // ── Orders ──
  "myOrders": "طلباتي",
  "activeOrders": "نشطة",
  "completedOrders": "مكتملة",
  "cancelledOrders": "ملغية",
  "orderDetails": "تفاصيل الطلب",
  "orderDate": "تاريخ الطلب",
  "orderStatus": "الحالة",
  "orderItems": "المنتجات",
  "orderTotal": "إجمالي الطلب",
  "trackOrder": "تتبع الطلب",
  "cancelOrder": "إلغاء الطلب",
  "cancelOrderConfirm": "هل أنت متأكد من إلغاء هذا الطلب؟",
  "orderCancelled": "تم إلغاء الطلب",
  "reorder": "إعادة الطلب",
  "noOrders": "لا توجد طلبات بعد",
  "orderTimeline": "مراحل الطلب",
  "statusPending": "قيد الانتظار",
  "statusConfirmed": "تم التأكيد",
  "statusProcessing": "قيد التجهيز",
  "statusShipped": "تم الشحن",
  "statusDelivered": "تم التسليم",
  "statusCancelled": "ملغي",

  // ── Profile ──
  "myProfile": "ملفي الشخصي",
  "editProfile": "تعديل الملف الشخصي",
  "changeAvatar": "تغيير الصورة",
  "personalInfo": "المعلومات الشخصية",
  "myAddresses": "عناويني",
  "accountSettings": "إعدادات الحساب",
  "changePassword": "تغيير كلمة المرور",
  "currentPassword": "كلمة المرور الحالية",
  "newPassword": "كلمة المرور الجديدة",
  "profileUpdated": "تم تحديث الملف الشخصي بنجاح",

  // ── Settings ──
  "language": "اللغة",
  "english": "English",
  "arabic": "العربية",
  "darkMode": "الوضع الداكن",
  "currency": "العملة",
  "notificationSettings": "إعدادات الإشعارات",
  "orderUpdates": "تحديثات الطلبات",
  "promotions": "العروض والتخفيضات",
  "priceDropAlerts": "تنبيهات انخفاض الأسعار",
  "about": "حول التطبيق",
  "termsOfService": "شروط الخدمة",
  "privacyPolicy": "سياسة الخصوصية",
  "contactUs": "تواصل معنا",
  "appVersion": "الإصدار {version}",

  // ── Notifications ──
  "notificationCenter": "مركز الإشعارات",
  "markAllRead": "تحديد الكل كمقروء",
  "noNotifications": "لا توجد إشعارات",
  "orderUpdateNotif": "تحديث طلب",
  "promotionNotif": "عرض ترويجي",
  "priceDropNotif": "انخفاض سعر",
  "systemNotif": "النظام",

  // ── Errors ──
  "errorGeneral": "حدث خطأ ما. يرجى المحاولة مرة أخرى.",
  "errorNetwork": "لا يوجد اتصال بالإنترنت",
  "errorTimeout": "انتهت مهلة الطلب",
  "errorServer": "خطأ في الخادم. يرجى المحاولة لاحقاً.",
  "errorUnauthorized": "انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.",
  "errorNotFound": "الصفحة غير موجودة",
  "errorEmpty": "لا توجد بيانات",

  // ── Validation ──
  "fieldRequired": "هذا الحقل مطلوب",
  "invalidEmail": "يرجى إدخال بريد إلكتروني صحيح",
  "invalidPhone": "يرجى إدخال رقم هاتف صحيح",
  "passwordTooShort": "يجب أن تكون كلمة المرور 8 أحرف على الأقل",
  "passwordsDoNotMatch": "كلمتا المرور غير متطابقتين",
  "minLength": "يجب أن يكون {count} أحرف على الأقل",
  "maxLength": "يجب ألا يتجاوز {count} حرفاً",

  // ── Currency ──
  "selectCurrency": "اختر العملة",
  "exchangeRate": "سعر الصرف",
  "lastUpdated": "آخر تحديث: {date}",
  "priceInCurrency": "السعر بعملة {currency}",

  // ── Deep Linking ──
  "openInApp": "فتح في التطبيق",
  "installApp": "تثبيت تطبيق كول مي",
  "continueInBrowser": "متابعة في المتصفح",

  // ── Onboarding ──
  "onboardingTitle1": "مرحباً بك في كول مي",
  "onboardingDesc1": "متجرك الإلكتروني المفضل، الآن على الهاتف",
  "onboardingTitle2": "تصفح واكتشف",
  "onboardingDesc2": "استكشف آلاف المنتجات في مختلف الأقسام",
  "onboardingTitle3": "سريع وآمن",
  "onboardingDesc3": "دفع سريع مع خيارات دفع آمنة",
  "getStarted": "ابدأ الآن",

  // ── Empty States ──
  "emptyWishlist": "قائمة المفضلة فارغة",
  "emptyOrders": "لم تقم بأي طلب بعد",
  "emptyNotifications": "لا توجد إشعارات جديدة!",
  "emptyCart": "سلة التسوق فارغة",
  "emptySearch": "لا توجد منتجات مطابقة للبحث",
  "emptyCategory": "لا توجد منتجات في هذا القسم",

  // ── Misc ──
  "viewAll": "عرض الكل",
  "moreInfo": "مزيد من المعلومات",
  "lastOrder": "آخر طلب: {date}",
  "itemCount": "{count, plural, =0{لا توجد عناصر} =1{عنصر واحد} two{عنصران} few{{count} عناصر} many{{count} عنصراً} other{{count} عنصر}}",
  "pullToRefresh": "اسحب للتحديث",
  "updateAvailable": "يتوفر تحديث",
  "updateNow": "حدّث الآن",
  "offlineMode": "أنت غير متصل",
  "offlineBanner": "بعض الميزات قد تكون محدودة",
  "permissionCamera": "يلزم إذن الكاميرا لمسح الباركود",
  "permissionLocation": "يلزم إذن الموقع للخريطة",
  "permissionNotification": "فعّل الإشعارات لتلقي تحديثات الطلبات"
}
```

### Locale BLoC

```dart
// lib/features/settings/bloc/locale_bloc.dart
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import 'dart:ui';

class LocaleState extends Equatable {
  final Locale locale;
  const LocaleState(this.locale);
  @override
  List<Object> get props => [locale];
}

class ChangeLocale {
  final Locale locale;
  const ChangeLocale(this.locale);
}

class LocaleBloc extends Bloc<ChangeLocale, LocaleState> {
  LocaleBloc() : super(const LocaleState(Locale('en'))) {
    on<ChangeLocale>((event, emit) {
      emit(LocaleState(event.locale));
    });
  }
}
```

### MaterialApp Configuration

```dart
// lib/main.dart
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:flutter_gen/gen_l10n/app_localizations.dart';

MaterialApp.router(
  locale: context.watch<LocaleBloc>().state.locale,
  supportedLocales: AppLocalizations.supportedLocales,
  localizationsDelegates: [
    AppLocalizations.delegate,
    GlobalMaterialLocalizations.delegate,
    GlobalWidgetsLocalizations.delegate,
    GlobalCupertinoLocalizations.delegate,
  ],
  // ...
)
```

### Usage in Widgets

```dart
// Access translations anywhere
final l10n = AppLocalizations.of(context);
Text(l10n.addToCart);
Text(l10n.reviews(product.reviewCount));
Text(l10n.itemsInCart(cart.itemCount));
```

### RTL Support

Flutter handles RTL automatically based on locale. Additional considerations:

```dart
// Check text direction
final isRtl = Directionality.of(context) == TextDirection.rtl;

// Force direction for specific widgets (e.g., phone number input)
Directionality(
  textDirection: TextDirection.ltr,
  child: TextField(
    keyboardType: TextInputType.phone,
  ),
);
```

**RTL Best Practices:**
- Use `EdgeInsetsDirectional` instead of `EdgeInsets` (`.start` / `.end` instead of `.left` / `.right`)
- Use `AlignmentDirectional` instead of `Alignment`
- Use `TextDirection`-aware icons (e.g., `Icons.arrow_forward` auto-flips)
- Test both directions in widget tests

---

## Feature Toggles

### Feature Toggle Repository

```dart
// lib/features/core/data/repositories/feature_toggle_repository.dart
import 'package:dartz/dartz.dart';

class FeatureToggleRepository {
  final ApiClient _api;
  final HiveBox<Map> _cache;

  Future<Either<Failure, List<FeatureToggle>>> getFeatures() async {
    try {
      final response = await _api.get('/features', queryParams: {'app': 'mobile'});
      final features = (response.data as List)
          .map((e) => FeatureToggle.fromJson(e))
          .toList();
      // Cache for offline use
      await _cache.put('features', {for (var f in features) f.key: f.isEnabled});
      return Right(features);
    } catch (e) {
      // Fallback to cached values
      final cached = _cache.get('features');
      if (cached != null) {
        return Right(cached.entries
            .map((e) => FeatureToggle(key: e.key, isEnabled: e.value))
            .toList());
      }
      return Left(ServerFailure(e.toString()));
    }
  }
}
```

### Feature Toggle BLoC

```dart
// lib/features/core/bloc/feature_toggle_bloc.dart
import 'package:flutter_bloc/flutter_bloc.dart';

class FeatureToggleState {
  final Map<String, bool> features;
  const FeatureToggleState(this.features);
  
  bool isEnabled(String key) => features[key] ?? false;
}

class FeatureToggleBloc extends Cubit<FeatureToggleState> {
  final FeatureToggleRepository _repo;

  FeatureToggleBloc(this._repo) : super(const FeatureToggleState({}));

  Future<void> loadFeatures() async {
    final result = await _repo.getFeatures();
    result.fold(
      (failure) => {}, // keep previous state
      (features) => emit(FeatureToggleState(
        {for (var f in features) f.key: f.isEnabled},
      )),
    );
  }
}
```

### Usage in Widgets

```dart
// Conditional rendering based on feature toggles
final features = context.watch<FeatureToggleBloc>().state;

// In product detail screen
if (features.isEnabled('wishlist'))
  WishlistButton(productId: product.id),

if (features.isEnabled('reviews'))
  ReviewSection(productId: product.id),

// In cart screen
if (features.isEnabled('taxes'))
  TaxLineItem(amount: cart.taxAmount),

if (features.isEnabled('coupons'))
  CouponInput(onApply: _applyCoupon),

// In checkout screen
if (features.isEnabled('cod'))
  PaymentMethodTile(method: PaymentMethod.cod),
```

---

## Currency Support

### CurrencyRepository

```dart
// lib/features/currency/data/repositories/currency_repository.dart
import 'package:dio/dio.dart';
import 'package:hive/hive.dart';

class CurrencyRepository {
  final Dio _dio;
  final Box _cache;

  CurrencyRepository(this._dio, this._cache);

  Future<List<Currency>> getCurrencies() async {
    try {
      final response = await _dio.get('/currencies');
      final currencies = (response.data['data'] as List)
          .map((c) => Currency.fromJson(c))
          .toList();
      // Cache for offline use
      await _cache.put('currencies', response.data['data']);
      return currencies;
    } catch (_) {
      // Fallback to cache
      final cached = _cache.get('currencies');
      if (cached != null) {
        return (cached as List).map((c) => Currency.fromJson(c)).toList();
      }
      rethrow;
    }
  }

  Future<ExchangeRates> getRates({String base = 'USD'}) async {
    try {
      final response = await _dio.get('/currencies/rates', queryParameters: {'base': base});
      await _cache.put('exchange_rates', response.data['data']);
      return ExchangeRates.fromJson(response.data['data']);
    } catch (_) {
      final cached = _cache.get('exchange_rates');
      if (cached != null) return ExchangeRates.fromJson(cached);
      rethrow;
    }
  }

  Future<ConvertResult> convert({
    required double amount,
    required String from,
    required String to,
    String? source,
  }) async {
    final response = await _dio.get('/currencies/convert', queryParameters: {
      'from': from,
      'to': to,
      'amount': amount,
      if (source != null) 'source': source,
    });
    return ConvertResult.fromJson(response.data['data']);
  }
}
```

### Currency Models

```dart
// lib/features/currency/data/models/currency.dart
import 'package:freezed_annotation/freezed_annotation.dart';
part 'currency.freezed.dart';
part 'currency.g.dart';

@freezed
class Currency with _$Currency {
  const factory Currency({
    required String code,
    required String name,
    @JsonKey(name: 'name_ar') required String nameAr,
    required String symbol,
    @JsonKey(name: 'decimal_digits') required int decimalDigits,
    required String position,
    @JsonKey(name: 'thousands_separator') required String thousandsSeparator,
    @JsonKey(name: 'decimal_separator') required String decimalSeparator,
    @JsonKey(name: 'space_between') required bool spaceBetween,
    @JsonKey(name: 'is_base') @Default(false) bool isBase,
  }) = _Currency;

  factory Currency.fromJson(Map<String, dynamic> json) => _$CurrencyFromJson(json);
}

@freezed
class ExchangeRates with _$ExchangeRates {
  const factory ExchangeRates({
    @JsonKey(name: 'base_currency') required String baseCurrency,
    required Map<String, RateInfo> rates,
  }) = _ExchangeRates;

  factory ExchangeRates.fromJson(Map<String, dynamic> json) => _$ExchangeRatesFromJson(json);
}

@freezed
class RateInfo with _$RateInfo {
  const factory RateInfo({
    required double rate,
    @JsonKey(name: 'buy_rate') double? buyRate,
    @JsonKey(name: 'sell_rate') double? sellRate,
    required String source,
    @JsonKey(name: 'source_name') String? sourceName,
    @JsonKey(name: 'updated_at') required String updatedAt,
  }) = _RateInfo;

  factory RateInfo.fromJson(Map<String, dynamic> json) => _$RateInfoFromJson(json);
}
```

### CurrencyBloc (Cubit)

```dart
// lib/features/currency/presentation/bloc/currency_cubit.dart
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:freezed_annotation/freezed_annotation.dart';

part 'currency_state.dart';
part 'currency_state.freezed.dart';

class CurrencyCubit extends Cubit<CurrencyState> {
  final CurrencyRepository _repository;

  CurrencyCubit(this._repository) : super(const CurrencyState.initial());

  Future<void> loadCurrencies() async {
    emit(const CurrencyState.loading());
    try {
      final currencies = await _repository.getCurrencies();
      final rates = await _repository.getRates();
      emit(CurrencyState.loaded(
        currencies: currencies,
        rates: rates,
        displayCurrency: 'USD',
      ));
    } catch (e) {
      emit(CurrencyState.error(e.toString()));
    }
  }

  void setDisplayCurrency(String code) {
    state.maybeWhen(
      loaded: (currencies, rates, _) {
        emit(CurrencyState.loaded(
          currencies: currencies,
          rates: rates,
          displayCurrency: code,
        ));
      },
      orElse: () {},
    );
  }

  Future<void> refreshRates() async {
    await state.maybeWhen(
      loaded: (currencies, _, displayCurrency) async {
        final rates = await _repository.getRates();
        emit(CurrencyState.loaded(
          currencies: currencies,
          rates: rates,
          displayCurrency: displayCurrency,
        ));
      },
      orElse: () {},
    );
  }

  /// Convert amount from base (USD) to display currency
  double convert(double amountUSD) {
    return state.maybeWhen(
      loaded: (_, rates, displayCurrency) {
        if (displayCurrency == 'USD') return amountUSD;
        final rate = rates.rates[displayCurrency]?.rate ?? 1;
        return amountUSD * rate;
      },
      orElse: () => amountUSD,
    );
  }

  /// Format price according to currency rules
  String formatPrice(double amount, {String? currencyCode}) {
    return state.maybeWhen(
      loaded: (currencies, rates, displayCurrency) {
        final code = currencyCode ?? displayCurrency;
        final currency = currencies.firstWhere(
          (c) => c.code == code,
          orElse: () => currencies.first,
        );

        double displayAmount;
        if (currencyCode != null) {
          displayAmount = amount;
        } else {
          displayAmount = code == 'USD'
              ? amount
              : amount * (rates.rates[code]?.rate ?? 1);
        }

        // Round based on decimal digits
        final factor = pow(10, currency.decimalDigits);
        displayAmount = (displayAmount * factor).roundToDouble() / factor;

        final formatted = _formatNumber(
          displayAmount,
          currency.decimalDigits,
          currency.thousandsSeparator,
          currency.decimalSeparator,
        );

        final space = currency.spaceBetween ? ' ' : '';
        return currency.position == 'before'
            ? '${currency.symbol}$space$formatted'
            : '$formatted$space${currency.symbol}';
      },
      orElse: () => '\$${amount.toStringAsFixed(2)}',
    );
  }

  String _formatNumber(
    double value,
    int decimals,
    String thousandsSep,
    String decimalSep,
  ) {
    final parts = value.toStringAsFixed(decimals).split('.');
    final intPart = parts[0].replaceAllMapped(
      RegExp(r'(\d)(?=(\d{3})+(?!\d))'),
      (m) => '${m[1]}$thousandsSep',
    );
    return decimals > 0 ? '$intPart$decimalSep${parts[1]}' : intPart;
  }
}

// currency_state.dart
@freezed
class CurrencyState with _$CurrencyState {
  const factory CurrencyState.initial() = _Initial;
  const factory CurrencyState.loading() = _Loading;
  const factory CurrencyState.loaded({
    required List<Currency> currencies,
    required ExchangeRates rates,
    required String displayCurrency,
  }) = _Loaded;
  const factory CurrencyState.error(String message) = _Error;
}
```

### Price Display Widget

```dart
// lib/features/currency/presentation/widgets/price_display.dart
import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';

class PriceDisplay extends StatelessWidget {
  final double amountUSD;
  final bool showOriginal;
  final TextStyle? style;
  final TextStyle? originalStyle;

  const PriceDisplay({
    super.key,
    required this.amountUSD,
    this.showOriginal = false,
    this.style,
    this.originalStyle,
  });

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<CurrencyCubit, CurrencyState>(
      builder: (context, state) {
        final cubit = context.read<CurrencyCubit>();
        final primary = cubit.formatPrice(amountUSD);

        return Row(
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(primary, style: style ?? Theme.of(context).textTheme.titleMedium),
            if (showOriginal && state is _Loaded && state.displayCurrency != 'USD') ...[
              const SizedBox(width: 4),
              Text(
                '(${cubit.formatPrice(amountUSD, currencyCode: 'USD')})',
                style: originalStyle ??
                    Theme.of(context).textTheme.bodySmall?.copyWith(
                          color: Theme.of(context).colorScheme.outline,
                        ),
              ),
            ],
          ],
        );
      },
    );
  }
}

// Usage:
// PriceDisplay(amountUSD: product.price)  // → "1,450,000 ل.س" or "$100.00"
// PriceDisplay(amountUSD: 100, showOriginal: true)  // → "1,450,000 ل.س ($100.00)"
```

### Currency Selector Widget

```dart
// lib/features/currency/presentation/widgets/currency_selector.dart
class CurrencySelector extends StatelessWidget {
  const CurrencySelector({super.key});

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<CurrencyCubit, CurrencyState>(
      builder: (context, state) {
        return state.maybeWhen(
          loaded: (currencies, _, displayCurrency) {
            return DropdownButton<String>(
              value: displayCurrency,
              underline: const SizedBox(),
              items: currencies.map((c) {
                return DropdownMenuItem(
                  value: c.code,
                  child: Text('${c.symbol} ${c.code}'),
                );
              }).toList(),
              onChanged: (code) {
                if (code != null) {
                  context.read<CurrencyCubit>().setDisplayCurrency(code);
                }
              },
            );
          },
          orElse: () => const SizedBox(),
        );
      },
    );
  }
}
// Place in AppBar actions or Settings screen
```

---

## Deep Linking & App Links

### Overview

When a user opens any Call Me web page on a mobile device:
1. **App not installed:** A smart banner appears prompting to install from App Store / Play Store
2. **App installed:** The OS prompts the user to open the content directly in the app
3. **Deferred deep link:** If the user installs after clicking a link, the app opens to the exact page

### URL Scheme & Routes Mapping

All web store routes map to corresponding mobile screens:

| Web URL | Mobile Route | Screen |
|---------|-------------|--------|
| `callme.com/products` | `/products` | Product List |
| `callme.com/products/{slug}` | `/products/{id}` | Product Detail |
| `callme.com/categories/{slug}` | `/categories/{id}` | Category Products |
| `callme.com/brands/{slug}` | `/brands/{id}` | Brand Products |
| `callme.com/collections/{slug}` | `/collections/{id}` | Collection |
| `callme.com/cart` | `/cart` | Cart |
| `callme.com/orders/{id}` | `/orders/{id}` | Order Detail |
| `callme.com/wishlist` | `/wishlist` | Wishlist |
| `callme.com/profile` | `/profile` | Profile |
| `callme.com/search?q={query}` | `/search?q={query}` | Search Results |

### Android App Links Configuration

```xml
<!-- android/app/src/main/AndroidManifest.xml -->
<activity android:name=".MainActivity"
    android:launchMode="singleTask">
    
    <!-- Deep link intent filter -->
    <intent-filter android:autoVerify="true">
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        
        <!-- HTTPS links -->
        <data android:scheme="https"
              android:host="callme.com" />
        <data android:scheme="https"
              android:host="www.callme.com" />
    </intent-filter>
    
    <!-- Custom scheme for fallback -->
    <intent-filter>
        <action android:name="android.intent.action.VIEW" />
        <category android:name="android.intent.category.DEFAULT" />
        <category android:name="android.intent.category.BROWSABLE" />
        <data android:scheme="callme"
              android:host="open" />
    </intent-filter>
</activity>
```

### iOS Universal Links Configuration

```json
// ios/Runner/Runner.entitlements
{
  "com.apple.developer.associated-domains": [
    "applinks:callme.com",
    "applinks:www.callme.com"
  ]
}
```

### Server-Side Verification Files

Hosted on `callme.com` for OS verification:

```json
// https://callme.com/.well-known/assetlinks.json (Android)
[{
  "relation": ["delegate_permission/common.handle_all_urls"],
  "target": {
    "namespace": "android_app",
    "package_name": "com.callme.app",
    "sha256_cert_fingerprints": ["SHA256_FINGERPRINT_HERE"]
  }
}]
```

```json
// https://callme.com/.well-known/apple-app-site-association (iOS)
{
  "applinks": {
    "apps": [],
    "details": [{
      "appID": "TEAM_ID.com.callme.app",
      "paths": [
        "/products/*",
        "/categories/*",
        "/brands/*",
        "/collections/*",
        "/cart",
        "/orders/*",
        "/wishlist",
        "/profile",
        "/search*"
      ]
    }]
  }
}
```

### GoRouter Deep Link Handling

```dart
// lib/router.dart — updated with deep link support
import 'package:go_router/go_router.dart';

final router = GoRouter(
  initialLocation: '/splash',
  
  // Deep link handling — convert web URLs to app routes
  redirect: (context, state) {
    final uri = state.uri;
    final isLoggedIn = authBloc.state is Authenticated;
    
    // Protected routes
    final protectedRoutes = ['/cart', '/checkout', '/orders', '/profile', '/wishlist'];
    final isProtected = protectedRoutes.any((r) => uri.path.startsWith(r));
    if (isProtected && !isLoggedIn) return '/login?redirect=${uri.path}';
    
    return null;
  },
  
  routes: [
    // ... all existing routes ...
  ],
);

// Deep link resolution service
class DeepLinkService {
  final Dio _dio;
  
  /// Resolve a web slug to a mobile ID (products use slug on web, ID on mobile)
  Future<String?> resolveProductSlug(String slug) async {
    try {
      final response = await _dio.get('/products/resolve', 
        queryParameters: {'slug': slug});
      return response.data['data']['id'];
    } catch (_) {
      return null;
    }
  }
  
  /// Parse incoming deep link URI and navigate
  Future<void> handleDeepLink(Uri uri) async {
    final path = uri.path;
    final router = GetIt.I<GoRouter>();
    
    // Map web paths to app routes
    if (path.startsWith('/products/')) {
      final slug = path.split('/').last;
      final id = await resolveProductSlug(slug);
      if (id != null) router.push('/products/$id');
    } else if (path.startsWith('/categories/')) {
      final slug = path.split('/').last;
      router.push('/categories/$slug');
    } else if (path.startsWith('/brands/')) {
      final slug = path.split('/').last;
      router.push('/brands/$slug');
    } else if (path.startsWith('/collections/')) {
      final slug = path.split('/').last;
      router.push('/collections/$slug');
    } else if (path.startsWith('/orders/')) {
      final id = path.split('/').last;
      router.push('/orders/$id');
    } else if (path == '/cart') {
      router.push('/cart');
    } else if (path == '/wishlist') {
      router.push('/wishlist');
    } else if (path.startsWith('/search')) {
      final query = uri.queryParameters['q'] ?? '';
      router.push('/search?q=$query');
    } else {
      // Fallback: open home
      router.push('/home');
    }
  }
}
```

### Deep Link Initialization

```dart
// lib/main.dart — initialize deep link listeners
import 'package:app_links/app_links.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // ... existing init ...
  
  // Initialize deep link handling
  final appLinks = AppLinks();
  final deepLinkService = GetIt.I<DeepLinkService>();
  
  // Handle link when app is already running (foreground)
  appLinks.uriLinkStream.listen((Uri uri) {
    deepLinkService.handleDeepLink(uri);
  });
  
  // Handle initial link (app was launched from link)
  final initialUri = await appLinks.getInitialLink();
  if (initialUri != null) {
    // Delay to allow app to fully initialize
    WidgetsBinding.instance.addPostFrameCallback((_) {
      deepLinkService.handleDeepLink(initialUri);
    });
  }
  
  runApp(const CallMeApp());
}
```

### Deferred Deep Links

For users who don't have the app installed, use Firebase Dynamic Links (optional) or a custom solution:

```dart
// Deferred deep link flow:
// 1. User clicks callme.com/products/iphone-15 on mobile browser
// 2. Smart banner shows "Open in Call Me app" / "Install Call Me"
// 3. User installs app from store
// 4. On first launch, app checks for deferred deep link
// 5. App navigates to the product page

class DeferredDeepLinkService {
  Future<Uri?> getDeferredLink() async {
    // Option A: Firebase Dynamic Links
    final dynamicLink = await FirebaseDynamicLinks.instance.getInitialLink();
    if (dynamicLink != null) return dynamicLink.link;
    
    // Option B: Clipboard-based (last resort)
    final clipboardData = await Clipboard.getData('text/plain');
    if (clipboardData?.text?.contains('callme.com') == true) {
      return Uri.tryParse(clipboardData!.text!);
    }
    
    return null;
  }
}
```

### Phase 1: Foundation

- [ ] Create Flutter project with `flutter create --org com.callme call_me_app_mobile`
- [ ] Set up clean architecture folder structure: `data/`, `domain/`, `presentation/` per feature
- [ ] Configure `GetIt` + `Injectable` for DI — register all repositories, data-sources, BLoCs
- [ ] Create `Dio` HTTP client with `BaseOptions(baseUrl: ENV.apiUrl, connectTimeout: 15s)`
- [ ] Add `AuthInterceptor` (auto-attach Bearer token from secure storage)
- [ ] Add `RetryInterceptor` (retry on 5xx up to 3 times with exponential backoff)
- [ ] Add `LoggingInterceptor` (debug-only request/response logging)
- [ ] Configure `GoRouter` with `ShellRoute` for bottom nav, `redirect` for auth guards
- [ ] Build core reusable widgets:
  - `AppButton` (primary, secondary, outlined, loading state, disabled state)
  - `AppTextField` (label, hint, error, prefix/suffix icon, obscure toggle)
  - `LoadingOverlay` (semi-transparent overlay with `CircularProgressIndicator`)
  - `ErrorView` (icon + message + retry button, accepts `VoidCallback onRetry`)
  - `EmptyView` (icon + message, used for empty lists/search results)
  - `AppCachedImage` (wraps `cached_network_image` with placeholder + error)
- [ ] Hive local storage: init `Hive.initFlutter()`, register adapters, open boxes: `settings`, `cache`, `auth`
- [ ] Theme system: define `AppTheme.light()` and `AppTheme.dark()` with `ColorScheme.fromSeed()`
- [ ] Set up `connectivity_plus` stream — expose `ConnectivityCubit` for offline banners
- [ ] Define `Failure` abstract class, `ServerFailure`, `NetworkFailure`, `CacheFailure` subtypes
- [ ] Configure `analysis_options.yaml` — enable strict lints: `prefer_const_constructors`, `avoid_dynamic_calls`, `unawaited_futures`
- [ ] **Tests:**
  - [ ] Unit: `DioClient` interceptor tests (token attach, 401 refresh, retry logic)
  - [ ] Unit: `Failure` classes — verify correct messages and equality
  - [ ] Widget: each core widget renders correctly (golden tests for `AppButton` all states)
  - [ ] Widget: `ErrorView` retry button fires callback
  - [ ] Widget: `EmptyView` displays correct message
  - [ ] Unit: `ConnectivityCubit` emits online/offline states

### Phase 2: Auth

- [ ] Create `AuthRepository` (interface) + `AuthRepositoryImpl` (calls auth-service endpoints)
- [ ] POST `/auth/register` — payload: `{name, email, password, password_confirmation, phone}`
- [ ] POST `/auth/login` — payload: `{email, password, device_name}` → returns JWT
- [ ] POST `/auth/forgot-password` — payload: `{email}` → triggers OTP email
- [ ] POST `/auth/verify-otp` — payload: `{email, otp}` → returns reset token
- [ ] POST `/auth/reset-password` — payload: `{token, password, password_confirmation}`
- [ ] POST `/auth/refresh` — sends refresh token → new access token pair
- [ ] POST `/auth/logout` — invalidates current token
- [ ] Create `AuthBloc`: events `LoginRequested`, `RegisterRequested`, `LogoutRequested`, `CheckAuth`, `RefreshToken`
- [ ] States: `AuthInitial`, `AuthLoading`, `Authenticated(user)`, `Unauthenticated`, `AuthError(message)`
- [ ] Login screen: email + password fields, "Forgot Password?" link, login button, "Register" link
- [ ] Register screen: name, email, phone, password, confirm password, terms checkbox
- [ ] Forgot password screen: email input → send OTP → enter OTP → new password
- [ ] Secure token storage: use `flutter_secure_storage` for access + refresh tokens
- [ ] Token refresh interceptor: on 401, pause queue, refresh token, replay failed requests
- [ ] Biometric auth: `local_auth` — check `canCheckBiometrics`, prompt `authenticate()`, store flag in Hive
- [ ] Auto-login on app start: `CheckAuth` event reads token, validates expiry, fetches `/auth/me`
- [ ] **Tests:**
  - [ ] Unit: `AuthRepositoryImpl` — mock Dio, verify all 7 endpoints called correctly
  - [ ] Unit: `AuthBloc` — test all event→state transitions (login success, login failure, logout, refresh)
  - [ ] Unit: Token refresh interceptor — mock 401 → refresh → retry flow
  - [ ] Widget: Login screen — renders fields, validates empty email/password, shows error snackbar
  - [ ] Widget: Register screen — validates password match, phone format, terms checkbox required
  - [ ] Widget: Forgot password flow — 3-step wizard navigation
  - [ ] Integration: Full login→home→logout flow with mock API

### Phase 3: Home & Browse

- [ ] `HomeBloc`: events `LoadHome`, states `HomeLoading`, `HomeLoaded(sliders, banners, featured, newArrivals, bestSellers)`
- [ ] GET `/home` endpoint — returns slider images, banners, featured products, collections
- [ ] Home screen layout: `CustomScrollView` with slivers:
  - `SliverAppBar` (collapsing with search bar + cart icon with badge)
  - Image slider (`PageView.builder` with `Timer.periodic` auto-scroll every 5s, dot indicators)
  - "Categories" horizontal scroll row (circular icons + label)
  - "Featured Products" horizontal list (`SizedBox(height: 260)` cards)
  - Promotional banner (full-width image, tappable → deep link)
  - "New Arrivals" 2-column grid (first 6 items + "See All" button)
  - "Best Sellers" horizontal list
- [ ] Category grid screen: `GridView.builder` with `crossAxisCount: 3`, category image + name
- [ ] Category products screen: products filtered by category, with sub-category chips
- [ ] Brand products screen: brand header (logo + description) + product grid
- [ ] Collection screen: themed collection with banner + product list
- [ ] `ProductListBloc`: infinite scroll pagination (`page`, `perPage: 20`) using `ScrollController`
- [ ] Product card widget: image, title (2 lines max), price (uses `PriceDisplay`), rating stars, wishlist heart icon, "Add to Cart" button
- [ ] Filter drawer (`Drawer`): price range slider, category checkboxes, brand checkboxes, rating filter, in-stock toggle, sort dropdown
- [ ] `SearchBloc`: events `SearchQueryChanged(query)` with debounce (500ms), `LoadSuggestions`
- [ ] Search screen: `TextField` with `autofocus: true`, live suggestions dropdown, recent searches (Hive, max 20)
- [ ] Barcode scanner: `mobile_scanner` package → scan → call `GET /products/barcode/{code}` → navigate to product
- [ ] **Tests:**
  - [ ] Unit: `HomeBloc` — mock repository, verify `HomeLoaded` has all sections, test error state
  - [ ] Unit: `ProductListBloc` — test pagination (page 1 load, page 2 append, no more pages), filter changes reset page
  - [ ] Unit: `SearchBloc` — test debounce behavior, suggestion loading, history save/clear
  - [ ] Widget: Home screen — verify all sections render, slider auto-advances, category tap navigates
  - [ ] Widget: Product card — renders price, title, image; heart toggle fires event; add-to-cart fires event
  - [ ] Widget: Filter drawer — price range slider updates, checkboxes toggle, apply button sends filters
  - [ ] Widget: Search screen — typing shows suggestions, tapping suggestion navigates, history displays
  - [ ] Integration: Home → category → product list → product detail navigation flow

### Phase 4: Product Detail

- [ ] `ProductDetailBloc`: events `LoadProduct(id)`, `SelectVariant(variantId)`, states with full product data
- [ ] GET `/products/{id}` — returns product with images, variants, specs, reviews summary, related products
- [ ] Product detail screen layout: `CustomScrollView` with slivers:
  - Image gallery: `PageView` with `InteractiveViewer` for pinch-to-zoom, dot indicators, fullscreen on tap
  - Product title + brand name
  - `PriceDisplay` widget (original price with strikethrough if discounted)
  - Variant selector: color swatches (`GestureDetector` + `Container` with border), size chips (`ChoiceChip`)
  - Stock indicator ("In Stock" green / "Out of Stock" red / "Low Stock — only 3 left" orange)
  - Quantity selector (- / count / + buttons, max = stock)
  - "Add to Cart" button (full-width, disabled if out of stock, loading state)
  - "Add to Wishlist" heart icon button (toggle, optimistic update)
  - Expandable description (`ExpansionTile`)
  - Specifications table (`Table` widget with alternating row colors)
  - Reviews section: average rating, rating distribution bar chart, top 3 reviews, "See All Reviews" button
  - Related products horizontal list
  - "Share" button — `share_plus` with product URL + image
- [ ] **Tests:**
  - [ ] Unit: `ProductDetailBloc` — test load success/failure, variant selection updates state, price recalculation
  - [ ] Widget: Image gallery — swipe changes page, pinch-to-zoom works, dots update
  - [ ] Widget: Variant selector — tapping color/size updates selection, out-of-stock variants grayed out
  - [ ] Widget: Quantity selector — increment/decrement within bounds, doesn't go below 1 or above stock
  - [ ] Widget: Add to cart button — disabled when out of stock, shows loading spinner during API call
  - [ ] Widget: Review section — renders stars, distribution bars, review cards
  - [ ] Golden: Product detail screen matches design in both LTR and RTL

### Phase 5: Cart & Checkout

- [ ] `CartBloc`: events `LoadCart`, `AddItem(productId, variantId, qty)`, `UpdateQuantity(itemId, qty)`, `RemoveItem(itemId)`, `ApplyCoupon(code)`, `RemoveCoupon`
- [ ] Cart screen: `ListView.builder` of cart items + sticky bottom summary bar
- [ ] Cart item tile: product image (64x64), title, variant info, price, quantity stepper, swipe-to-delete (`Dismissible`)
- [ ] Cart summary: subtotal, discount line (if coupon), shipping estimate, tax, total — all using `PriceDisplay`
- [ ] Coupon input: `TextField` + "Apply" button, success/error feedback, applied coupon chip with remove
- [ ] `CheckoutBloc`: events `SelectAddress`, `SelectShipping`, `SelectPayment`, `PlaceOrder`
- [ ] Checkout screen: `Stepper` widget with 4 steps:
  1. **Address**: saved addresses list (`RadioListTile`) + "Add New Address" button
  2. **Shipping**: shipping methods from `GET /shipping-methods` with price + estimated days
  3. **Payment**: radio buttons for available methods (Stripe card, COD) — check feature toggle
  4. **Review**: order summary, edit buttons per section, "Place Order" button
- [ ] Address form: name, phone, street, city, area, building, floor, notes, map pin (`flutter_map` + `latlong2`)
- [ ] Map picker: `FlutterMap` with draggable marker, reverse geocode with `geocoding` package, confirm button
- [ ] Stripe payment: `flutter_stripe` package — create `PaymentIntent` via backend, show `PaymentSheet`, confirm
- [ ] Order confirmation screen: animated checkmark (Lottie), order number, "View Order" + "Continue Shopping"
- [ ] Empty cart state: illustration + "Start Shopping" button → navigate to home
- [ ] **Tests:**
  - [ ] Unit: `CartBloc` — add item (new + existing qty merge), update qty, remove, apply valid/invalid coupon, calculate totals
  - [ ] Unit: `CheckoutBloc` — step validation (address required, shipping required), place order success/failure
  - [ ] Widget: Cart item tile — swipe to delete shows confirmation, quantity stepper updates
  - [ ] Widget: Cart summary — totals calculate correctly, discount shows with coupon
  - [ ] Widget: Checkout stepper — can't proceed without selecting address, shipping
  - [ ] Widget: Address form — validates required fields (name, phone, street), shows map picker
  - [ ] Widget: Order confirmation — displays order number, animation plays
  - [ ] Integration: Add to cart → update qty → apply coupon → checkout → place order flow

### Phase 6: Orders & Profile

- [ ] `OrdersBloc`: events `LoadOrders(status)`, `LoadOrderDetail(id)`, `CancelOrder(id)`, `ReorderItems(orderId)`
- [ ] GET `/orders?status=pending|processing|delivered|cancelled&page=1` — paginated
- [ ] Orders screen: `TabBarView` with 3 tabs (Active, Completed, Cancelled), each tab has paginated list
- [ ] Order card: order #, date, status badge (color-coded), item count, total, "View Details" button
- [ ] Order detail screen: order timeline (`Stepper` vertical), items list, payment info, shipping address, totals
- [ ] Order timeline widget: statuses with timestamps (Placed → Confirmed → Shipped → Delivered), each with icon + time
- [ ] Order tracking map: if status=shipped, show `FlutterMap` with delivery route polyline + driver marker (WebSocket position updates)
- [ ] "Cancel Order" button (only if status=pending): confirmation dialog → `POST /orders/{id}/cancel`
- [ ] "Reorder" button: adds all items back to cart → navigate to cart
- [ ] `WishlistBloc`: events `LoadWishlist`, `ToggleWishlist(productId)` (optimistic update with rollback on error)
- [ ] Wishlist screen: grid of product cards with remove button, "Move to Cart" button per item
- [ ] `ProfileBloc`: events `LoadProfile`, `UpdateProfile(data)`, `UploadAvatar(file)`
- [ ] Profile screen: avatar (circular with camera icon overlay), name, email, phone, "Edit" button
- [ ] Edit profile screen: `Form` with name, phone, email (readonly), avatar upload (`image_picker`)
- [ ] Address management screen: list of saved addresses, swipe to delete, "Add New" FAB, set default address
- [ ] Settings screen: language selector, currency selector, dark mode toggle, notification preferences, biometric toggle, about, logout
- [ ] **Tests:**
  - [ ] Unit: `OrdersBloc` — load orders per tab, cancel order updates list, reorder creates cart items
  - [ ] Unit: `WishlistBloc` — toggle adds/removes, optimistic update rolls back on API error
  - [ ] Unit: `ProfileBloc` — load profile, update fields, avatar upload progress
  - [ ] Widget: Orders screen — tab switching, order cards render status badge with correct color
  - [ ] Widget: Order detail — timeline shows correct steps, items list matches order
  - [ ] Widget: Wishlist — remove button removes with animation, "Move to Cart" button works
  - [ ] Widget: Profile — avatar displays, edit form validates phone format
  - [ ] Widget: Settings — language switch triggers `LocaleBloc`, dark mode toggle changes theme
  - [ ] Integration: Profile → edit → save → profile updated flow

### Phase 7: Notifications & Reviews

- [ ] FCM setup: add `firebase_messaging` + `firebase_core`, run `flutterfire configure`
- [ ] Register device token: `POST /devices` with `{token, platform: 'ios'|'android', device_name}`
- [ ] Foreground notification handler: show `flutter_local_notifications` with channel "Call Me Orders"
- [ ] Background notification handler: `@pragma('vm:entry-point')` top-level function
- [ ] Notification tap → deep link: extract `route` from FCM data payload → `GoRouter.push(route)`
- [ ] Notification types: order_update (→ order detail), promotion (→ product/collection), price_drop (→ product), system (→ notification center)
- [ ] Notification center screen: `ListView` with unread indicator (blue dot), mark as read on tap, "Mark All Read" in AppBar
- [ ] `NotificationBloc`: events `LoadNotifications`, `MarkRead(id)`, `MarkAllRead`
- [ ] Permission request: `requestPermission()` on first launch, handle denied/provisional states
- [ ] `ReviewBloc`: events `LoadProductReviews(productId, page)`, `SubmitReview(productId, rating, comment, images)`
- [ ] Write review screen: star rating selector (tappable stars), text area, image picker (max 5 images), submit button
- [ ] Rating input widget: 5 `GestureDetector` stars, half-star support, size configurable
- [ ] Image upload for review: `image_picker` → compress with `flutter_image_compress` → upload to `POST /reviews/{id}/images`
- [ ] Review validation: minimum 1 star, comment optional, max 5 images (each ≤5MB)
- [ ] **Tests:**
  - [ ] Unit: `NotificationBloc` — load notifications, mark read updates unread count, mark all read
  - [ ] Unit: `ReviewBloc` — submit review with/without images, validation errors
  - [ ] Unit: FCM data payload parsing — verify all notification types route correctly
  - [ ] Widget: Notification center — unread dot shows/hides, tap marks read, pull to refresh
  - [ ] Widget: Write review — star rating changes on tap, image picker opens, validation message for 0 stars
  - [ ] Widget: Rating input — renders correct filled/empty stars, supports half-star display
  - [ ] Integration: Notification tap → navigates to correct screen based on type

### Phase 8: Polish & OTA

- [ ] Dynamic theming: fetch `GET /settings/theme` → `ThemeBloc` updates `ColorScheme.fromSeed(seedColor)`, cache in Hive
- [ ] Shorebird OTA: `shorebird init`, add update check on app resume, show "Update Available" snackbar, `ShorebirdUpdater.update()`
- [ ] Offline caching strategy: Hive boxes per feature (`products_cache`, `orders_cache`), TTL 30 minutes, stale-while-revalidate pattern
- [ ] Shimmer loading skeletons: `shimmer` package — create `ProductCardSkeleton`, `OrderCardSkeleton`, `HomeScreenSkeleton`
- [ ] Lottie animations: empty cart, order success, loading, error, no results — store `.json` files in `assets/animations/`
- [ ] Pull to refresh: `RefreshIndicator` on all list screens, triggers BLoC reload event
- [ ] Responsive layouts: use `LayoutBuilder` — phone (<600dp): single column, tablet (≥600dp): 2-column master-detail
- [ ] Dark mode: `ThemeMode.system` default, manual toggle in settings, persist in Hive
- [ ] Onboarding screens: 3 pages with `PageView` (Welcome, Browse, Enjoy), skip button, "Get Started" on final page, show once (Hive flag)
- [ ] App icon: `flutter_launcher_icons` config in `pubspec.yaml`, separate iOS/Android icons
- [ ] Splash screen: `flutter_native_splash` — brand color background + logo, 2s minimum display
- [ ] Accessibility: semantic labels on all images, touch targets ≥48dp, `Semantics` widgets, screen reader testing
- [ ] Performance profiling: `flutter run --profile`, check `WidgetRebuildTracker`, no >16ms frames, lazy image loading
- [ ] **Tests:**
  - [ ] Unit: `ThemeBloc` — applies remote theme, falls back to default on error, caches theme
  - [ ] Unit: Offline cache — stores data, respects TTL, returns stale data when offline
  - [ ] Widget: Shimmer skeletons — match layout of actual content cards (golden tests)
  - [ ] Widget: Onboarding — 3 pages swipe, skip button works, "Get Started" on last page
  - [ ] Widget: Dark mode — all screens render correctly in dark theme (golden tests)
  - [ ] Integration: Responsive layout — phone shows single column, tablet shows master-detail
  - [ ] Accessibility: run `flutter test --accessibility` on all screens
  - [ ] Performance: `WidgetTest.pumpAndSettle()` completes within 2 seconds for all screens

### Phase 9: Localization (AR/EN)

- [ ] Add dependencies: `flutter_localizations` (SDK), `intl: any` in `pubspec.yaml`
- [ ] Create `l10n.yaml`: `arb-dir: lib/l10n`, `template-arb-file: app_en.arb`, `output-localization-file: app_localizations.dart`
- [ ] Create `lib/l10n/app_en.arb` with ALL UI strings (see Localization section above for full key list)
- [ ] Create `lib/l10n/app_ar.arb` with ALL Arabic translations (see Localization section above for full key list)
- [ ] `LocaleBloc`: events `ChangeLocale(locale)`, `LoadSavedLocale` — persist in Hive key `app_locale`
- [ ] Language selector widget in Settings screen: `ListTile` with flag icons (🇺🇸 English / 🇸🇦 العربية)
- [ ] RTL layout validation: test every screen in AR — verify text alignment, icon positions, drawer side, swipe direction
- [ ] Replace ALL `EdgeInsets` with `EdgeInsetsDirectional` (start/end instead of left/right)
- [ ] Replace ALL `TextAlign.left/right` with `TextAlign.start/end`
- [ ] Replace ALL `Alignment.centerLeft/Right` with `AlignmentDirectional.centerStart/End`
- [ ] Dio interceptor: add `Accept-Language: $locale` header to every API request
- [ ] Localized push notifications: server sends AR/EN content based on user's saved locale preference
- [ ] ICU plural rules for Arabic: `zero`, `one`, `two`, `few` (3-10), `many` (11-99), `other` (100+)
- [ ] Date/time formatting: `DateFormat.yMMMd(locale)` for dates, `DateFormat.jm(locale)` for times
- [ ] Number formatting: `NumberFormat.decimalPattern(locale)` for quantities
- [ ] **Tests:**
  - [ ] Unit: `LocaleBloc` — change locale updates state, persists to Hive, loads saved locale on start
  - [ ] Unit: Dio `Accept-Language` interceptor — verify header set to current locale
  - [ ] Widget: Every screen renders correctly in both EN and AR (golden tests for both)
  - [ ] Widget: RTL layout — verify `EdgeInsetsDirectional` applied, no hardcoded left/right
  - [ ] Widget: Language selector — shows current selection, switching reloads all strings
  - [ ] Unit: ICU plural rules — test Arabic plurals: 0 items, 1 item, 2 items, 5 items, 15 items, 100 items
  - [ ] Integration: Switch locale → all screens update → API requests include new Accept-Language header

### Phase 10: Feature Toggles

- [ ] `FeatureToggle` model: `{key: String, enabled: bool, metadata: Map?}` with Freezed
- [ ] `FeatureToggleRepository`: `GET /feature-toggles?app=mobile` → returns list of toggles
- [ ] `FeatureToggleCubit`: `loadToggles()`, `isEnabled(key)`, `getMetadata(key)`
- [ ] Fetch toggles on app launch in `main.dart` after auth check — await before `runApp`
- [ ] Cache toggles in Hive box `feature_toggles` — use cached values when offline
- [ ] Conditional rendering with extension: `context.isFeatureEnabled('wishlist')` → show/hide wishlist tab
- [ ] Toggle keys used: `wishlist`, `reviews`, `coupons`, `tax_display`, `cod_payment`, `stripe_payment`, `barcode_scanner`, `order_tracking`, `dark_mode`, `push_notifications`
- [ ] Hide entire bottom nav tab if feature disabled (e.g., wishlist tab hidden)
- [ ] Hide payment methods in checkout if toggled off (COD / Stripe)
- [ ] WebSocket listener: subscribe to `feature-toggles` channel, on `FeatureToggleUpdated` → reload toggles
- [ ] Feature toggle fallback: if API fails and no cache, default all toggles to `enabled: true`
- [ ] **Tests:**
  - [ ] Unit: `FeatureToggleCubit` — load from API, load from cache when offline, default to enabled on error
  - [ ] Unit: `FeatureToggleRepository` — mock API response, verify correct parsing
  - [ ] Widget: Wishlist tab hidden when `wishlist` toggle disabled
  - [ ] Widget: Review section hidden on product detail when `reviews` toggle disabled
  - [ ] Widget: Coupon input hidden in cart when `coupons` toggle disabled
  - [ ] Widget: Payment methods in checkout reflect toggle state
  - [ ] Integration: Toggle change via WebSocket → UI updates in real-time without restart

### Phase 11: Currency Support

- [ ] `Currency` model (Freezed): `{code, name, nameAr, symbol, position, decimals, thousandsSep, decimalSep, isDefault, isActive}`
- [ ] `ExchangeRates` model: `{baseCurrency, rates: Map<String, RateInfo>}`
- [ ] `RateInfo` model: `{rate: double, inverseRate: double, lastUpdated: DateTime}`
- [ ] `CurrencyRepository`: `GET /currencies` + `GET /currencies/rates?base=USD`
- [ ] `CurrencyCubit` methods: `loadCurrencies()`, `loadRates()`, `setDisplayCurrency(code)`, `convert(amount, from, to)`, `formatPrice(amount, {currencyCode})`
- [ ] Provide `CurrencyCubit` at app root via `BlocProvider` in `main.dart`, load currencies before first frame
- [ ] `PriceDisplay` widget: auto-converts USD to display currency, optional `showOriginal` prop shows `($100.00)` alongside
- [ ] `CurrencySelector` widget: `DropdownButton<String>` showing symbol + code, placed in AppBar actions or Settings
- [ ] Replace ALL hardcoded `$` price strings with `PriceDisplay(amountUSD: product.price)` throughout app
- [ ] Hive caching: `currencies_box` for currency list, `exchange_rates_box` for rates — TTL 1 hour
- [ ] Auto-refresh rates on app resume: implement `WidgetsBindingObserver.didChangeAppLifecycleState` → reload rates
- [ ] WebSocket listener: subscribe to `currencies` channel, on `ExchangeRateUpdated` → `loadRates()`
- [ ] SYP formatting: 0 decimal places, symbol `ل.س` after amount, comma thousands separator (e.g., `1,450,000 ل.س`)
- [ ] Persist display currency preference in Hive key `display_currency` — load on startup
- [ ] Currency in receipts/invoices: show both USD and converted amount if user's currency ≠ USD
- [ ] **Tests:**
  - [ ] Unit: `CurrencyCubit.convert(100, 'USD', 'SYP')` — verify correct multiplication by rate
  - [ ] Unit: `CurrencyCubit.formatPrice(100)` — verify SYP formatting: `"1,450,000 ل.س"` (0 decimals, symbol after)
  - [ ] Unit: `CurrencyCubit.formatPrice(99.99, currencyCode: 'USD')` — verify `"$99.99"`
  - [ ] Unit: `CurrencyRepository` — mock API, verify caching/TTL behavior
  - [ ] Widget: `PriceDisplay` — renders converted price, shows original when `showOriginal: true`
  - [ ] Widget: `CurrencySelector` — dropdown shows all active currencies, selection persists
  - [ ] Widget: Product card uses `PriceDisplay` — no hardcoded `$` anywhere
  - [ ] Integration: Change currency → all prices on screen update → navigate to new screen → price still converted

### Phase 12: Deep Linking & App Links

- [ ] Add `app_links: ^6.0.0` dependency in `pubspec.yaml`
- [ ] Create `DeepLinkService` class in `lib/core/services/deep_link_service.dart`
- [ ] Implement `handleDeepLink(Uri)` — map web URLs to GoRouter paths (see routing table above)
- [ ] Implement `resolveProductSlug(slug)` — call `GET /products/resolve?slug=` to get product ID
- [ ] Initialize `AppLinks()` in `main.dart` — listen to `uriLinkStream` for foreground links
- [ ] Handle initial link (`getInitialLink()`) — delay with `addPostFrameCallback` to ensure router ready
- [ ] Android: Add `<intent-filter android:autoVerify="true">` to `AndroidManifest.xml` for `callme.com`
- [ ] Android: Add custom scheme `callme://open/*` intent filter as fallback
- [ ] iOS: Add `applinks:callme.com` to Runner.entitlements Associated Domains
- [ ] iOS: Update `Info.plist` with `CFBundleURLSchemes` for `callme` custom scheme
- [ ] Backend: serve `/.well-known/assetlinks.json` with app's SHA256 fingerprint
- [ ] Backend: serve `/.well-known/apple-app-site-association` with Team ID + paths
- [ ] Deep link redirect guard: if deep link points to protected route and user unauthenticated → login screen with `redirect` param → after login navigate to original deep link
- [ ] Deferred deep link: on first app launch, check `FirebaseDynamicLinks.instance.getInitialLink()` → navigate if present
- [ ] FCM + deep link integration: notification tap payload includes `route` → `DeepLinkService.handleDeepLink`
- [ ] Handle invalid deep links gracefully: unknown paths → home screen, deleted products → "Product Not Found" screen
- [ ] **Tests:**
  - [ ] Unit: `DeepLinkService.handleDeepLink` — test all route mappings (products, categories, brands, cart, wishlist, search)
  - [ ] Unit: `resolveProductSlug` — mock API success (returns ID), API failure (returns null → home)
  - [ ] Unit: Auth redirect — protected deep link when unauthenticated saves redirect and navigates to login
  - [ ] Unit: Invalid deep link — unknown path navigates to home, not crash
  - [ ] Widget: Deep link to product detail — verify correct product loads
  - [ ] Integration: Cold launch with deep link URI → splash → auth check → navigate to deep link target
  - [ ] Integration: Foreground link received → navigates without full reload
  - [ ] Platform: Verify `AndroidManifest.xml` intent-filter parses correctly
  - [ ] Platform: Verify iOS entitlements contain correct `applinks` domain
