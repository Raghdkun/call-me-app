import 'package:dartz/dartz.dart';
import '../../../../core/error/error_handler.dart';
import '../../../../core/error/failures.dart';
import '../../../../core/network/connectivity_service.dart';
import '../../domain/entities/product.dart';
import '../../domain/entities/product_filter.dart';
import '../../domain/entities/review.dart';
import '../../domain/repositories/product_repository.dart';
import '../datasources/product_remote_datasource.dart';
import '../models/product_model.dart';

class ProductRepositoryImpl implements ProductRepository {
  final ProductRemoteDatasource remote;
  final ConnectivityService connectivity;

  ProductRepositoryImpl({required this.remote, required this.connectivity});

  @override
  Future<Either<Failure, PaginatedResult<Product>>> getProducts(
    ProductFilter filter,
  ) async {
    try {
      final response = await remote.getProducts(filter.toQueryParams());
      final data = response['data'] as List<dynamic>;
      final meta = response['meta'] as Map<String, dynamic>?;

      final products = data
          .map((e) => ProductModel.fromJson(e as Map<String, dynamic>))
          .toList();

      return Right(
        PaginatedResult(
          items: products,
          currentPage: meta?['current_page'] as int? ?? 1,
          lastPage: meta?['last_page'] as int? ?? 1,
          total: meta?['total'] as int? ?? products.length,
          hasMorePages:
              (meta?['current_page'] as int? ?? 1) <
              (meta?['last_page'] as int? ?? 1),
        ),
      );
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Product>> getProductBySlug(String slug) async {
    try {
      final product = await remote.getProductBySlug(slug);
      return Right(product);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, List<Product>>> getRelatedProducts(
    int productId,
  ) async {
    try {
      final products = await remote.getRelatedProducts(productId);
      return Right(products);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, PaginatedResult<Product>>> searchProducts(
    String query, {
    int page = 1,
  }) async {
    try {
      final response = await remote.searchProducts(query, page: page);
      final data = response['data'] as List<dynamic>;
      final meta = response['meta'] as Map<String, dynamic>?;

      final products = data
          .map((e) => ProductModel.fromJson(e as Map<String, dynamic>))
          .toList();

      return Right(
        PaginatedResult(
          items: products,
          currentPage: meta?['current_page'] as int? ?? 1,
          lastPage: meta?['last_page'] as int? ?? 1,
          total: meta?['total'] as int? ?? products.length,
          hasMorePages:
              (meta?['current_page'] as int? ?? 1) <
              (meta?['last_page'] as int? ?? 1),
        ),
      );
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, List<Review>>> getProductReviews(int productId) async {
    try {
      final reviews = await remote.getProductReviews(productId);
      return Right(reviews);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, Review>> addReview({
    required int productId,
    required int rating,
    String? comment,
  }) async {
    try {
      final review = await remote.addReview(
        productId: productId,
        rating: rating,
        comment: comment,
      );
      return Right(review);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }
}
