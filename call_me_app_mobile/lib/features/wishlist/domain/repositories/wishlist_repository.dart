import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/wishlist_item.dart';

abstract class WishlistRepository {
  Future<Either<Failure, List<WishlistItem>>> getWishlist();
  Future<Either<Failure, void>> addToWishlist(int productId);
  Future<Either<Failure, void>> removeFromWishlist(int productId);
  Future<Either<Failure, bool>> isInWishlist(int productId);
}
