import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../constants/api_constants.dart';
import '../constants/storage_keys.dart';

class AuthInterceptor extends Interceptor {
  final FlutterSecureStorage _secureStorage;
  final Dio _dio;
  bool _isRefreshing = false;
  final List<({RequestOptions options, ErrorInterceptorHandler handler})>
  _queue = [];

  AuthInterceptor({
    required FlutterSecureStorage secureStorage,
    required Dio refreshDio,
  }) : _secureStorage = secureStorage,
       _dio = refreshDio;

  @override
  void onRequest(
    RequestOptions options,
    RequestInterceptorHandler handler,
  ) async {
    final token = await _secureStorage.read(key: StorageKeys.accessToken);
    if (token != null) {
      options.headers['Authorization'] = 'Bearer $token';
    }

    // Set locale header
    final locale = options.headers['Accept-Language'] ?? 'en';
    options.headers['Accept-Language'] = locale;

    handler.next(options);
  }

  @override
  void onError(DioException err, ErrorInterceptorHandler handler) async {
    if (err.response?.statusCode != 401) {
      return handler.next(err);
    }

    if (_isRefreshing) {
      _queue.add((options: err.requestOptions, handler: handler));
      return;
    }

    _isRefreshing = true;

    try {
      final refreshToken = await _secureStorage.read(
        key: StorageKeys.refreshToken,
      );
      if (refreshToken == null) {
        _isRefreshing = false;
        return handler.next(err);
      }

      final response = await _dio.post(
        '${ApiConstants.authBaseUrl}${ApiConstants.refreshToken}',
        data: {'refresh_token': refreshToken},
      );

      final newAccessToken = response.data['access_token'] as String;
      final newRefreshToken = response.data['refresh_token'] as String;

      await _secureStorage.write(
        key: StorageKeys.accessToken,
        value: newAccessToken,
      );
      await _secureStorage.write(
        key: StorageKeys.refreshToken,
        value: newRefreshToken,
      );

      _isRefreshing = false;

      // Retry original request
      err.requestOptions.headers['Authorization'] = 'Bearer $newAccessToken';
      final retryResponse = await _dio.fetch(err.requestOptions);
      handler.resolve(retryResponse);

      // Retry queued requests
      for (final item in _queue) {
        item.options.headers['Authorization'] = 'Bearer $newAccessToken';
        _dio
            .fetch(item.options)
            .then(
              (r) => item.handler.resolve(r),
              onError: (e) => item.handler.reject(e as DioException),
            );
      }
      _queue.clear();
    } catch (e) {
      _isRefreshing = false;
      _queue.clear();
      // Clear tokens on refresh failure
      await _secureStorage.delete(key: StorageKeys.accessToken);
      await _secureStorage.delete(key: StorageKeys.refreshToken);
      handler.next(err);
    }
  }
}
