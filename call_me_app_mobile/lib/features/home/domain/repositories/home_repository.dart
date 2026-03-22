import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/banner.dart';
import '../entities/slider_entity.dart';
import '../entities/category.dart';

class LandingData {
  final List<SliderEntity> sliders;
  final List<BannerEntity> banners;
  final List<Category> categories;
  final List<dynamic> featuredProducts;
  final List<dynamic> newArrivals;
  final List<dynamic> topRated;

  const LandingData({
    this.sliders = const [],
    this.banners = const [],
    this.categories = const [],
    this.featuredProducts = const [],
    this.newArrivals = const [],
    this.topRated = const [],
  });
}

abstract class HomeRepository {
  Future<Either<Failure, LandingData>> getLandingData();
  Future<Either<Failure, List<Category>>> getCategories();
  Future<Either<Failure, List<SliderEntity>>> getSliders();
  Future<Either<Failure, List<BannerEntity>>> getBanners();
}
