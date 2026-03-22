import 'package:dartz/dartz.dart';
import '../../../../core/error/error_handler.dart';
import '../../../../core/error/failures.dart';
import '../../domain/entities/banner.dart';
import '../../domain/entities/slider_entity.dart';
import '../../domain/entities/category.dart';
import '../../domain/repositories/home_repository.dart';
import '../datasources/home_remote_datasource.dart';
import '../models/banner_model.dart';
import '../models/slider_model.dart';
import '../models/category_model.dart';

class HomeRepositoryImpl implements HomeRepository {
  final HomeRemoteDatasource remote;

  HomeRepositoryImpl({required this.remote});

  @override
  Future<Either<Failure, LandingData>> getLandingData() async {
    try {
      final data = await remote.getLandingData();
      final sliders =
          (data['sliders'] as List<dynamic>?)
              ?.map((e) => SliderModel.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [];
      final banners =
          (data['banners'] as List<dynamic>?)
              ?.map((e) => BannerModel.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [];
      final categories =
          (data['categories'] as List<dynamic>?)
              ?.map((e) => CategoryModel.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [];

      return Right(
        LandingData(
          sliders: sliders,
          banners: banners,
          categories: categories,
          featuredProducts: data['featured_products'] as List<dynamic>? ?? [],
          newArrivals: data['new_arrivals'] as List<dynamic>? ?? [],
          topRated: data['top_rated'] as List<dynamic>? ?? [],
        ),
      );
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, List<Category>>> getCategories() async {
    try {
      final categories = await remote.getCategories();
      return Right(categories);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, List<SliderEntity>>> getSliders() async {
    try {
      final sliders = await remote.getSliders();
      return Right(sliders);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }

  @override
  Future<Either<Failure, List<BannerEntity>>> getBanners() async {
    try {
      final banners = await remote.getBanners();
      return Right(banners);
    } catch (e) {
      return Left(ErrorHandler.handleException(e));
    }
  }
}
