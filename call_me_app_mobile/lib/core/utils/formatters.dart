import 'package:intl/intl.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

class Formatters {
  Formatters._();

  static String date(DateTime date, {String locale = 'en'}) {
    return DateFormat.yMMMd(locale).format(date);
  }

  static String dateTime(DateTime date, {String locale = 'en'}) {
    return DateFormat.yMMMd(locale).add_jm().format(date);
  }

  static String time(DateTime date, {String locale = 'en'}) {
    return DateFormat.jm(locale).format(date);
  }

  /// Localized relative time formatting.
  /// If [l10n] is provided, uses localized strings; otherwise falls back to English abbreviations.
  static String relativeTime(DateTime date, [AppLocalizations? l10n]) {
    final now = DateTime.now();
    final diff = now.difference(date);

    if (l10n != null) {
      if (diff.inDays > 365) return l10n.yearsAgo(diff.inDays ~/ 365);
      if (diff.inDays > 30) return l10n.monthsAgo(diff.inDays ~/ 30);
      if (diff.inDays > 0) return l10n.daysAgo(diff.inDays);
      if (diff.inHours > 0) return l10n.hoursAgo(diff.inHours);
      if (diff.inMinutes > 0) return l10n.minutesAgo(diff.inMinutes);
      return l10n.justNow;
    }

    // Fallback English (for contexts without l10n)
    if (diff.inDays > 365) return '${diff.inDays ~/ 365}y ago';
    if (diff.inDays > 30) return '${diff.inDays ~/ 30}mo ago';
    if (diff.inDays > 0) return '${diff.inDays}d ago';
    if (diff.inHours > 0) return '${diff.inHours}h ago';
    if (diff.inMinutes > 0) return '${diff.inMinutes}m ago';
    return 'Just now';
  }

  static String number(num value, {String locale = 'en'}) {
    return NumberFormat.decimalPattern(locale).format(value);
  }

  static String compact(num value) {
    return NumberFormat.compact().format(value);
  }

  // Aliases used by feature screens
  static String formatDate(DateTime dt, {String locale = 'en'}) =>
      date(dt, locale: locale);
  static String formatRelativeTime(DateTime dt, [AppLocalizations? l10n]) =>
      relativeTime(dt, l10n);
}
