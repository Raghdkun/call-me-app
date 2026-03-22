import 'package:dio/dio.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/exceptions.dart';
import '../models/currency_model.dart';
import '../models/exchange_rate_model.dart';

class CurrencyRemoteDatasource {
  final Dio dio;

  CurrencyRemoteDatasource({required this.dio});

  Future<List<CurrencyModel>> getCurrencies() async {
    try {
      final response = await dio.get(ApiConstants.currencies);
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => CurrencyModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<ExchangeRateDataModel> getExchangeRates({String base = 'USD'}) async {
    try {
      final response = await dio.get(
        ApiConstants.currencyRates,
        queryParameters: {'base': base},
      );
      return ExchangeRateDataModel.fromJson(
        response.data as Map<String, dynamic>,
      );
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<double> convert({
    required double amount,
    required String from,
    required String to,
  }) async {
    try {
      final response = await dio.get(
        ApiConstants.currencyConvert,
        queryParameters: {'amount': amount, 'from': from, 'to': to},
      );
      final data = response.data['data'] as Map<String, dynamic>;
      return (data['converted_amount'] as num).toDouble();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }
}
