import 'package:dartz/dartz.dart' hide Order;
import '../../../../core/error/failures.dart';
import '../../../products/domain/repositories/product_repository.dart';
import '../entities/order.dart';

abstract class OrderRepository {
  Future<Either<Failure, PaginatedResult<Order>>> getOrders({
    int page = 1,
    String? status,
  });
  Future<Either<Failure, Order>> getOrderById(int id);
  Future<Either<Failure, void>> cancelOrder(int id);
  Future<Either<Failure, void>> reorder(int id);
}
