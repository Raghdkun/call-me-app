import 'package:equatable/equatable.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../../domain/entities/product.dart';
import '../../domain/entities/review.dart';
import '../../domain/repositories/product_repository.dart';

// ── Events ──
abstract class ProductDetailEvent extends Equatable {
  const ProductDetailEvent();
  @override
  List<Object?> get props => [];
}

class ProductDetailLoadRequested extends ProductDetailEvent {
  final String slug;
  const ProductDetailLoadRequested(this.slug);
  @override
  List<Object?> get props => [slug];
}

class ProductDetailReviewSubmitted extends ProductDetailEvent {
  final int productId;
  final int rating;
  final String? comment;
  const ProductDetailReviewSubmitted({
    required this.productId,
    required this.rating,
    this.comment,
  });
  @override
  List<Object?> get props => [productId, rating, comment];
}

// ── States ──
abstract class ProductDetailState extends Equatable {
  const ProductDetailState();
  @override
  List<Object?> get props => [];
}

class ProductDetailInitial extends ProductDetailState {
  const ProductDetailInitial();
}

class ProductDetailLoading extends ProductDetailState {
  const ProductDetailLoading();
}

class ProductDetailLoaded extends ProductDetailState {
  final Product product;
  final List<Product> relatedProducts;
  final List<Review> reviews;
  final int? selectedVariantId;

  const ProductDetailLoaded({
    required this.product,
    this.relatedProducts = const [],
    this.reviews = const [],
    this.selectedVariantId,
  });

  ProductDetailLoaded copyWith({
    Product? product,
    List<Product>? relatedProducts,
    List<Review>? reviews,
    int? selectedVariantId,
  }) {
    return ProductDetailLoaded(
      product: product ?? this.product,
      relatedProducts: relatedProducts ?? this.relatedProducts,
      reviews: reviews ?? this.reviews,
      selectedVariantId: selectedVariantId ?? this.selectedVariantId,
    );
  }

  @override
  List<Object?> get props => [
    product,
    relatedProducts,
    reviews,
    selectedVariantId,
  ];
}

class ProductDetailError extends ProductDetailState {
  final String message;
  const ProductDetailError(this.message);
  @override
  List<Object?> get props => [message];
}

// ── Bloc ──
class ProductDetailBloc extends Bloc<ProductDetailEvent, ProductDetailState> {
  final ProductRepository repository;

  ProductDetailBloc({required this.repository})
    : super(const ProductDetailInitial()) {
    on<ProductDetailLoadRequested>(_onLoadRequested);
    on<ProductDetailReviewSubmitted>(_onReviewSubmitted);
  }

  Future<void> _onLoadRequested(
    ProductDetailLoadRequested event,
    Emitter<ProductDetailState> emit,
  ) async {
    emit(const ProductDetailLoading());
    final result = await repository.getProductBySlug(event.slug);
    await result.fold(
      (failure) async => emit(ProductDetailError(failure.message)),
      (product) async {
        emit(ProductDetailLoaded(product: product));

        // Load related + reviews in parallel
        final futures = await Future.wait([
          repository.getRelatedProducts(product.id),
          repository.getProductReviews(product.id),
        ]);

        final related = futures[0] as dynamic;
        final reviews = futures[1] as dynamic;

        if (state is ProductDetailLoaded) {
          final current = state as ProductDetailLoaded;
          emit(
            current.copyWith(
              relatedProducts: related.fold(
                (_) => <Product>[],
                (r) => r as List<Product>,
              ),
              reviews: reviews.fold(
                (_) => <Review>[],
                (r) => r as List<Review>,
              ),
            ),
          );
        }
      },
    );
  }

  Future<void> _onReviewSubmitted(
    ProductDetailReviewSubmitted event,
    Emitter<ProductDetailState> emit,
  ) async {
    if (state is! ProductDetailLoaded) return;
    final current = state as ProductDetailLoaded;

    final result = await repository.addReview(
      productId: event.productId,
      rating: event.rating,
      comment: event.comment,
    );
    result.fold(
      (_) {}, // Silently fail
      (review) {
        emit(current.copyWith(reviews: [review, ...current.reviews]));
      },
    );
  }
}
