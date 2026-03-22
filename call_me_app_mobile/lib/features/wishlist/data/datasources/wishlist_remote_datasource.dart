import 'package:dio/dio.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/exceptions.dart';
import '../models/wishlist_item_model.dart';

class WishlistRemoteDatasource {
  final Dio dio;

  WishlistRemoteDatasource({required this.dio});

  Future<List<WishlistItemModel>> getWishlist() async {
    try {
      final response = await dio.get(ApiConstants.wishlist);
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => WishlistItemModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<void> addToWishlist(int productId) async {
    try {
      await dio.post(ApiConstants.wishlistAdd, data: {'product_id': productId});
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<void> removeFromWishlist(int productId) async {
    try {
      await dio.delete('${ApiConstants.wishlistRemove}/$productId');
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<bool> isInWishlist(int productId) async {
    try {
      final response = await dio.get(
        '${ApiConstants.wishlistCheck}/$productId',
      );
      return response.data['data']['in_wishlist'] as bool? ?? false;
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }
}
