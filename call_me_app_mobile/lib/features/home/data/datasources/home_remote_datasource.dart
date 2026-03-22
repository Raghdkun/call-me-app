import 'package:dio/dio.dart';
import '../../../../core/constants/api_constants.dart';
import '../../../../core/error/exceptions.dart';
import '../models/banner_model.dart';
import '../models/slider_model.dart';
import '../models/category_model.dart';

class HomeRemoteDatasource {
  final Dio dio;

  HomeRemoteDatasource({required this.dio});

  Future<Map<String, dynamic>> getLandingData() async {
    try {
      final response = await dio.get(ApiConstants.landing);
      return response.data['data'] as Map<String, dynamic>;
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<List<CategoryModel>> getCategories() async {
    try {
      final response = await dio.get(ApiConstants.categories);
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => CategoryModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<List<SliderModel>> getSliders() async {
    try {
      final response = await dio.get(ApiConstants.sliders);
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => SliderModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }

  Future<List<BannerModel>> getBanners() async {
    try {
      final response = await dio.get(ApiConstants.banners);
      final data = response.data['data'] as List<dynamic>;
      return data
          .map((e) => BannerModel.fromJson(e as Map<String, dynamic>))
          .toList();
    } on DioException {
      rethrow;
    } catch (e) {
      throw ServerException(message: e.toString());
    }
  }
}
