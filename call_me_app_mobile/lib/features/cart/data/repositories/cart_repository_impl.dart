import 'package:dartz/dartz.dart';
import '../../../../core/error/error_handler.dart';
import '../../../../core/error/failures.dart';
import '../../domain/entities/cart.dart';
import '../../domain/repositories/cart_repository.dart';
import '../datasources/cart_remote_datasource.dart';

class CartRepositoryImpl implements CartRepository {
  final CartRemoteDatasource remote;

  CartRepositoryImpl({required this.remote});

  @override
  Future<Either<Failure, Cart>> getCart() async {
    try {
      final cart = await remote.getCart();
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Cart>> addToCart({
    required int productId,
    int? variantId,
    int quantity = 1,
  }) async {
    try {
      final cart = await remote.addToCart(
        productId: productId,
        variantId: variantId,
        quantity: quantity,
      );
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Cart>> updateCartItem({
    required int cartItemId,
    required int quantity,
  }) async {
    try {
      final cart = await remote.updateCartItem(
        cartItemId: cartItemId,
        quantity: quantity,
      );
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Cart>> removeFromCart({
    required int cartItemId,
  }) async {
    try {
      final cart = await remote.removeFromCart(cartItemId: cartItemId);
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Cart>> clearCart() async {
    try {
      final cart = await remote.clearCart();
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Cart>> applyCoupon({required String code}) async {
    try {
      final cart = await remote.applyCoupon(code: code);
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Cart>> removeCoupon() async {
    try {
      final cart = await remote.removeCoupon();
      return Right(cart);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }
}
