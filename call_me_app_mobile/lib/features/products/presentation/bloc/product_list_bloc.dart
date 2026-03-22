import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/product.dart';
import '../../domain/entities/product_filter.dart';
import '../../domain/repositories/product_repository.dart';

// ── Events ──
abstract class ProductListEvent extends Equatable {
  const ProductListEvent();
  @override
  List<Object?> get props => [];
}

class ProductListLoadRequested extends ProductListEvent {
  final ProductFilter filter;
  const ProductListLoadRequested({this.filter = const ProductFilter()});
  @override
  List<Object?> get props => [filter];
}

class ProductListLoadMore extends ProductListEvent {
  const ProductListLoadMore();
}

class ProductListFilterChanged extends ProductListEvent {
  final ProductFilter filter;
  const ProductListFilterChanged(this.filter);
  @override
  List<Object?> get props => [filter];
}

// ── States ──
abstract class ProductListState extends Equatable {
  const ProductListState();
  @override
  List<Object?> get props => [];
}

class ProductListInitial extends ProductListState {
  const ProductListInitial();
}

class ProductListLoading extends ProductListState {
  const ProductListLoading();
}

class ProductListLoaded extends ProductListState {
  final List<Product> products;
  final bool hasMore;
  final bool isLoadingMore;
  final ProductFilter currentFilter;
  final int totalCount;

  const ProductListLoaded({
    required this.products,
    required this.hasMore,
    this.isLoadingMore = false,
    required this.currentFilter,
    required this.totalCount,
  });

  ProductListLoaded copyWith({
    List<Product>? products,
    bool? hasMore,
    bool? isLoadingMore,
    ProductFilter? currentFilter,
    int? totalCount,
  }) {
    return ProductListLoaded(
      products: products ?? this.products,
      hasMore: hasMore ?? this.hasMore,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      currentFilter: currentFilter ?? this.currentFilter,
      totalCount: totalCount ?? this.totalCount,
    );
  }

  @override
  List<Object?> get props => [
    products,
    hasMore,
    isLoadingMore,
    currentFilter,
    totalCount,
  ];
}

class ProductListError extends ProductListState {
  final String message;
  const ProductListError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class ProductListBloc extends Bloc<ProductListEvent, ProductListState> {
  final ProductRepository repository;

  ProductListBloc({required this.repository})
    : super(const ProductListInitial()) {
    on<ProductListLoadRequested>(_onLoadRequested);
    on<ProductListLoadMore>(_onLoadMore);
    on<ProductListFilterChanged>(_onFilterChanged);
  }

  Future<void> _onLoadRequested(
    ProductListLoadRequested event,
    Emitter<ProductListState> emit,
  ) async {
    emit(const ProductListLoading());
    final result = await repository.getProducts(event.filter);
    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (data) => emit(
        ProductListLoaded(
          products: data.items,
          hasMore: data.hasMorePages,
          currentFilter: event.filter,
          totalCount: data.total,
        ),
      ),
    );
  }

  Future<void> _onLoadMore(
    ProductListLoadMore event,
    Emitter<ProductListState> emit,
  ) async {
    if (state is! ProductListLoaded) return;
    final current = state as ProductListLoaded;
    if (!current.hasMore || current.isLoadingMore) return;

    emit(current.copyWith(isLoadingMore: true));

    final nextFilter = current.currentFilter.copyWith(
      page: current.currentFilter.page + 1,
    );
    final result = await repository.getProducts(nextFilter);
    result.fold(
      (failure) => emit(current.copyWith(isLoadingMore: false)),
      (data) => emit(
        ProductListLoaded(
          products: [...current.products, ...data.items],
          hasMore: data.hasMorePages,
          currentFilter: nextFilter,
          totalCount: data.total,
        ),
      ),
    );
  }

  Future<void> _onFilterChanged(
    ProductListFilterChanged event,
    Emitter<ProductListState> emit,
  ) async {
    emit(const ProductListLoading());
    final filter = event.filter.copyWith(page: 1);
    final result = await repository.getProducts(filter);
    result.fold(
      (failure) => emit(ProductListError(failure.message)),
      (data) => emit(
        ProductListLoaded(
          products: data.items,
          hasMore: data.hasMorePages,
          currentFilter: filter,
          totalCount: data.total,
        ),
      ),
    );
  }
}
