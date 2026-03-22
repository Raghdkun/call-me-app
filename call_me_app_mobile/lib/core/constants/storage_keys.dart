class StorageKeys {
  StorageKeys._();

  // Secure Storage
  static const String accessToken = 'access_token';
  static const String refreshToken = 'refresh_token';

  // Hive Boxes
  static const String settingsBox = 'settings_box';
  static const String cacheBox = 'cache_box';
  static const String searchHistoryBox = 'search_history_box';

  // Settings Keys
  static const String locale = 'app_locale';
  static const String language = 'app_language';
  static const String themeMode = 'theme_mode';
  static const String displayCurrency = 'display_currency';
  static const String onboardingComplete = 'onboarding_complete';
  static const String biometricEnabled = 'biometric_enabled';
  static const String notificationsEnabled = 'notifications_enabled';

  // Cache Keys
  static const String cachedCategories = 'cached_categories';
  static const String cachedBrands = 'cached_brands';
  static const String cachedCurrencies = 'cached_currencies';
  static const String cachedExchangeRates = 'cached_exchange_rates';
  static const String cachedTheme = 'cached_theme';
  static const String cachedFeatures = 'cached_features';
}
