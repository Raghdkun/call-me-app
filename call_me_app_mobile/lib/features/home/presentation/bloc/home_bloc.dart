import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/banner.dart';
import '../../domain/entities/slider_entity.dart';
import '../../domain/entities/category.dart';
import '../../domain/repositories/home_repository.dart';

// ── Events ──
abstract class HomeEvent extends Equatable {
  const HomeEvent();
  @override
  List<Object?> get props => [];
}

class HomeLoadRequested extends HomeEvent {
  const HomeLoadRequested();
}

class HomeRefreshRequested extends HomeEvent {
  const HomeRefreshRequested();
}

// ── States ──
abstract class HomeState extends Equatable {
  const HomeState();
  @override
  List<Object?> get props => [];
}

class HomeInitial extends HomeState {
  const HomeInitial();
}

class HomeLoading extends HomeState {
  const HomeLoading();
}

class HomeLoaded extends HomeState {
  final List<SliderEntity> sliders;
  final List<BannerEntity> banners;
  final List<Category> categories;
  final List<dynamic> featuredProducts;
  final List<dynamic> newArrivals;
  final List<dynamic> topRated;

  const HomeLoaded({
    required this.sliders,
    required this.banners,
    required this.categories,
    required this.featuredProducts,
    required this.newArrivals,
    required this.topRated,
  });

  @override
  List<Object?> get props => [
    sliders,
    banners,
    categories,
    featuredProducts,
    newArrivals,
    topRated,
  ];
}

class HomeError extends HomeState {
  final String message;

  const HomeError(this.message);

  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class HomeBloc extends Bloc<HomeEvent, HomeState> {
  final HomeRepository repository;

  HomeBloc({required this.repository}) : super(const HomeInitial()) {
    on<HomeLoadRequested>(_onLoadRequested);
    on<HomeRefreshRequested>(_onRefreshRequested);
  }

  Future<void> _onLoadRequested(
    HomeLoadRequested event,
    Emitter<HomeState> emit,
  ) async {
    emit(const HomeLoading());
    await _loadData(emit);
  }

  Future<void> _onRefreshRequested(
    HomeRefreshRequested event,
    Emitter<HomeState> emit,
  ) async {
    await _loadData(emit);
  }

  Future<void> _loadData(Emitter<HomeState> emit) async {
    final result = await repository.getLandingData();
    result.fold(
      (failure) => emit(HomeError(failure.message)),
      (data) => emit(
        HomeLoaded(
          sliders: data.sliders,
          banners: data.banners,
          categories: data.categories,
          featuredProducts: data.featuredProducts,
          newArrivals: data.newArrivals,
          topRated: data.topRated,
        ),
      ),
    );
  }
}
