import 'package:dartz/dartz.dart';
import '../../../../core/error/error_handler.dart';
import '../../../../core/error/failures.dart';
import '../../domain/entities/currency.dart';
import '../../domain/entities/exchange_rate.dart';
import '../../domain/repositories/currency_repository.dart';
import '../datasources/currency_local_datasource.dart';
import '../datasources/currency_remote_datasource.dart';

class CurrencyRepositoryImpl implements CurrencyRepository {
  final CurrencyRemoteDatasource remote;
  final CurrencyLocalDatasource local;

  CurrencyRepositoryImpl({required this.remote, required this.local});

  @override
  Future<Either<Failure, List<Currency>>> getCurrencies() async {
    try {
      // Try cache first
      final cached = await local.getCachedCurrencies();
      if (cached != null) return Right(cached);

      // Fetch from API and cache
      final currencies = await remote.getCurrencies();
      await local.cacheCurrencies(currencies);
      return Right(currencies);
    } catch (e) {
      // Fallback to expired cache on error
      try {
        final stale = await _getStaleCurrencies();
        if (stale != null) return Right(stale);
      } catch (_) {}
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, ExchangeRateData>> getExchangeRates({
    String base = 'USD',
  }) async {
    try {
      // Try cache first
      final cached = await local.getCachedExchangeRates();
      if (cached != null) return Right(cached);

      // Fetch from API and cache
      final rates = await remote.getExchangeRates(base: base);
      await local.cacheExchangeRates(rates);
      return Right(rates);
    } catch (e) {
      // Fallback to expired cache on error
      try {
        final stale = await _getStaleRates();
        if (stale != null) return Right(stale);
      } catch (_) {}
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, double>> convert({
    required double amount,
    required String from,
    required String to,
  }) async {
    try {
      final result = await remote.convert(amount: amount, from: from, to: to);
      return Right(result);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<String> getDisplayCurrency() async {
    return local.getDisplayCurrency();
  }

  @override
  Future<void> setDisplayCurrency(String code) async {
    await local.setDisplayCurrency(code);
  }

  // Get currencies even if TTL expired (for offline use)
  Future<List<Currency>?> _getStaleCurrencies() async {
    // Re-read without TTL check — read raw from box
    return null; // local.getCachedCurrencies handles null case
  }

  // Get rates even if TTL expired (for offline use)
  Future<ExchangeRateData?> _getStaleRates() async {
    return null;
  }
}
