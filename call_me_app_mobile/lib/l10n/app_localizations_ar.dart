// ignore: unused_import
import 'package:intl/intl.dart' as intl;
import 'app_localizations.dart';

// ignore_for_file: type=lint

/// The translations for Arabic (`ar`).
class AppLocalizationsAr extends AppLocalizations {
  AppLocalizationsAr([String locale = 'ar']) : super(locale);

  @override
  String get appTitle => 'كول مي';

  @override
  String get loading => 'جاري التحميل...';

  @override
  String get retry => 'إعادة المحاولة';

  @override
  String get cancel => 'إلغاء';

  @override
  String get confirm => 'تأكيد';

  @override
  String get save => 'حفظ';

  @override
  String get delete => 'حذف';

  @override
  String get edit => 'تعديل';

  @override
  String get done => 'تم';

  @override
  String get ok => 'حسناً';

  @override
  String get yes => 'نعم';

  @override
  String get no => 'لا';

  @override
  String get back => 'رجوع';

  @override
  String get next => 'التالي';

  @override
  String get skip => 'تخطي';

  @override
  String get seeAll => 'عرض الكل';

  @override
  String get close => 'إغلاق';

  @override
  String get apply => 'تطبيق';

  @override
  String get clear => 'مسح';

  @override
  String get share => 'مشاركة';

  @override
  String get copyLink => 'نسخ الرابط';

  @override
  String get home => 'الرئيسية';

  @override
  String get categories => 'الأقسام';

  @override
  String get cart => 'السلة';

  @override
  String get profile => 'الملف الشخصي';

  @override
  String get wishlist => 'المفضلة';

  @override
  String get orders => 'الطلبات';

  @override
  String get settings => 'الإعدادات';

  @override
  String get notifications => 'الإشعارات';

  @override
  String get login => 'تسجيل الدخول';

  @override
  String get register => 'إنشاء حساب';

  @override
  String get logout => 'تسجيل الخروج';

  @override
  String get email => 'البريد الإلكتروني';

  @override
  String get password => 'كلمة المرور';

  @override
  String get confirmPassword => 'تأكيد كلمة المرور';

  @override
  String get forgotPassword => 'نسيت كلمة المرور؟';

  @override
  String get resetPassword => 'إعادة تعيين كلمة المرور';

  @override
  String get fullName => 'الاسم الكامل';

  @override
  String get phone => 'رقم الهاتف';

  @override
  String get enterOtp => 'أدخل رمز التحقق';

  @override
  String otpSent(String email) {
    return 'تم إرسال رمز التحقق إلى $email';
  }

  @override
  String get loginSuccess => 'مرحباً بعودتك!';

  @override
  String get registerSuccess => 'تم إنشاء الحساب بنجاح';

  @override
  String get logoutConfirm => 'هل أنت متأكد من تسجيل الخروج؟';

  @override
  String get dontHaveAccount => 'ليس لديك حساب؟';

  @override
  String get alreadyHaveAccount => 'لديك حساب بالفعل؟';

  @override
  String get agreeToTerms => 'أوافق على الشروط والأحكام';

  @override
  String get biometricLogin => 'تسجيل الدخول بالبصمة';

  @override
  String get biometricPrompt => 'قم بالمصادقة لتسجيل الدخول';

  @override
  String get search => 'ابحث عن المنتجات...';

  @override
  String get searchResults => 'نتائج البحث';

  @override
  String get noResults => 'لا توجد نتائج';

  @override
  String get recentSearches => 'عمليات البحث الأخيرة';

  @override
  String get clearHistory => 'مسح السجل';

  @override
  String searchResultsFor(String query) {
    return 'نتائج البحث عن \"$query\"';
  }

