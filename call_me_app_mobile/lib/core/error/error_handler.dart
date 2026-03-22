import 'package:dio/dio.dart';
import 'exceptions.dart';
import 'failures.dart';

class ErrorHandler {
  static Failure handleException(dynamic error) {
    if (error is ServerException) {
      return ServerFailure(
        error.message,
        statusCode: error.statusCode,
        errors: error.errors,
      );
    }

    if (error is NetworkException) {
      return NetworkFailure(error.message);
    }

    if (error is CacheException) {
      return CacheFailure(error.message);
    }

    if (error is UnauthorizedException) {
      return UnauthorizedFailure(error.message);
    }

    if (error is DioException) {
      return _handleDioError(error);
    }

    return ServerFailure(error.toString());
  }

  static Failure _handleDioError(DioException error) {
    switch (error.type) {
      case DioExceptionType.connectionTimeout:
      case DioExceptionType.sendTimeout:
      case DioExceptionType.receiveTimeout:
        return const ServerFailure('Request timed out');
      case DioExceptionType.connectionError:
        return const NetworkFailure();
      case DioExceptionType.badResponse:
        return _handleBadResponse(error.response);
      default:
        return ServerFailure(error.message ?? 'Unknown error');
    }
  }

  static Failure _handleBadResponse(Response? response) {
    final statusCode = response?.statusCode ?? 500;
    final data = response?.data;

    String message = 'Something went wrong';
    Map<String, dynamic>? errors;

    if (data is Map<String, dynamic>) {
      message = data['message'] as String? ?? message;
      errors = data['errors'] as Map<String, dynamic>?;
    }

    if (statusCode == 401) {
      return UnauthorizedFailure(message);
    }

    if (statusCode == 422) {
      return ValidationFailure(message, errors: errors);
    }

    return ServerFailure(message, statusCode: statusCode, errors: errors);
  }
}
