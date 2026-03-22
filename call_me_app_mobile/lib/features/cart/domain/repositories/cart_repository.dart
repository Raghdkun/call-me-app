import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/cart.dart';

abstract class CartRepository {
  Future<Either<Failure, Cart>> getCart();
  Future<Either<Failure, Cart>> addToCart({
    required int productId,
    int? variantId,
    int quantity = 1,
  });
  Future<Either<Failure, Cart>> updateCartItem({
    required int cartItemId,
    required int quantity,
  });
  Future<Either<Failure, Cart>> removeFromCart({required int cartItemId});
  Future<Either<Failure, Cart>> clearCart();
  Future<Either<Failure, Cart>> applyCoupon({required String code});
  Future<Either<Failure, Cart>> removeCoupon();
}
