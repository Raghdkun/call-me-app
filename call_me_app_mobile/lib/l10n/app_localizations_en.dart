// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for English (`en`).
class AppLocalizationsEn extends AppLocalizations {
  AppLocalizationsEn([String locale = 'en']) : super(locale);

  @override
  String get appTitle => 'Call Me';

  @override
  String get loading => 'Loading...';

  @override
  String get retry => 'Retry';

  @override
  String get cancel => 'Cancel';

  @override
  String get confirm => 'Confirm';

  @override
  String get save => 'Save';

  @override
  String get delete => 'Delete';

  @override
  String get edit => 'Edit';

  @override
  String get done => 'Done';

  @override
  String get ok => 'OK';

  @override
  String get yes => 'Yes';

  @override
  String get no => 'No';

  @override
  String get back => 'Back';

  @override
  String get next => 'Next';

  @override
  String get skip => 'Skip';

  @override
  String get seeAll => 'See All';

  @override
  String get close => 'Close';

  @override
  String get apply => 'Apply';

  @override
  String get clear => 'Clear';

  @override
  String get share => 'Share';

  @override
  String get copyLink => 'Copy Link';

  @override
  String get home => 'Home';

  @override
  String get categories => 'Categories';

  @override
  String get cart => 'Cart';

  @override
  String get profile => 'Profile';

  @override
  String get wishlist => 'Wishlist';

  @override
  String get orders => 'Orders';

  @override
  String get settings => 'Settings';

  @override
  String get notifications => 'Notifications';

  @override
  String get login => 'Login';

  @override
  String get register => 'Register';

  @override
  String get logout => 'Logout';

  @override
  String get email => 'Email';

  @override
  String get password => 'Password';

  @override
  String get confirmPassword => 'Confirm Password';

  @override
  String get forgotPassword => 'Forgot Password?';

  @override
  String get resetPassword => 'Reset Password';

  @override
  String get fullName => 'Full Name';

  @override
  String get phone => 'Phone Number';

  @override
  String get enterOtp => 'Enter OTP';

  @override
  String otpSent(String email) {
    return 'OTP sent to $email';
  }

  @override
  String get loginSuccess => 'Welcome back!';

  @override
  String get registerSuccess => 'Account created successfully';

  @override
  String get logoutConfirm => 'Are you sure you want to logout?';

  @override
  String get dontHaveAccount => 'Don\'t have an account?';

  @override
  String get alreadyHaveAccount => 'Already have an account?';

  @override
  String get agreeToTerms => 'I agree to the Terms & Conditions';

  @override
  String get biometricLogin => 'Login with Biometrics';

  @override
  String get biometricPrompt => 'Authenticate to login';

  @override
  String get search => 'Search products...';

  @override
  String get searchResults => 'Search Results';

  @override
  String get noResults => 'No results found';

  @override
  String get recentSearches => 'Recent Searches';

  @override
  String get clearHistory => 'Clear History';

  @override
  String searchResultsFor(String query) {
    return 'Results for \"$query\"';
  }

