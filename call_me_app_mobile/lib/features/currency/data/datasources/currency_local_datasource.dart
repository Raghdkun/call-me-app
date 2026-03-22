import 'dart:convert';
import 'package:hive/hive.dart';
import '../../../../core/constants/app_constants.dart';
import '../../../../core/constants/storage_keys.dart';
import '../models/currency_model.dart';
import '../models/exchange_rate_model.dart';

class CurrencyLocalDatasource {
  final Box settingsBox;
  final Box cacheBox;

  CurrencyLocalDatasource({required this.settingsBox, required this.cacheBox});

  // ── Display Currency Preference ──

  Future<String> getDisplayCurrency() async {
    return settingsBox.get(StorageKeys.displayCurrency, defaultValue: 'USD')
        as String;
  }

  Future<void> setDisplayCurrency(String code) async {
    await settingsBox.put(StorageKeys.displayCurrency, code);
  }

  // ── Cached Currencies ──

  Future<List<CurrencyModel>?> getCachedCurrencies() async {
    final raw = cacheBox.get(StorageKeys.cachedCurrencies);
    if (raw == null) return null;

    final cached = jsonDecode(raw as String) as Map<String, dynamic>;
    final timestamp = DateTime.tryParse(cached['timestamp'] as String? ?? '');
    if (timestamp == null) return null;

    // Check TTL
    final ttl = Duration(minutes: AppConstants.currencyCacheTtl);
    if (DateTime.now().difference(timestamp) > ttl) return null;

    final items = (cached['data'] as List<dynamic>)
        .map((e) => CurrencyModel.fromJson(e as Map<String, dynamic>))
        .toList();
    return items;
  }

  Future<void> cacheCurrencies(List<CurrencyModel> currencies) async {
    final data = {
      'timestamp': DateTime.now().toIso8601String(),
      'data': currencies.map((c) => c.toJson()).toList(),
    };
    await cacheBox.put(StorageKeys.cachedCurrencies, jsonEncode(data));
  }

  // ── Cached Exchange Rates ──

  Future<ExchangeRateDataModel?> getCachedExchangeRates() async {
    final raw = cacheBox.get(StorageKeys.cachedExchangeRates);
    if (raw == null) return null;

    final cached = jsonDecode(raw as String) as Map<String, dynamic>;
    final timestamp = DateTime.tryParse(cached['timestamp'] as String? ?? '');
    if (timestamp == null) return null;

    // Check TTL
    final ttl = Duration(minutes: AppConstants.currencyCacheTtl);
    if (DateTime.now().difference(timestamp) > ttl) return null;

    return ExchangeRateDataModel.fromJson(
      cached['data'] as Map<String, dynamic>,
    );
  }

  Future<void> cacheExchangeRates(ExchangeRateDataModel data) async {
    final cache = {
      'timestamp': DateTime.now().toIso8601String(),
      'data': data.toJson(),
    };
    await cacheBox.put(StorageKeys.cachedExchangeRates, jsonEncode(cache));
  }

  Future<void> clearCache() async {
    await cacheBox.delete(StorageKeys.cachedCurrencies);
    await cacheBox.delete(StorageKeys.cachedExchangeRates);
  }
}
