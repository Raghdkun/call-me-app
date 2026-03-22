import 'package:call_me_app_mobile/l10n/app_localizations.dart';

/// Resolves bloc message keys to localized strings.
/// Bloc emits a key string (e.g., 'addedToCart'), and the UI translates it.
/// Falls back to the original message if the key is not recognized.
String resolveMessage(String messageKey, AppLocalizations l10n) {
  switch (messageKey) {
    // Cart
    case 'addedToCart':
      return l10n.addedToCart;
    case 'couponApplied':
      return l10n.couponApplied('');
    case 'invalidCoupon':
      return l10n.invalidCoupon;

    // Wishlist
    case 'addedToWishlist':
      return l10n.addedToWishlist;
    case 'removedFromWishlist':
      return l10n.removedFromWishlist;

    // Currency
    case 'failedToLoadCurrencies':
      return l10n.failedToLoadCurrencies;

    // Errors
    case 'errorGeneral':
      return l10n.errorGeneral;
    case 'errorNetwork':
      return l10n.errorNetwork;
    case 'errorTimeout':
      return l10n.errorTimeout;
    case 'errorServer':
      return l10n.errorServer;
    case 'errorUnauthorized':
      return l10n.errorUnauthorized;

    // Fallback: return the original message (e.g., server error strings)
    default:
      return messageKey;
  }
}
