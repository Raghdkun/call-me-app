import '../../domain/entities/currency.dart';

class CurrencyModel extends Currency {
  const CurrencyModel({
    required super.id,
    required super.code,
    required super.name,
    required super.nameAr,
    required super.symbol,
    required super.symbolAr,
    required super.decimalDigits,
    required super.isBase,
    required super.isActive,
    super.format,
    super.position,
  });

  factory CurrencyModel.fromJson(Map<String, dynamic> json) {
    return CurrencyModel(
      id: json['id'] as int,
      code: json['code'] as String? ?? '',
      name: json['name'] as String? ?? '',
      nameAr: json['name_ar'] as String? ?? '',
      symbol: json['symbol'] as String? ?? '\$',
      symbolAr: json['symbol_ar'] as String? ?? '\$',
      decimalDigits: json['decimal_digits'] as int? ?? 2,
      isBase: json['is_base'] as bool? ?? false,
      isActive: json['is_active'] as bool? ?? true,
      format: json['format'] as String?,
      position: json['position'] as String? ?? 'before',
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'id': id,
      'code': code,
      'name': name,
      'name_ar': nameAr,
      'symbol': symbol,
      'symbol_ar': symbolAr,
      'decimal_digits': decimalDigits,
      'is_base': isBase,
      'is_active': isActive,
      'format': format,
      'position': position,
    };
  }
}
