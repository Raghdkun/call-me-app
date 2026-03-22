import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:hive/hive.dart';
import '../../domain/entities/product.dart';
import '../../domain/repositories/product_repository.dart';

// ── Events ──
abstract class SearchEvent extends Equatable {
  const SearchEvent();
  @override
  List<Object?> get props => [];
}

class SearchQueryChanged extends SearchEvent {
  final String query;
  const SearchQueryChanged(this.query);
  @override
  List<Object?> get props => [query];
}

class SearchSubmitted extends SearchEvent {
  final String query;
  const SearchSubmitted(this.query);
  @override
  List<Object?> get props => [query];
}

class SearchLoadMore extends SearchEvent {
  const SearchLoadMore();
}

class SearchHistoryCleared extends SearchEvent {
  const SearchHistoryCleared();
}

class SearchHistoryItemRemoved extends SearchEvent {
  final String query;
  const SearchHistoryItemRemoved(this.query);
  @override
  List<Object?> get props => [query];
}

// ── States ──
abstract class SearchState extends Equatable {
  const SearchState();
  @override
  List<Object?> get props => [];
}

class SearchInitial extends SearchState {
  final List<String> searchHistory;
  const SearchInitial({this.searchHistory = const []});
  @override
  List<Object?> get props => [searchHistory];
}

class SearchLoading extends SearchState {
  const SearchLoading();
}

class SearchLoaded extends SearchState {
  final String query;
  final List<Product> products;
  final bool hasMore;
  final bool isLoadingMore;
  final int currentPage;
  final int totalCount;

  const SearchLoaded({
    required this.query,
    required this.products,
    required this.hasMore,
    this.isLoadingMore = false,
    required this.currentPage,
    required this.totalCount,
  });

  SearchLoaded copyWith({
    List<Product>? products,
    bool? hasMore,
    bool? isLoadingMore,
    int? currentPage,
    int? totalCount,
  }) {
    return SearchLoaded(
      query: query,
      products: products ?? this.products,
      hasMore: hasMore ?? this.hasMore,
      isLoadingMore: isLoadingMore ?? this.isLoadingMore,
      currentPage: currentPage ?? this.currentPage,
      totalCount: totalCount ?? this.totalCount,
    );
  }

  @override
  List<Object?> get props => [
    query,
    products,
    hasMore,
    isLoadingMore,
    currentPage,
    totalCount,
  ];
}

class SearchError extends SearchState {
  final String message;
  const SearchError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class SearchBloc extends Bloc<SearchEvent, SearchState> {
  final ProductRepository repository;
  final Box<String> searchBox;

  SearchBloc({required this.repository, required this.searchBox})
    : super(
        SearchInitial(
          searchHistory: searchBox.values.toList().reversed.toList(),
        ),
      ) {
    on<SearchSubmitted>(_onSubmitted);
    on<SearchLoadMore>(_onLoadMore);
    on<SearchHistoryCleared>(_onHistoryCleared);
    on<SearchHistoryItemRemoved>(_onHistoryItemRemoved);
  }

  Future<void> _onSubmitted(
    SearchSubmitted event,
    Emitter<SearchState> emit,
  ) async {
    if (event.query.trim().isEmpty) return;

    emit(const SearchLoading());

    // Save to history
    final existing = searchBox.values.toList();
    if (existing.contains(event.query)) {
      final key = searchBox.keys.firstWhere(
        (k) => searchBox.get(k) == event.query,
      );
      await searchBox.delete(key);
    }
    await searchBox.add(event.query);
    // Keep only last 20
    if (searchBox.length > 20) {
      await searchBox.deleteAt(0);
    }

    final result = await repository.searchProducts(event.query);
    result.fold(
      (failure) => emit(SearchError(failure.message)),
      (data) => emit(
        SearchLoaded(
          query: event.query,
          products: data.items,
          hasMore: data.hasMorePages,
          currentPage: data.currentPage,
          totalCount: data.total,
        ),
      ),
    );
  }

  Future<void> _onLoadMore(
    SearchLoadMore event,
    Emitter<SearchState> emit,
  ) async {
    if (state is! SearchLoaded) return;
    final current = state as SearchLoaded;
    if (!current.hasMore || current.isLoadingMore) return;

    emit(current.copyWith(isLoadingMore: true));

    final result = await repository.searchProducts(
      current.query,
      page: current.currentPage + 1,
    );
    result.fold(
      (failure) => emit(current.copyWith(isLoadingMore: false)),
      (data) => emit(
        current.copyWith(
          products: [...current.products, ...data.items],
          hasMore: data.hasMorePages,
          currentPage: data.currentPage,
          totalCount: data.total,
          isLoadingMore: false,
        ),
      ),
    );
  }

  Future<void> _onHistoryCleared(
    SearchHistoryCleared event,
    Emitter<SearchState> emit,
  ) async {
    await searchBox.clear();
    emit(const SearchInitial());
  }

  Future<void> _onHistoryItemRemoved(
    SearchHistoryItemRemoved event,
    Emitter<SearchState> emit,
  ) async {
    final key = searchBox.keys.firstWhere(
      (k) => searchBox.get(k) == event.query,
      orElse: () => null,
    );
    if (key != null) await searchBox.delete(key);
    emit(
      SearchInitial(searchHistory: searchBox.values.toList().reversed.toList()),
    );
  }
}