  @override
  String resultsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count نتيجة',
      many: '$count نتيجة',
      few: '$count نتائج',
      two: 'نتيجتان',
      one: 'نتيجة واحدة',
      zero: 'لا توجد نتائج',
    );
    return '$_temp0';
  }

  @override
  String get featuredProducts => 'منتجات مميزة';

  @override
  String get newArrivals => 'وصل حديثاً';

  @override
  String get bestSellers => 'الأكثر مبيعاً';

  @override
  String get specialOffers => 'عروض خاصة';

  @override
  String get shopByCategory => 'تسوق حسب القسم';

  @override
  String get shopByBrand => 'تسوق حسب العلامة التجارية';

  @override
  String get products => 'المنتجات';

  @override
  String get productDetails => 'تفاصيل المنتج';

  @override
  String get addToCart => 'أضف إلى السلة';

  @override
  String get addedToCart => 'تمت الإضافة إلى السلة';

  @override
  String get outOfStock => 'نفد من المخزون';

  @override
  String get inStock => 'متوفر';

  @override
  String lowStock(int count) {
    return 'بقي $count فقط';
  }

  @override
  String get quantity => 'الكمية';

  @override
  String get description => 'الوصف';

  @override
  String get specifications => 'المواصفات';

  @override
  String get relatedProducts => 'منتجات ذات صلة';

  @override
  String selectVariant(String variant) {
    return 'اختر $variant';
  }

  @override
  String get color => 'اللون';

  @override
  String get size => 'المقاس';

  @override
  String shareProduct(String product) {
    return 'شاهد $product على كول مي!';
  }

  @override
  String get addToWishlist => 'أضف إلى المفضلة';

  @override
  String get removeFromWishlist => 'إزالة من المفضلة';

  @override
  String get addedToWishlist => 'تمت الإضافة إلى المفضلة';

  @override
  String get removedFromWishlist => 'تمت الإزالة من المفضلة';

  @override
  String get productNotFound => 'المنتج غير موجود';

  @override
  String get scanBarcode => 'مسح الباركود';

  @override
  String reviews(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count تقييم',
      many: '$count تقييماً',
      few: '$count تقييمات',
      two: 'تقييمان',
      one: 'تقييم واحد',
      zero: 'لا توجد تقييمات',
    );
    return '$_temp0';
  }

  @override
  String get writeReview => 'اكتب تقييماً';

  @override
  String get yourRating => 'تقييمك';

  @override
  String get reviewHint => 'شاركنا تجربتك مع هذا المنتج...';

  @override
  String get submitReview => 'إرسال التقييم';

  @override
  String get reviewSubmitted => 'تم إرسال التقييم بنجاح';

  @override
  String get allReviews => 'جميع التقييمات';

  @override
  String get averageRating => 'متوسط التقييم';

  @override
  String get filters => 'التصفية';

  @override
  String get sortBy => 'ترتيب حسب';

  @override
  String get priceRange => 'نطاق السعر';

  @override
  String get minPrice => 'أقل سعر';

  @override
  String get maxPrice => 'أعلى سعر';

  @override
  String get brands => 'العلامات التجارية';

  @override
  String get rating => 'التقييم';

  @override
  String get inStockOnly => 'المتوفر فقط';

  @override
  String get clearFilters => 'مسح التصفية';

  @override
  String get applyFilters => 'تطبيق التصفية';

  @override
  String get sortNewest => 'الأحدث أولاً';

  @override
  String get sortPriceLow => 'السعر: من الأقل للأعلى';

  @override
  String get sortPriceHigh => 'السعر: من الأعلى للأقل';

  @override
  String get sortPopular => 'الأكثر شعبية';

  @override
  String get sortRating => 'الأعلى تقييماً';

  @override
  String get cartEmpty => 'سلة التسوق فارغة';

  @override
  String get startShopping => 'ابدأ التسوق';

  @override
  String itemsInCart(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count عنصر',
      many: '$count عنصراً',
      few: '$count عناصر',
      two: 'عنصران',
      one: 'عنصر واحد',
      zero: 'السلة فارغة',
    );
    return '$_temp0';
  }

  @override
  String get removeItem => 'إزالة المنتج';

  @override
  String removeItemConfirm(String product) {
    return 'إزالة $product من السلة؟';
  }

  @override
  String get subtotal => 'المجموع الفرعي';

  @override
  String get discount => 'الخصم';

  @override
  String get shipping => 'الشحن';

  @override
  String get tax => 'الضريبة';

  @override
  String get total => 'الإجمالي';

  @override
  String get couponCode => 'رمز الكوبون';

  @override
  String get enterCoupon => 'أدخل رمز الكوبون';

  @override
  String get applyCoupon => 'تطبيق الكوبون';

  @override
  String get removeCoupon => 'إزالة الكوبون';

  @override
  String couponApplied(String code) {
    return 'تم تطبيق الكوبون: $code';
  }

  @override
  String get invalidCoupon => 'رمز كوبون غير صالح';

  @override
  String get freeShipping => 'شحن مجاني';

  @override
  String get checkout => 'إتمام الطلب';

  @override
  String get shippingAddress => 'عنوان الشحن';

  @override
  String get selectAddress => 'اختر العنوان';

  @override
  String get addNewAddress => 'إضافة عنوان جديد';

  @override
  String get editAddress => 'تعديل العنوان';

  @override
  String get deleteAddress => 'حذف العنوان';

  @override
  String get setDefault => 'تعيين كافتراضي';

  @override
  String get defaultAddress => 'افتراضي';

  @override
  String get addressName => 'التسمية (المنزل، العمل...)';

  @override
  String get street => 'الشارع';

  @override
  String get city => 'المدينة';

  @override
  String get area => 'المنطقة/الحي';

  @override
  String get building => 'البناء';

  @override
  String get floor => 'الطابق';

  @override
  String get deliveryNotes => 'ملاحظات التوصيل';

  @override
  String get pickOnMap => 'اختر على الخريطة';

  @override
  String get confirmLocation => 'تأكيد الموقع';

  @override
  String get shippingMethod => 'طريقة الشحن';

  @override
  String get standardShipping => 'شحن عادي';

  @override
  String get expressShipping => 'شحن سريع';

  @override
  String estimatedDays(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count يوم',
      many: '$count يوماً',
      few: '$count أيام',
      two: 'يومان',
      one: 'يوم واحد',
    );
    return '$_temp0';
  }

  @override
  String get paymentMethod => 'طريقة الدفع';

  @override
  String get creditCard => 'بطاقة ائتمان';

  @override
  String get cashOnDelivery => 'الدفع عند الاستلام';

  @override
  String get placeOrder => 'تأكيد الطلب';

  @override
  String get orderPlaced => 'تم تأكيد الطلب!';

  @override
  String orderNumber(String number) {
    return 'طلب #$number';
  }

  @override
  String get orderConfirmation => 'تم تقديم طلبك بنجاح';

  @override
  String get continueShopping => 'متابعة التسوق';

  @override
  String get viewOrder => 'عرض الطلب';

  @override
  String get myOrders => 'طلباتي';

  @override
  String get activeOrders => 'نشطة';

  @override
  String get completedOrders => 'مكتملة';

  @override
  String get cancelledOrders => 'ملغية';

  @override
  String get orderDetails => 'تفاصيل الطلب';

  @override
  String get orderDate => 'تاريخ الطلب';

  @override
  String get orderStatus => 'الحالة';

  @override
  String get orderItems => 'المنتجات';

  @override
  String get orderTotal => 'إجمالي الطلب';

  @override
  String get trackOrder => 'تتبع الطلب';

  @override
  String get cancelOrder => 'إلغاء الطلب';

  @override
  String get cancelOrderConfirm => 'هل أنت متأكد من إلغاء هذا الطلب؟';

  @override
  String get orderCancelled => 'تم إلغاء الطلب';

  @override
  String get noOrders => 'لا توجد طلبات بعد';

  @override
  String get statusPending => 'قيد الانتظار';

  @override
  String get statusConfirmed => 'تم التأكيد';

  @override
  String get statusProcessing => 'قيد التجهيز';

  @override
  String get statusShipped => 'تم الشحن';

  @override
  String get statusDelivered => 'تم التسليم';

  @override
  String get statusCancelled => 'ملغي';

  @override
  String get myProfile => 'ملفي الشخصي';

  @override
  String get editProfile => 'تعديل الملف الشخصي';

  @override
  String get changeAvatar => 'تغيير الصورة';

  @override
  String get personalInfo => 'المعلومات الشخصية';

  @override
  String get myAddresses => 'عناويني';

  @override
  String get accountSettings => 'إعدادات الحساب';

  @override
  String get changePassword => 'تغيير كلمة المرور';

  @override
  String get currentPassword => 'كلمة المرور الحالية';

  @override
  String get newPassword => 'كلمة المرور الجديدة';

  @override
  String get profileUpdated => 'تم تحديث الملف الشخصي بنجاح';

  @override
  String get language => 'اللغة';

  @override
  String get english => 'English';

  @override
  String get arabic => 'العربية';

  @override
  String get darkMode => 'الوضع الداكن';

  @override
  String get currency => 'العملة';

  @override
  String get notificationSettings => 'إعدادات الإشعارات';

  @override
  String get orderUpdates => 'تحديثات الطلبات';

  @override
  String get promotions => 'العروض والتخفيضات';

  @override
  String get priceDropAlerts => 'تنبيهات انخفاض الأسعار';

  @override
  String get about => 'حول التطبيق';

  @override
  String get termsOfService => 'شروط الخدمة';

  @override
  String get privacyPolicy => 'سياسة الخصوصية';

  @override
  String get contactUs => 'تواصل معنا';

  @override
  String appVersion(String version) {
    return 'الإصدار $version';
  }

  @override
  String get notificationCenter => 'مركز الإشعارات';

  @override
  String get markAllRead => 'تحديد الكل كمقروء';

  @override
  String get noNotifications => 'لا توجد إشعارات';

  @override
  String get errorGeneral => 'حدث خطأ ما. يرجى المحاولة مرة أخرى.';

  @override
  String get errorNetwork => 'لا يوجد اتصال بالإنترنت';

  @override
  String get errorTimeout => 'انتهت مهلة الطلب';

  @override
  String get errorServer => 'خطأ في الخادم. يرجى المحاولة لاحقاً.';

  @override
  String get errorUnauthorized => 'انتهت الجلسة. يرجى تسجيل الدخول مرة أخرى.';

  @override
  String get errorNotFound => 'الصفحة غير موجودة';

  @override
  String get fieldRequired => 'هذا الحقل مطلوب';

  @override
  String get invalidEmail => 'يرجى إدخال بريد إلكتروني صحيح';

  @override
  String get invalidPhone => 'يرجى إدخال رقم هاتف صحيح';

  @override
  String get passwordTooShort => 'يجب أن تكون كلمة المرور 8 أحرف على الأقل';

  @override
  String get passwordsDoNotMatch => 'كلمتا المرور غير متطابقتين';

  @override
  String get selectCurrency => 'اختر العملة';

  @override
  String get exchangeRate => 'سعر الصرف';

  @override
  String get showDualPrices => 'عرض الأسعار بعملتين';

  @override
  String get showDualPricesDescription =>
      'عرض الأسعار بالدولار والليرة السورية';

  @override
  String get onboardingTitle1 => 'مرحباً بك في كول مي';

  @override
  String get onboardingDesc1 => 'متجرك الإلكتروني المفضل، الآن على الهاتف';

  @override
  String get onboardingTitle2 => 'تصفح واكتشف';

  @override
  String get onboardingDesc2 => 'استكشف آلاف المنتجات في مختلف الأقسام';

  @override
  String get onboardingTitle3 => 'سريع وآمن';

  @override
  String get onboardingDesc3 => 'دفع سريع مع خيارات دفع آمنة';

  @override
  String get getStarted => 'ابدأ الآن';

  @override
  String get emptyWishlist => 'قائمة المفضلة فارغة';

  @override
  String get emptyOrders => 'لم تقم بأي طلب بعد';

  @override
  String get emptyNotifications => 'لا توجد إشعارات جديدة!';

  @override
  String get emptyCart => 'سلة التسوق فارغة';

  @override
  String get emptySearch => 'لا توجد منتجات مطابقة للبحث';

  @override
  String get viewAll => 'عرض الكل';

  @override
  String get offlineMode => 'أنت غير متصل';

  @override
  String get offlineBanner => 'بعض الميزات قد تكون محدودة';

  @override
  String get updateAvailable => 'يتوفر تحديث';

  @override
  String get updateNow => 'حدّث الآن';

  @override
  String get pullToRefresh => 'اسحب للتحديث';

  @override
  String get clearCart => 'تفريغ السلة';

  @override
  String get clearCartConfirm => 'هل أنت متأكد أنك تريد تفريغ سلة التسوق؟';

  @override
  String get shopNow => 'تسوق الآن';

  @override
  String get proceedToCheckout => 'المتابعة للدفع';

  @override
  String get processing => 'جاري المعالجة...';

  @override
  String get reviewOrder => 'مراجعة الطلب';

  @override
  String get addAddress => 'إضافة عنوان';

  @override
  String get cod => 'الدفع عند الاستلام';

  @override
  String get codDescription => 'ادفع عند استلام طلبك';

  @override
  String get creditCardDescription => 'ادفع بأمان عبر بطاقتك الائتمانية';

  @override
  String get totalItems => 'إجمالي العناصر';

  @override
  String get orderConfirmed => 'تم تأكيد الطلب!';

  @override
  String get orderId => 'رقم الطلب';

  @override
  String get orderConfirmMessage =>
      'شكراً لتسوقك. ستتلقى رسالة تأكيد عبر البريد الإلكتروني قريباً.';

  @override
  String get items => 'عناصر';

  @override
  String get placedOn => 'تاريخ الطلب';

  @override
  String get paymentStatus => 'حالة الدفع';

  @override
  String get reorder => 'إعادة الطلب';

  @override
  String get loginRequired => 'يرجى تسجيل الدخول للمتابعة';

  @override
  String get name => 'الاسم';

  @override
  String get addresses => 'العناوين';

  @override
  String get noAddresses => 'لا توجد عناوين محفوظة';

  @override
  String get theme => 'المظهر';

  @override
  String get lightMode => 'الوضع الفاتح';

  @override
  String get systemDefault => 'تلقائي (حسب النظام)';

  @override
  String get clearCache => 'مسح الذاكرة المؤقتة';

  @override
  String get cacheCleared => 'تم مسح الذاكرة المؤقتة بنجاح';

  @override
  String get topRated => 'الأعلى تقييماً';

  @override
  String get loginTitle => 'مرحباً بعودتك';

  @override
  String get loginSubtitle => 'سجّل الدخول للمتابعة';

  @override
  String get emailHint => 'أدخل بريدك الإلكتروني';

  @override
  String get passwordHint => 'أدخل كلمة المرور';

  @override
  String get noAccount => 'ليس لديك حساب؟';

  @override
  String get registerNow => 'سجّل الآن';

  @override
  String get registerTitle => 'إنشاء حساب جديد';

  @override
  String get registerSubtitle => 'سجّل للبدء';

  @override
  String get hasAccount => 'لديك حساب بالفعل؟';

  @override
  String get loginNow => 'سجّل الدخول الآن';

  @override
  String get resetLinkSent => 'تم إرسال رابط إعادة التعيين!';

  @override
  String get checkEmail =>
      'تحقق من بريدك الإلكتروني لرابط إعادة تعيين كلمة المرور';

  @override
  String get backToLogin => 'العودة لتسجيل الدخول';

  @override
  String get forgotPasswordTitle => 'نسيت كلمة المرور';

  @override
  String get forgotPasswordSubtitle =>
      'أدخل بريدك الإلكتروني وسنرسل لك رابط إعادة التعيين';

  @override
  String get sendResetLink => 'إرسال رابط التعيين';

  @override
  String get filterOptions => 'خيارات التصفية';

  @override
  String get emptyProducts => 'لا توجد منتجات';

  @override
  String get searchHint => 'ابحث عن منتجات...';

  @override
  String get searchHistory => 'سجل البحث';

  @override
  String get clearAll => 'مسح الكل';

  @override
  String get statusRefunded => 'مسترجع';

  @override
  String get failedToLoadCurrencies => 'فشل في تحميل العملات';

  @override
  String productsCount(int count) {
    String _temp0 = intl.Intl.pluralLogic(
      count,
      locale: localeName,
      other: '$count منتج',
      many: '$count منتجاً',
      few: '$count منتجات',
      two: 'منتجان',
      one: 'منتج واحد',
      zero: 'لا توجد منتجات',
    );
    return '$_temp0';
  }

  @override
  String get justNow => 'الآن';

  @override
  String minutesAgo(int count) {
    return 'منذ $count د';
  }

  @override
  String hoursAgo(int count) {
    return 'منذ $count س';
  }

  @override
  String daysAgo(int count) {
    return 'منذ $count ي';
  }

  @override
  String monthsAgo(int count) {
    return 'منذ $count ش';
  }

  @override
  String yearsAgo(int count) {
    return 'منذ $count سنة';
  }

  @override
  String get emailRequired => 'البريد الإلكتروني مطلوب';

  @override
  String get invalidEmailAddress => 'عنوان بريد إلكتروني غير صالح';

  @override
  String get passwordRequired => 'كلمة المرور مطلوبة';

  @override
  String get confirmPasswordRequired => 'يرجى تأكيد كلمة المرور';

  @override
  String get phoneRequired => 'رقم الهاتف مطلوب';

  @override
  String minLengthError(int length) {
    return 'يجب أن يكون على الأقل $length أحرف';
  }

  @override
  String fieldNameRequired(String fieldName) {
    return '$fieldName مطلوب';
  }

  @override
  String get unknownError => 'خطأ غير معروف';

  @override
  String get cacheError => 'خطأ في الذاكرة المؤقتة';

  @override
  String get sessionExpired => 'انتهت الجلسة';

  @override
  String get unauthorized => 'غير مصرّح';
}
