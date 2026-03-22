import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/currency.dart';
import '../entities/exchange_rate.dart';

abstract class CurrencyRepository {
  /// Fetch all active currencies
  Future<Either<Failure, List<Currency>>> getCurrencies();

  /// Fetch exchange rates for a base currency
  Future<Either<Failure, ExchangeRateData>> getExchangeRates({
    String base = 'USD',
  });

  /// Convert an amount between currencies
  Future<Either<Failure, double>> convert({
    required double amount,
    required String from,
    required String to,
  });

  /// Get the user's saved display currency preference
  Future<String> getDisplayCurrency();

  /// Save the user's display currency preference
  Future<void> setDisplayCurrency(String code);
}
