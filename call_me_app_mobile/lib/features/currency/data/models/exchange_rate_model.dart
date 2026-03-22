import '../../domain/entities/exchange_rate.dart';

class ExchangeRateDataModel extends ExchangeRateData {
  const ExchangeRateDataModel({
    required super.base,
    required super.rates,
    required super.source,
    required super.fetchedAt,
  });

  factory ExchangeRateDataModel.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? json;
    final ratesRaw = data['rates'] as Map<String, dynamic>? ?? {};
    final rates = ratesRaw.map<String, double>(
      (key, value) => MapEntry(key, (value as num).toDouble()),
    );
    return ExchangeRateDataModel(
      base: data['base'] as String? ?? 'USD',
      rates: rates,
      source: data['source'] as String? ?? 'market',
      fetchedAt:
          data['fetched_at'] as String? ?? DateTime.now().toIso8601String(),
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'base': base,
      'rates': rates,
      'source': source,
      'fetched_at': fetchedAt,
    };
  }
}
