import 'package:equatable/equatable.dart';

class Currency extends Equatable {
  final int id;
  final String code;
  final String name;
  final String nameAr;
  final String symbol;
  final String symbolAr;
  final int decimalDigits;
  final bool isBase;
  final bool isActive;
  final String? format;
  final String position; // 'before' or 'after'

  const Currency({
    required this.id,
    required this.code,
    required this.name,
    required this.nameAr,
    required this.symbol,
    required this.symbolAr,
    required this.decimalDigits,
    required this.isBase,
    required this.isActive,
    this.format,
    this.position = 'before',
  });

  @override
  List<Object?> get props => [id, code, name, symbol, isBase];
}
