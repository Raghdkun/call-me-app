import 'package:equatable/equatable.dart';

class ExchangeRate extends Equatable {
  final String baseCurrency;
  final String targetCurrency;
  final double rate;
  final String source;
  final String fetchedAt;

  const ExchangeRate({
    required this.baseCurrency,
    required this.targetCurrency,
    required this.rate,
    required this.source,
    required this.fetchedAt,
  });

  @override
  List<Object?> get props => [baseCurrency, targetCurrency, rate, source];
}

class ExchangeRateData extends Equatable {
  final String base;
  final Map<String, double> rates;
  final String source;
  final String fetchedAt;

  const ExchangeRateData({
    required this.base,
    required this.rates,
    required this.source,
    required this.fetchedAt,
  });

  double? getRate(String target) => rates[target];

  double convert(double amount, String from, String to) {
    if (from == to) return amount;
    if (from == base) {
      final rate = rates[to];
      return rate != null ? amount * rate : amount;
    }
    if (to == base) {
      final rate = rates[from];
      return rate != null && rate > 0 ? amount / rate : amount;
    }
    // Cross-currency via base
    final fromRate = rates[from];
    final toRate = rates[to];
    if (fromRate != null && fromRate > 0 && toRate != null) {
      return (amount / fromRate) * toRate;
    }
    return amount;
  }

  @override
  List<Object?> get props => [base, rates, source, fetchedAt];
}
