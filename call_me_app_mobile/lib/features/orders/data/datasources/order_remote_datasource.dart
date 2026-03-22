import 'package:dio/dio.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/exceptions.dart';
import '../../../products/domain/repositories/product_repository.dart';
import '../models/order_model.dart';

class OrderRemoteDatasource {
  final Dio dio;

  OrderRemoteDatasource({required this.dio});

  Future<PaginatedResult<OrderModel>> getOrders({
    int page = 1,
    String? status,
  }) async {
    try {
      final response = await dio.get(
        ApiConstants.orders,
        queryParameters: {'page': page, if (status != null) 'status': status},
      );
      final data = response.data;
      final items = (data['data'] as List<dynamic>)
          .map((e) => OrderModel.fromJson(e as Map<String, dynamic>))
          .toList();
      final meta = data['meta'] as Map<String, dynamic>?;
      return PaginatedResult(
        items: items,
        currentPage: meta?['current_page'] as int? ?? page,
        lastPage: meta?['last_page'] as int? ?? 1,
        total: meta?['total'] as int? ?? items.length,
        hasMorePages:
            (meta?['current_page'] as int? ?? page) <
            (meta?['last_page'] as int? ?? 1),
      );
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<OrderModel> getOrderById(int id) async {
    try {
      final response = await dio.get('${ApiConstants.orders}/$id');
      final data = response.data['data'] as Map<String, dynamic>;
      return OrderModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<void> cancelOrder(int id) async {
    try {
      await dio.post('${ApiConstants.orders}/$id/cancel');
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<void> reorder(int id) async {
    try {
      await dio.post('${ApiConstants.orders}/$id/reorder');
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }
}
