import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/product.dart';
import '../entities/product_filter.dart';
import '../entities/review.dart';

class PaginatedResult<T> {
  final List<T> items;
  final int currentPage;
  final int lastPage;
  final int total;
  final bool hasMorePages;

  const PaginatedResult({
    required this.items,
    required this.currentPage,
    required this.lastPage,
    required this.total,
    required this.hasMorePages,
  });
}

abstract class ProductRepository {
  Future<Either<Failure, PaginatedResult<Product>>> getProducts(
    ProductFilter filter,
  );
  Future<Either<Failure, Product>> getProductBySlug(String slug);
  Future<Either<Failure, List<Product>>> getRelatedProducts(int productId);
  Future<Either<Failure, PaginatedResult<Product>>> searchProducts(
    String query, {
    int page = 1,
  });
  Future<Either<Failure, List<Review>>> getProductReviews(int productId);
  Future<Either<Failure, Review>> addReview({
    required int productId,
    required int rating,
    String? comment,
  });
}
