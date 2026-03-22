import 'package:call_me_app_mobile/l10n/app_localizations.dart';
import 'package:flutter/widgets.dart';

class Validators {
  Validators._();

  /// Creates context-aware validators that use l10n strings.
  /// Usage: `final v = Validators.of(context);`
  /// Then: `TextFormField(validator: v.email)`
  static _LocalizedValidators of(BuildContext context) {
    return _LocalizedValidators(AppLocalizations.of(context));
  }

  // Keep static methods for backward compatibility (fallback English)
  static String? required(String? value, [String? fieldName]) {
    if (value == null || value.trim().isEmpty) {
      return fieldName != null
          ? '$fieldName is required'
          : 'This field is required';
    }
    return null;
  }

  static String? email(String? value) {
    if (value == null || value.trim().isEmpty) return 'Email is required';
    final emailRegex = RegExp(r'^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(value.trim())) return 'Invalid email address';
    return null;
  }

  static String? password(String? value) {
    if (value == null || value.isEmpty) return 'Password is required';
    if (value.length < 8) return 'Password must be at least 8 characters';
    return null;
  }

  static String? confirmPassword(String? value, String? password) {
    if (value == null || value.isEmpty) return 'Please confirm your password';
    if (value != password) return 'Passwords do not match';
    return null;
  }

  static String? phone(String? value) {
    if (value == null || value.trim().isEmpty)
      return 'Phone number is required';
    final phoneRegex = RegExp(r'^\+?[\d\s-]{8,15}$');
    if (!phoneRegex.hasMatch(value.trim())) return 'Invalid phone number';
    return null;
  }

  static String? minLength(String? value, int length) {
    if (value == null || value.length < length) {
      return 'Must be at least $length characters';
    }
    return null;
  }
}

/// Localized validators that use AppLocalizations for error messages.
class _LocalizedValidators {
  final AppLocalizations l10n;
  const _LocalizedValidators(this.l10n);

  String? required(String? value, [String? fieldName]) {
    if (value == null || value.trim().isEmpty) {
      return fieldName != null
          ? l10n.fieldNameRequired(fieldName)
          : l10n.fieldRequired;
    }
    return null;
  }

  String? email(String? value) {
    if (value == null || value.trim().isEmpty) return l10n.emailRequired;
    final emailRegex = RegExp(r'^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$');
    if (!emailRegex.hasMatch(value.trim())) return l10n.invalidEmailAddress;
    return null;
  }

  String? password(String? value) {
    if (value == null || value.isEmpty) return l10n.passwordRequired;
    if (value.length < 8) return l10n.passwordTooShort;
    return null;
  }

  String? confirmPassword(String? value, String? password) {
    if (value == null || value.isEmpty) return l10n.confirmPasswordRequired;
    if (value != password) return l10n.passwordsDoNotMatch;
    return null;
  }

  String? phone(String? value) {
    if (value == null || value.trim().isEmpty) return l10n.phoneRequired;
    final phoneRegex = RegExp(r'^\+?[\d\s-]{8,15}$');
    if (!phoneRegex.hasMatch(value.trim())) return l10n.invalidPhone;
    return null;
  }

  String? minLength(String? value, int length) {
    if (value == null || value.length < length) {
      return l10n.minLengthError(length);
    }
    return null;
  }
}
