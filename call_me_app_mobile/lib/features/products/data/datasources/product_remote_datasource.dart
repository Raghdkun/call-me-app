import 'package:dio/dio.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/exceptions.dart';
import '../models/product_model.dart';
import '../models/review_model.dart';

class ProductRemoteDatasource {
  final Dio dio;

  ProductRemoteDatasource({required this.dio});

  Future<Map<String, dynamic>> getProducts(
    Map<String, dynamic> queryParams,
  ) async {
    try {
      final response = await dio.get(
        ApiConstants.products,
        queryParameters: queryParams,
      );
      return response.data as Map<String, dynamic>;
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<ProductModel> getProductBySlug(String slug) async {
    try {
      final response = await dio.get('${ApiConstants.products}/$slug');
      final data = response.data['data'] as Map<String, dynamic>;
      return ProductModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<List<ProductModel>> getRelatedProducts(int productId) async {
    try {
      final response = await dio.get(
        '${ApiConstants.products}/$productId/related',
      );
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => ProductModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<Map<String, dynamic>> searchProducts(
    String query, {
    int page = 1,
  }) async {
    try {
      final response = await dio.get(
        ApiConstants.search,
        queryParameters: {'q': query, 'page': page},
      );
      return response.data as Map<String, dynamic>;
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<List<ReviewModel>> getProductReviews(int productId) async {
    try {
      final response = await dio.get(
        '${ApiConstants.products}/$productId${ApiConstants.reviews}',
      );
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => ReviewModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<ReviewModel> addReview({
    required int productId,
    required int rating,
    String? comment,
  }) async {
    try {
      final response = await dio.post(
        '${ApiConstants.products}/$productId${ApiConstants.reviews}',
        data: {'rating': rating, if (comment != null) 'comment': comment},
      );
      final data = response.data['data'] as Map<String, dynamic>;
      return ReviewModel.fromJson(data);
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }
}
