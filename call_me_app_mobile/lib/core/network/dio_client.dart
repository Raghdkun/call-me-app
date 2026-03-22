import 'package:dio/dio.dart';
import 'package:flutter/foundation.dart';
import '../constants/api_constants.dart';
import '../constants/app_constants.dart';
import 'api_interceptor.dart';
import 'error_interceptor.dart';

class DioClient {
  late final Dio dio;

  DioClient({
    required AuthInterceptor authInterceptor,
    required ErrorInterceptor errorInterceptor,
  }) {
    dio = Dio(
      BaseOptions(
        baseUrl: ApiConstants.baseUrl,
        connectTimeout: const Duration(
          seconds: AppConstants.connectTimeoutSeconds,
        ),
        receiveTimeout: const Duration(
          seconds: AppConstants.receiveTimeoutSeconds,
        ),
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'X-App-Source': 'mobile',
        },
      ),
    );

    dio.interceptors.addAll([
      authInterceptor,
      errorInterceptor,
      if (kDebugMode) LogInterceptor(responseBody: true, requestBody: true),
    ]);
  }
}
