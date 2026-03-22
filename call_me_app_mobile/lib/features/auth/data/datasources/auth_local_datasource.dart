import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import '../../../../core/constants/storage_keys.dart';
import '../../domain/entities/auth_tokens.dart';

class AuthLocalDatasource {
  final FlutterSecureStorage secureStorage;

  AuthLocalDatasource({required this.secureStorage});

  Future<void> saveTokens(AuthTokens tokens) async {
    await Future.wait([
      secureStorage.write(
        key: StorageKeys.accessToken,
        value: tokens.accessToken,
      ),
      secureStorage.write(
        key: StorageKeys.refreshToken,
        value: tokens.refreshToken,
      ),
    ]);
  }

  Future<String?> getAccessToken() async {
    return secureStorage.read(key: StorageKeys.accessToken);
  }

  Future<String?> getRefreshToken() async {
    return secureStorage.read(key: StorageKeys.refreshToken);
  }

  Future<void> clearTokens() async {
    await Future.wait([
      secureStorage.delete(key: StorageKeys.accessToken),
      secureStorage.delete(key: StorageKeys.refreshToken),
    ]);
  }

  Future<bool> hasTokens() async {
    final token = await getAccessToken();
    return token != null && token.isNotEmpty;
  }
}
