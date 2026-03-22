import 'package:dartz/dartz.dart' hide Order;
import '../../../../core/error/error_handler.dart';
import '../../../../core/error/failures.dart';
import '../../../products/domain/repositories/product_repository.dart';
import '../../domain/entities/order.dart';
import '../../domain/repositories/order_repository.dart';
import '../datasources/order_remote_datasource.dart';

class OrderRepositoryImpl implements OrderRepository {
  final OrderRemoteDatasource remote;

  OrderRepositoryImpl({required this.remote});

  @override
  Future<Either<Failure, PaginatedResult<Order>>> getOrders({
    int page = 1,
    String? status,
  }) async {
    try {
      final result = await remote.getOrders(page: page, status: status);
      return Right(result);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Order>> getOrderById(int id) async {
    try {
      final order = await remote.getOrderById(id);
      return Right(order);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, void>> cancelOrder(int id) async {
    try {
      await remote.cancelOrder(id);
      return const Right(null);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, void>> reorder(int id) async {
    try {
      await remote.reorder(id);
      return const Right(null);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }
}
