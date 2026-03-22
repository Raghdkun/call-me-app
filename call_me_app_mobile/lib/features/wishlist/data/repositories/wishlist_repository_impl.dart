import 'package:dartz/dartz.dart';
import '../../../../core/error/error_handler.dart';
import '../../../../core/error/failures.dart';
import '../../domain/entities/wishlist_item.dart';
import '../../domain/repositories/wishlist_repository.dart';
import '../datasources/wishlist_remote_datasource.dart';

class WishlistRepositoryImpl implements WishlistRepository {
  final WishlistRemoteDatasource remote;

  WishlistRepositoryImpl({required this.remote});

  @override
  Future<Either<Failure, List<WishlistItem>>> getWishlist() async {
    try {
      final items = await remote.getWishlist();
      return Right(items);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, void>> addToWishlist(int productId) async {
    try {
      await remote.addToWishlist(productId);
      return const Right(null);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, void>> removeFromWishlist(int productId) async {
    try {
      await remote.removeFromWishlist(productId);
      return const Right(null);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, bool>> isInWishlist(int productId) async {
    try {
      final result = await remote.isInWishlist(productId);
      return Right(result);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }
}