  @override
  String resultsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count results',
      one: '1 result',
      zero: 'No results',
    );
    return '$_temp0';
  }

  @override
  String get featuredProducts => 'Featured Products';

  @override
  String get newArrivals => 'New Arrivals';

  @override
  String get bestSellers => 'Best Sellers';

  @override
  String get specialOffers => 'Special Offers';

  @override
  String get shopByCategory => 'Shop by Category';

  @override
  String get shopByBrand => 'Shop by Brand';

  @override
  String get products => 'Products';

  @override
  String get productDetails => 'Product Details';

  @override
  String get addToCart => 'Add to Cart';

  @override
  String get addedToCart => 'Added to cart';

  @override
  String get outOfStock => 'Out of Stock';

  @override
  String get inStock => 'In Stock';

  @override
  String lowStock(int count) {
    return 'Only $count left';
  }

  @override
  String get quantity => 'Quantity';

  @override
  String get description => 'Description';

  @override
  String get specifications => 'Specifications';

  @override
  String get relatedProducts => 'Related Products';

  @override
  String selectVariant(String variant) {
    return 'Select $variant';
  }

  @override
  String get color => 'Color';

  @override
  String get size => 'Size';

  @override
  String shareProduct(String product) {
    return 'Check out $product on Call Me!';
  }

  @override
  String get addToWishlist => 'Add to Wishlist';

  @override
  String get removeFromWishlist => 'Remove from Wishlist';

  @override
  String get addedToWishlist => 'Added to wishlist';

  @override
  String get removedFromWishlist => 'Removed from wishlist';

  @override
  String get productNotFound => 'Product not found';

  @override
  String get scanBarcode => 'Scan Barcode';

  @override
  String reviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count reviews',
      one: '1 review',
      zero: 'No reviews',
    );
    return '$_temp0';
  }

  @override
  String get writeReview => 'Write a Review';

  @override
  String get yourRating => 'Your Rating';

  @override
  String get reviewHint => 'Share your experience with this product...';

  @override
  String get submitReview => 'Submit Review';

  @override
  String get reviewSubmitted => 'Review submitted successfully';

  @override
  String get allReviews => 'All Reviews';

  @override
  String get averageRating => 'Average Rating';

  @override
  String get filters => 'Filters';

  @override
  String get sortBy => 'Sort By';

  @override
  String get priceRange => 'Price Range';

  @override
  String get minPrice => 'Min Price';

  @override
  String get maxPrice => 'Max Price';

  @override
  String get brands => 'Brands';

  @override
  String get rating => 'Rating';

  @override
  String get inStockOnly => 'In Stock Only';

  @override
  String get clearFilters => 'Clear Filters';

  @override
  String get applyFilters => 'Apply Filters';

  @override
  String get sortNewest => 'Newest First';

  @override
  String get sortPriceLow => 'Price: Low to High';

  @override
  String get sortPriceHigh => 'Price: High to Low';

  @override
  String get sortPopular => 'Most Popular';

  @override
  String get sortRating => 'Highest Rated';

  @override
  String get cartEmpty => 'Your cart is empty';

  @override
  String get startShopping => 'Start Shopping';

  @override
  String itemsInCart(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count items',
      one: '1 item',
      zero: 'Cart is empty',
    );
    return '$_temp0';
  }

  @override
  String get removeItem => 'Remove Item';

  @override
  String removeItemConfirm(String product) {
    return 'Remove $product from cart?';
  }

  @override
  String get subtotal => 'Subtotal';

  @override
  String get discount => 'Discount';

  @override
  String get shipping => 'Shipping';

  @override
  String get tax => 'Tax';

  @override
  String get total => 'Total';

  @override
  String get couponCode => 'Coupon Code';

  @override
  String get enterCoupon => 'Enter coupon code';

  @override
  String get applyCoupon => 'Apply Coupon';

  @override
  String get removeCoupon => 'Remove Coupon';

  @override
  String couponApplied(String code) {
    return 'Coupon applied: $code';
  }

  @override
  String get invalidCoupon => 'Invalid coupon code';

  @override
  String get freeShipping => 'Free Shipping';

  @override
  String get checkout => 'Checkout';

  @override
  String get shippingAddress => 'Shipping Address';

  @override
  String get selectAddress => 'Select Address';

  @override
  String get addNewAddress => 'Add New Address';

  @override
  String get editAddress => 'Edit Address';

  @override
  String get deleteAddress => 'Delete Address';

  @override
  String get setDefault => 'Set as Default';

  @override
  String get defaultAddress => 'Default';

  @override
  String get addressName => 'Label (Home, Work...)';

  @override
  String get street => 'Street Address';

  @override
  String get city => 'City';

  @override
  String get area => 'Area/District';

  @override
  String get building => 'Building';

  @override
  String get floor => 'Floor';

  @override
  String get deliveryNotes => 'Delivery Notes';

  @override
  String get pickOnMap => 'Pick on Map';

  @override
  String get confirmLocation => 'Confirm Location';

  @override
  String get shippingMethod => 'Shipping Method';

  @override
  String get standardShipping => 'Standard Shipping';

  @override
  String get expressShipping => 'Express Shipping';

  @override
  String estimatedDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count days',
      one: '1 day',
    );
    return '$_temp0';
  }

  @override
  String get paymentMethod => 'Payment Method';

  @override
  String get creditCard => 'Credit Card';

  @override
  String get cashOnDelivery => 'Cash on Delivery';

  @override
  String get placeOrder => 'Place Order';

  @override
  String get orderPlaced => 'Order Placed!';

  @override
  String orderNumber(String number) {
    return 'Order #$number';
  }

  @override
  String get orderConfirmation => 'Your order has been placed successfully';

  @override
  String get continueShopping => 'Continue Shopping';

  @override
  String get viewOrder => 'View Order';

  @override
  String get myOrders => 'My Orders';

  @override
  String get activeOrders => 'Active';

  @override
  String get completedOrders => 'Completed';

  @override
  String get cancelledOrders => 'Cancelled';

  @override
  String get orderDetails => 'Order Details';

  @override
  String get orderDate => 'Order Date';

  @override
  String get orderStatus => 'Status';

  @override
  String get orderItems => 'Items';

  @override
  String get orderTotal => 'Order Total';

  @override
  String get trackOrder => 'Track Order';

  @override
  String get cancelOrder => 'Cancel Order';

  @override
  String get cancelOrderConfirm =>
      'Are you sure you want to cancel this order?';

  @override
  String get orderCancelled => 'Order cancelled';

  @override
  String get noOrders => 'No orders yet';

  @override
  String get statusPending => 'Pending';

  @override
  String get statusConfirmed => 'Confirmed';

  @override
  String get statusProcessing => 'Processing';

  @override
  String get statusShipped => 'Shipped';

  @override
  String get statusDelivered => 'Delivered';

  @override
  String get statusCancelled => 'Cancelled';

  @override
  String get myProfile => 'My Profile';

  @override
  String get editProfile => 'Edit Profile';

  @override
  String get changeAvatar => 'Change Photo';

  @override
  String get personalInfo => 'Personal Information';

  @override
  String get myAddresses => 'My Addresses';

  @override
  String get accountSettings => 'Account Settings';

  @override
  String get changePassword => 'Change Password';

  @override
  String get currentPassword => 'Current Password';

  @override
  String get newPassword => 'New Password';

  @override
  String get profileUpdated => 'Profile updated successfully';

  @override
  String get language => 'Language';

  @override
  String get english => 'English';

  @override
  String get arabic => 'العربية';

  @override
  String get darkMode => 'Dark Mode';

  @override
  String get currency => 'Currency';

  @override
  String get notificationSettings => 'Notification Settings';

  @override
  String get orderUpdates => 'Order Updates';

  @override
  String get promotions => 'Promotions & Offers';

  @override
  String get priceDropAlerts => 'Price Drop Alerts';

  @override
  String get about => 'About';

  @override
  String get termsOfService => 'Terms of Service';

  @override
  String get privacyPolicy => 'Privacy Policy';

  @override
  String get contactUs => 'Contact Us';

  @override
  String appVersion(String version) {
    return 'Version $version';
  }

  @override
  String get notificationCenter => 'Notification Center';

  @override
  String get markAllRead => 'Mark All Read';

  @override
  String get noNotifications => 'No notifications';

  @override
  String get errorGeneral => 'Something went wrong. Please try again.';

  @override
  String get errorNetwork => 'No internet connection';

  @override
  String get errorTimeout => 'Request timed out';

  @override
  String get errorServer => 'Server error. Please try again later.';

  @override
  String get errorUnauthorized => 'Session expired. Please login again.';

  @override
  String get errorNotFound => 'Page not found';

  @override
  String get fieldRequired => 'This field is required';

  @override
  String get invalidEmail => 'Please enter a valid email';

  @override
  String get invalidPhone => 'Please enter a valid phone number';

  @override
  String get passwordTooShort => 'Password must be at least 8 characters';

  @override
  String get passwordsDoNotMatch => 'Passwords do not match';

  @override
  String get selectCurrency => 'Select Currency';

  @override
  String get exchangeRate => 'Exchange Rate';

  @override
  String get showDualPrices => 'Show Dual Prices';

  @override
  String get showDualPricesDescription => 'Display prices in both USD and SYR';

  @override
  String get onboardingTitle1 => 'Welcome to Call Me';

  @override
  String get onboardingDesc1 => 'Your favorite e-commerce store, now on mobile';

  @override
  String get onboardingTitle2 => 'Browse & Discover';

  @override
  String get onboardingDesc2 =>
      'Explore thousands of products across categories';

  @override
  String get onboardingTitle3 => 'Fast & Secure';

  @override
  String get onboardingDesc3 => 'Quick checkout with secure payment options';

  @override
  String get getStarted => 'Get Started';

  @override
  String get emptyWishlist => 'Your wishlist is empty';

  @override
  String get emptyOrders => 'You haven\'t placed any orders yet';

  @override
  String get emptyNotifications => 'You\'re all caught up!';

  @override
  String get emptyCart => 'Your cart is empty';

  @override
  String get emptySearch => 'No products match your search';

  @override
  String get viewAll => 'View All';

  @override
  String get offlineMode => 'You\'re offline';

  @override
  String get offlineBanner => 'Some features may be limited';

  @override
  String get updateAvailable => 'Update available';

  @override
  String get updateNow => 'Update Now';

  @override
  String get pullToRefresh => 'Pull to refresh';

  @override
  String get clearCart => 'Clear Cart';

  @override
  String get clearCartConfirm => 'Are you sure you want to clear your cart?';

  @override
  String get shopNow => 'Shop Now';

  @override
  String get proceedToCheckout => 'Proceed to Checkout';

  @override
  String get processing => 'Processing...';

  @override
  String get reviewOrder => 'Review Order';

  @override
  String get addAddress => 'Add Address';

  @override
  String get cod => 'Cash on Delivery';

  @override
  String get codDescription => 'Pay when you receive your order';

  @override
  String get creditCardDescription => 'Pay securely with your credit card';

  @override
  String get totalItems => 'Total Items';

  @override
  String get orderConfirmed => 'Order Confirmed!';

  @override
  String get orderId => 'Order ID';

  @override
  String get orderConfirmMessage =>
      'Thank you for your purchase. You will receive a confirmation email shortly.';

  @override
  String get items => 'items';

  @override
  String get placedOn => 'Placed on';

  @override
  String get paymentStatus => 'Payment Status';

  @override
  String get reorder => 'Reorder';

  @override
  String get loginRequired => 'Please login to continue';

  @override
  String get name => 'Name';

  @override
  String get addresses => 'Addresses';

  @override
  String get noAddresses => 'No addresses saved';

  @override
  String get theme => 'Theme';

  @override
  String get lightMode => 'Light Mode';

  @override
  String get systemDefault => 'System Default';

  @override
  String get clearCache => 'Clear Cache';

  @override
  String get cacheCleared => 'Cache cleared successfully';

  @override
  String get topRated => 'Top Rated';

  @override
  String get loginTitle => 'Welcome Back';

  @override
  String get loginSubtitle => 'Sign in to continue';

  @override
  String get emailHint => 'Enter your email';

  @override
  String get passwordHint => 'Enter your password';

  @override
  String get noAccount => 'Don\'t have an account?';

  @override
  String get registerNow => 'Register Now';

  @override
  String get registerTitle => 'Create Account';

  @override
  String get registerSubtitle => 'Sign up to get started';

  @override
  String get hasAccount => 'Already have an account?';

  @override
  String get loginNow => 'Login Now';

  @override
  String get resetLinkSent => 'Reset Link Sent!';

  @override
  String get checkEmail => 'Check your email for the password reset link';

  @override
  String get backToLogin => 'Back to Login';

  @override
  String get forgotPasswordTitle => 'Forgot Password';

  @override
  String get forgotPasswordSubtitle =>
      'Enter your email and we\'ll send you a reset link';

  @override
  String get sendResetLink => 'Send Reset Link';

  @override
  String get filterOptions => 'Filter Options';

  @override
  String get emptyProducts => 'No products found';

  @override
  String get searchHint => 'Search products...';

  @override
  String get searchHistory => 'Search History';

  @override
  String get clearAll => 'Clear All';

  @override
  String get statusRefunded => 'Refunded';

  @override
  String get failedToLoadCurrencies => 'Failed to load currencies';

  @override
  String productsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count products',
      one: '1 product',
      zero: 'No products',
    );
    return '$_temp0';
  }

  @override
  String get justNow => 'Just now';

  @override
  String minutesAgo(int count) {
    return '${count}m ago';
  }

  @override
  String hoursAgo(int count) {
    return '${count}h ago';
  }

  @override
  String daysAgo(int count) {
    return '${count}d ago';
  }

  @override
  String monthsAgo(int count) {
    return '${count}mo ago';
  }

  @override
  String yearsAgo(int count) {
    return '${count}y ago';
  }

  @override
  String get emailRequired => 'Email is required';

  @override
  String get invalidEmailAddress => 'Invalid email address';

  @override
  String get passwordRequired => 'Password is required';

  @override
  String get confirmPasswordRequired => 'Please confirm your password';

  @override
  String get phoneRequired => 'Phone number is required';

  @override
  String minLengthError(int length) {
    return 'Must be at least $length characters';
  }

  @override
  String fieldNameRequired(String fieldName) {
    return '$fieldName is required';
  }

  @override
  String get unknownError => 'Unknown error';

  @override
  String get cacheError => 'Cache error';

  @override
  String get sessionExpired => 'Session expired';

  @override
  String get unauthorized => 'Unauthorized';
}
