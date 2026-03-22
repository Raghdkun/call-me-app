import 'package:dio/dio.dart';
import '../error/exceptions.dart';

class ErrorInterceptor extends Interceptor {
  @override
  void onError(DioException err, ErrorInterceptorHandler handler) {
    if (err.type == DioExceptionType.connectionError ||
        err.type == DioExceptionType.connectionTimeout) {
      return handler.reject(
        DioException(
          requestOptions: err.requestOptions,
          error: const NetworkException(),
          type: err.type,
        ),
      );
    }

    final response = err.response;
    if (response != null) {
      final data = response.data;
      String message = 'Something went wrong';
      Map<String, dynamic>? errors;

      if (data is Map<String, dynamic>) {
        message = data['message'] as String? ?? message;
        errors = data['errors'] as Map<String, dynamic>?;
      }

      if (response.statusCode == 401) {
        // Let the AuthInterceptor handle 401s first
        return handler.next(err);
      }

      return handler.reject(
        DioException(
          requestOptions: err.requestOptions,
          response: response,
          error: ServerException(
            message: message,
            statusCode: response.statusCode,
            errors: errors,
          ),
          type: err.type,
        ),
      );
    }

    handler.next(err);
  }
}
