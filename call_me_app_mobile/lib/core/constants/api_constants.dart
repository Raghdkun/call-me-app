class ApiConstants {
  ApiConstants._();

  static const String baseUrl = 'http://localhost:8000/api/v1';
  static const String authBaseUrl = 'http://localhost:8080/api/v1';

  // Auth
  static const String login = '/auth/login';
  static const String register = '/auth/register';
  static const String logout = '/auth/logout';
  static const String refreshToken = '/auth/refresh';
  static const String forgotPassword = '/auth/forgot-password';
  static const String verifyOtp = '/auth/verify-otp';
  static const String resetPassword = '/auth/reset-password';
  static const String me = '/auth/me';

  // Products
  static const String products = '/products';
  static const String categories = '/categories';
  static const String brands = '/brands';
  static const String collections = '/collections';

  // Cart
  static const String cart = '/cart';
  static const String cartItems = '/cart/items';
  static const String cartAdd = '/cart/items';
  static const String cartUpdate = '/cart/items';
  static const String cartRemove = '/cart/items';
  static const String cartClear = '/cart/clear';
  static const String cartCoupon = '/cart/coupon';

  // Orders
  static const String orders = '/orders';
  static const String checkout = '/checkout';
  static const String checkoutProcess = '/checkout/process';

  // Profile
  static const String profile = '/profile';
  static const String profileUpdate = '/profile';
  static const String passwordChange = '/profile/password';
  static const String addresses = '/addresses';

  // Wishlist
  static const String wishlist = '/wishlist';
  static const String wishlistAdd = '/wishlist';
  static const String wishlistRemove = '/wishlist';
  static const String wishlistCheck = '/wishlist/check';

  // Reviews
  static const String reviews = '/reviews';
  static String productReviews(String productId) =>
      '/products/$productId/reviews';

  // Search
  static const String search = '/search';
  static const String searchSuggest = '/search/suggest';

  // Notifications
  static const String notifications = '/notifications';
  static const String notificationsMarkRead = '/notifications/mark-read';
  static const String notificationsMarkAllRead = '/notifications/mark-all-read';
  static const String deviceTokens = '/notifications/devices';

  // Settings & Theme
  static const String publicSettings = '/settings/public';
  static const String theme = '/theme/mobile';
  static const String features = '/features';
  static const String currencies = '/currencies';
  static const String currencyRates = '/currencies/rates';
  static const String currencyConvert = '/currencies/convert';

  // Home
  static const String landing = '/landing';
  static const String banners = '/banners';
  static const String sliders = '/sliders';

  // Shipping
  static const String shippingCalculate = '/shipping/calculate';

  // Deep Link
  static const String deepLinkResolve = '/deep-link/resolve';
}
