class AppConstants {
  AppConstants._();

  static const String appName = 'Call Me';
  static const String appPackage = 'com.callme.app';

  // Pagination
  static const int defaultPageSize = 20;
  static const int searchDebounceMs = 500;
  static const int maxSearchHistory = 20;

  // Cache TTLs (in minutes)
  static const int productCacheTtl = 60;
  static const int categoryCacheTtl = 1440; // 24 hours
  static const int themeCacheTtl = 360; // 6 hours
  static const int currencyCacheTtl = 60;

  // Timeouts
  static const int connectTimeoutSeconds = 15;
  static const int receiveTimeoutSeconds = 15;

  // File
  static const int maxImageSize = 5 * 1024 * 1024; // 5MB
  static const int maxReviewImages = 5;

  // Map
  static const double defaultLatitude = 33.5138;
  static const double defaultLongitude = 36.2765;
  static const double defaultZoom = 13.0;
}
