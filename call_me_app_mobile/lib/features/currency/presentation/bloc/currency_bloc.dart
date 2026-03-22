import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:intl/intl.dart';
import '../../domain/entities/currency.dart';
import '../../domain/entities/exchange_rate.dart';
import '../../domain/repositories/currency_repository.dart';

// ── Events ──

abstract class CurrencyEvent extends Equatable {
  const CurrencyEvent();
  @override
  List<Object?> get props => [];
}

class CurrencyLoadRequested extends CurrencyEvent {
  const CurrencyLoadRequested();
}

class CurrencyRefreshRates extends CurrencyEvent {
  const CurrencyRefreshRates();
}

class CurrencyDisplayChanged extends CurrencyEvent {
  final String currencyCode;
  const CurrencyDisplayChanged(this.currencyCode);
  @override
  List<Object?> get props => [currencyCode];
}

class CurrencyShowDualToggled extends CurrencyEvent {
  const CurrencyShowDualToggled();
}

// ── States ──

abstract class CurrencyState extends Equatable {
  const CurrencyState();
  @override
  List<Object?> get props => [];
}

class CurrencyInitial extends CurrencyState {
  const CurrencyInitial();
}

class CurrencyLoading extends CurrencyState {
  const CurrencyLoading();
}

class CurrencyLoaded extends CurrencyState {
  final List<Currency> currencies;
  final ExchangeRateData? exchangeRates;
  final String displayCurrency;
  final bool showDualPrices;

  const CurrencyLoaded({
    required this.currencies,
    this.exchangeRates,
    required this.displayCurrency,
    this.showDualPrices = true,
  });

  Currency? get activeCurrency {
    try {
      return currencies.firstWhere((c) => c.code == displayCurrency);
    } catch (_) {
      return currencies.isNotEmpty ? currencies.first : null;
    }
  }

  double get syrRate => exchangeRates?.getRate('SYR') ?? 0;

  /// Format a price in the display currency
  String formatPrice(double amount, {String? locale}) {
    final currency = activeCurrency;
    if (currency == null) return '\$${amount.toStringAsFixed(2)}';

    final loc = locale ?? 'en';
    final digits = currency.decimalDigits;
    final symbol = loc == 'ar' ? currency.symbolAr : currency.symbol;
    final formatter = NumberFormat.currency(
      locale: loc == 'ar' ? 'ar_SA' : 'en_US',
      symbol: '',
      decimalDigits: digits,
    );
    final formatted = formatter.format(amount);
    final position = currency.position;

    return position == 'before' ? '$symbol$formatted' : '$formatted $symbol';
  }

  /// Convert and format from USD to display currency
  String formatInDisplayCurrency(double usdAmount, {String? locale}) {
    if (displayCurrency == 'USD' || exchangeRates == null) {
      return formatPrice(usdAmount, locale: locale);
    }
    final converted = exchangeRates!.convert(usdAmount, 'USD', displayCurrency);
    return formatPrice(converted, locale: locale);
  }

  /// Format as SYR
  String formatSYR(double amount, {String? locale}) {
    final loc = locale ?? 'en';
    final formatter = NumberFormat('#,##0', loc == 'ar' ? 'ar_SA' : 'en_US');
    return '${formatter.format(amount.round())} ل.س';
  }

  /// Format as USD
  String formatUSD(double amount) {
    return '\$${amount.toStringAsFixed(2)}';
  }

  /// Convert USD to SYR
  double toSYR(double usdAmount) {
    return exchangeRates?.convert(usdAmount, 'USD', 'SYR') ?? usdAmount;
  }

  CurrencyLoaded copyWith({
    List<Currency>? currencies,
    ExchangeRateData? exchangeRates,
    String? displayCurrency,
    bool? showDualPrices,
  }) {
    return CurrencyLoaded(
      currencies: currencies ?? this.currencies,
      exchangeRates: exchangeRates ?? this.exchangeRates,
      displayCurrency: displayCurrency ?? this.displayCurrency,
      showDualPrices: showDualPrices ?? this.showDualPrices,
    );
  }

  @override
  List<Object?> get props => [
    currencies,
    exchangeRates,
    displayCurrency,
    showDualPrices,
  ];
}

class CurrencyError extends CurrencyState {
  final String message;
  const CurrencyError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──

class CurrencyBloc extends Bloc<CurrencyEvent, CurrencyState> {
  final CurrencyRepository repository;

  CurrencyBloc({required this.repository}) : super(const CurrencyInitial()) {
    on<CurrencyLoadRequested>(_onLoadRequested);
    on<CurrencyRefreshRates>(_onRefreshRates);
    on<CurrencyDisplayChanged>(_onDisplayChanged);
    on<CurrencyShowDualToggled>(_onShowDualToggled);
  }

  Future<void> _onLoadRequested(
    CurrencyLoadRequested event,
    Emitter<CurrencyState> emit,
  ) async {
    emit(const CurrencyLoading());

    final displayCurrency = await repository.getDisplayCurrency();

    final currenciesResult = await repository.getCurrencies();
    final ratesResult = await repository.getExchangeRates();

    List<Currency> currencies = [];
    ExchangeRateData? rates;

    currenciesResult.fold((failure) => null, (data) => currencies = data);

    ratesResult.fold((failure) => null, (data) => rates = data);

    if (currencies.isEmpty) {
      emit(const CurrencyError('failedToLoadCurrencies'));
      return;
    }

    emit(
      CurrencyLoaded(
        currencies: currencies,
        exchangeRates: rates,
        displayCurrency: displayCurrency,
      ),
    );
  }

  Future<void> _onRefreshRates(
    CurrencyRefreshRates event,
    Emitter<CurrencyState> emit,
  ) async {
    final current = state;
    if (current is! CurrencyLoaded) return;

    final result = await repository.getExchangeRates();
    result.fold(
      (failure) => null, // Keep existing rates on refresh failure
      (data) => emit(current.copyWith(exchangeRates: data)),
    );
  }

  Future<void> _onDisplayChanged(
    CurrencyDisplayChanged event,
    Emitter<CurrencyState> emit,
  ) async {
    final current = state;
    if (current is! CurrencyLoaded) return;

    await repository.setDisplayCurrency(event.currencyCode);
    emit(current.copyWith(displayCurrency: event.currencyCode));
  }

  Future<void> _onShowDualToggled(
    CurrencyShowDualToggled event,
    Emitter<CurrencyState> emit,
  ) async {
    final current = state;
    if (current is! CurrencyLoaded) return;

    emit(current.copyWith(showDualPrices: !current.showDualPrices));
  }
}
