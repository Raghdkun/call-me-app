import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:flutter_localizations/flutter_localizations.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import 'core/theme/app_theme.dart';
import 'injection.dart';
import 'router.dart';

import 'features/auth/presentation/bloc/auth_bloc.dart';
import 'features/cart/presentation/bloc/cart_bloc.dart';
import 'features/currency/presentation/bloc/currency_bloc.dart';
import 'features/wishlist/presentation/bloc/wishlist_bloc.dart';

class CallMeApp extends StatefulWidget {
  const CallMeApp({super.key});

  @override
  State<CallMeApp> createState() => _CallMeAppState();
}

class _CallMeAppState extends State<CallMeApp> {
  late final AuthBloc _authBloc;
  late final CartBloc _cartBloc;
  late final WishlistBloc _wishlistBloc;
  late final CurrencyBloc _currencyBloc;

  // Locale state
  Locale _locale = const Locale('en');
  ThemeMode _themeMode = ThemeMode.system;

  @override
  void initState() {
    super.initState();
    _authBloc = getIt<AuthBloc>()..add(const AuthCheckRequested());
    _cartBloc = getIt<CartBloc>();
    _wishlistBloc = getIt<WishlistBloc>();
    _currencyBloc = getIt<CurrencyBloc>()..add(const CurrencyLoadRequested());
  }

  void setLocale(Locale locale) {
    setState(() => _locale = locale);
  }

  void setThemeMode(ThemeMode mode) {
    setState(() => _themeMode = mode);
  }

  @override
  Widget build(BuildContext context) {
    final isArabic = _locale.languageCode == 'ar';
    final router = createRouter(_authBloc);

    return MultiBlocProvider(
      providers: [
        BlocProvider.value(value: _authBloc),
        BlocProvider.value(value: _cartBloc),
        BlocProvider.value(value: _wishlistBloc),
        BlocProvider.value(value: _currencyBloc),
      ],
      child: MaterialApp.router(
        title: 'Call Me', // Cannot use l10n here (before localization delegates are set up)
        debugShowCheckedModeBanner: false,
        locale: _locale,
        supportedLocales: AppLocalizations.supportedLocales,
        localizationsDelegates: const [
          AppLocalizations.delegate,
          GlobalMaterialLocalizations.delegate,
          GlobalWidgetsLocalizations.delegate,
          GlobalCupertinoLocalizations.delegate,
        ],
        theme: AppTheme.light(isArabic: isArabic),
        darkTheme: AppTheme.dark(isArabic: isArabic),
        themeMode: _themeMode,
        routerConfig: router,
      ),
    );
  }

  @override
  void dispose() {
    _authBloc.close();
    _cartBloc.close();
    _wishlistBloc.close();
    _currencyBloc.close();
    super.dispose();
  }
}
