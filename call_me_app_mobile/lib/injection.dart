import 'package:dio/dio.dart';
import 'package:flutter_secure_storage/flutter_secure_storage.dart';
import 'package:get_it/get_it.dart';
import 'package:hive_flutter/hive_flutter.dart';

import 'core/network/api_interceptor.dart';
import 'core/network/connectivity_service.dart';
import 'core/network/dio_client.dart';
import 'core/network/error_interceptor.dart';
import 'core/constants/storage_keys.dart';

import 'features/auth/data/datasources/auth_local_datasource.dart';
import 'features/auth/data/datasources/auth_remote_datasource.dart';
import 'features/auth/data/repositories/auth_repository_impl.dart';
import 'features/auth/domain/repositories/auth_repository.dart';
import 'features/auth/presentation/bloc/auth_bloc.dart';

import 'features/home/data/datasources/home_remote_datasource.dart';
import 'features/home/data/repositories/home_repository_impl.dart';
import 'features/home/domain/repositories/home_repository.dart';
import 'features/home/presentation/bloc/home_bloc.dart';

import 'features/products/data/datasources/product_remote_datasource.dart';
import 'features/products/data/repositories/product_repository_impl.dart';
import 'features/products/domain/repositories/product_repository.dart';
import 'features/products/presentation/bloc/product_list_bloc.dart';
import 'features/products/presentation/bloc/product_detail_bloc.dart';
import 'features/products/presentation/bloc/search_bloc.dart';

import 'features/cart/data/datasources/cart_remote_datasource.dart';
import 'features/cart/data/repositories/cart_repository_impl.dart';
import 'features/cart/domain/repositories/cart_repository.dart';
import 'features/cart/presentation/bloc/cart_bloc.dart';

import 'features/orders/data/datasources/order_remote_datasource.dart';
import 'features/orders/data/repositories/order_repository_impl.dart';
import 'features/orders/domain/repositories/order_repository.dart';
import 'features/orders/presentation/bloc/orders_bloc.dart';

import 'features/wishlist/data/datasources/wishlist_remote_datasource.dart';
import 'features/wishlist/data/repositories/wishlist_repository_impl.dart';
import 'features/wishlist/domain/repositories/wishlist_repository.dart';
import 'features/wishlist/presentation/bloc/wishlist_bloc.dart';

import 'features/currency/data/datasources/currency_local_datasource.dart';
import 'features/currency/data/datasources/currency_remote_datasource.dart';
import 'features/currency/data/repositories/currency_repository_impl.dart';
import 'features/currency/domain/repositories/currency_repository.dart';
import 'features/currency/presentation/bloc/currency_bloc.dart';

final getIt = GetIt.instance;

Future<void> configureDependencies() async {
  // ── External ──
  const secureStorage = FlutterSecureStorage();
  getIt.registerSingleton<FlutterSecureStorage>(secureStorage);

  // Hive boxes
  await Hive.initFlutter();
  final settingsBox = await Hive.openBox(StorageKeys.settingsBox);
  final cacheBox = await Hive.openBox(StorageKeys.cacheBox);
  final searchBox = await Hive.openBox<String>(StorageKeys.searchHistoryBox);
  getIt.registerSingleton<Box>(settingsBox, instanceName: 'settings');
  getIt.registerSingleton<Box>(cacheBox, instanceName: 'cache');
  getIt.registerSingleton<Box<String>>(searchBox, instanceName: 'search');

  // ── Network ──
  final refreshDio = Dio();
  getIt.registerSingleton<ConnectivityService>(ConnectivityService());

  final authInterceptor = AuthInterceptor(
    secureStorage: secureStorage,
    refreshDio: refreshDio,
  );
  final errorInterceptor = ErrorInterceptor();

  final dioClient = DioClient(
    authInterceptor: authInterceptor,
    errorInterceptor: errorInterceptor,
  );
  getIt.registerSingleton<DioClient>(dioClient);
  getIt.registerSingleton<Dio>(dioClient.dio);

  // ── Data Sources ──
  getIt.registerLazySingleton<AuthLocalDatasource>(
    () => AuthLocalDatasource(secureStorage: getIt()),
  );
  getIt.registerLazySingleton<AuthRemoteDatasource>(
    () => AuthRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<HomeRemoteDatasource>(
    () => HomeRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<ProductRemoteDatasource>(
    () => ProductRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<CartRemoteDatasource>(
    () => CartRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<OrderRemoteDatasource>(
    () => OrderRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<WishlistRemoteDatasource>(
    () => WishlistRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<CurrencyRemoteDatasource>(
    () => CurrencyRemoteDatasource(dio: getIt()),
  );
  getIt.registerLazySingleton<CurrencyLocalDatasource>(
    () => CurrencyLocalDatasource(
      settingsBox: getIt(instanceName: 'settings'),
      cacheBox: getIt(instanceName: 'cache'),
    ),
  );

  // ── Repositories ──
  getIt.registerLazySingleton<AuthRepository>(
    () => AuthRepositoryImpl(remote: getIt(), local: getIt()),
  );
  getIt.registerLazySingleton<HomeRepository>(
    () => HomeRepositoryImpl(remote: getIt()),
  );
  getIt.registerLazySingleton<ProductRepository>(
    () => ProductRepositoryImpl(remote: getIt(), connectivity: getIt()),
  );
  getIt.registerLazySingleton<CartRepository>(
    () => CartRepositoryImpl(remote: getIt()),
  );
  getIt.registerLazySingleton<OrderRepository>(
    () => OrderRepositoryImpl(remote: getIt()),
  );
  getIt.registerLazySingleton<WishlistRepository>(
    () => WishlistRepositoryImpl(remote: getIt()),
  );
  getIt.registerLazySingleton<CurrencyRepository>(
    () => CurrencyRepositoryImpl(remote: getIt(), local: getIt()),
  );

  // ── BLoCs ──
  getIt.registerFactory<AuthBloc>(() => AuthBloc(repository: getIt()));
  getIt.registerFactory<HomeBloc>(() => HomeBloc(repository: getIt()));
  getIt.registerFactory<ProductListBloc>(
    () => ProductListBloc(repository: getIt()),
  );
  getIt.registerFactory<ProductDetailBloc>(
    () => ProductDetailBloc(repository: getIt()),
  );
  getIt.registerFactory<SearchBloc>(
    () => SearchBloc(
      repository: getIt(),
      searchBox: getIt(instanceName: 'search'),
    ),
  );
  getIt.registerFactory<CartBloc>(() => CartBloc(repository: getIt()));
  getIt.registerFactory<OrdersBloc>(() => OrdersBloc(repository: getIt()));
  getIt.registerFactory<WishlistBloc>(() => WishlistBloc(repository: getIt()));
  getIt.registerFactory<CurrencyBloc>(() => CurrencyBloc(repository: getIt()));
}
