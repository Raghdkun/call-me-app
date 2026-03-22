import 'package:dio/dio.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/exceptions.dart';
import '../models/cart_model.dart';

class CartRemoteDatasource {
  final Dio dio;

  CartRemoteDatasource({required this.dio});

  Future<CartModel> getCart() async {
    try {
      final response = await dio.get(ApiConstants.cart);
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<CartModel> addToCart({
    required int productId,
    int? variantId,
    int quantity = 1,
  }) async {
    try {
      final response = await dio.post(
        ApiConstants.cartAdd,
        data: {
          'product_id': productId,
          if (variantId != null) 'variant_id': variantId,
          'quantity': quantity,
        },
      );
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<CartModel> updateCartItem({
    required int cartItemId,
    required int quantity,
  }) async {
    try {
      final response = await dio.put(
        '${ApiConstants.cartUpdate}/$cartItemId',
        data: {'quantity': quantity},
      );
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<CartModel> removeFromCart({required int cartItemId}) async {
    try {
      final response = await dio.delete(
        '${ApiConstants.cartRemove}/$cartItemId',
      );
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<CartModel> clearCart() async {
    try {
      final response = await dio.delete(ApiConstants.cartClear);
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<CartModel> applyCoupon({required String code}) async {
    try {
      final response = await dio.post(
        ApiConstants.cartCoupon,
        data: {'code': code},
      );
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<CartModel> removeCoupon() async {
    try {
      final response = await dio.delete(ApiConstants.cartCoupon);
      final data = response.data['data'] as Map<String, dynamic>;
      return CartModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }
}
