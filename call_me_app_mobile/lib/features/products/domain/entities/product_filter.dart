import 'package:equatable/equatable.dart';

class ProductFilter extends Equatable {
  final int? categoryId;
  final int? brandId;
  final double? minPrice;
  final double? maxPrice;
  final String?
  sortBy; // price_asc, price_desc, name_asc, name_desc, newest, rating, popular
  final bool? inStock;
  final double? minRating;
  final String? searchQuery;
  final int page;
  final int perPage;

  const ProductFilter({
    this.categoryId,
    this.brandId,
    this.minPrice,
    this.maxPrice,
    this.sortBy,
    this.inStock,
    this.minRating,
    this.searchQuery,
    this.page = 1,
    this.perPage = 20,
  });

  ProductFilter copyWith({
    int? categoryId,
    int? brandId,
    double? minPrice,
    double? maxPrice,
    String? sortBy,
    bool? inStock,
    double? minRating,
    String? searchQuery,
    int? page,
    int? perPage,
  }) {
    return ProductFilter(
      categoryId: categoryId ?? this.categoryId,
      brandId: brandId ?? this.brandId,
      minPrice: minPrice ?? this.minPrice,
      maxPrice: maxPrice ?? this.maxPrice,
      sortBy: sortBy ?? this.sortBy,
      inStock: inStock ?? this.inStock,
      minRating: minRating ?? this.minRating,
      searchQuery: searchQuery ?? this.searchQuery,
      page: page ?? this.page,
      perPage: perPage ?? this.perPage,
    );
  }

  Map<String, dynamic> toQueryParams() {
    return {
      if (categoryId != null) 'category_id': categoryId.toString(),
      if (brandId != null) 'brand_id': brandId.toString(),
      if (minPrice != null) 'min_price': minPrice.toString(),
      if (maxPrice != null) 'max_price': maxPrice.toString(),
      if (sortBy != null) 'sort': sortBy,
      if (inStock != null) 'in_stock': inStock! ? '1' : '0',
      if (minRating != null) 'min_rating': minRating.toString(),
      if (searchQuery != null && searchQuery!.isNotEmpty) 'q': searchQuery,
      'page': page.toString(),
      'per_page': perPage.toString(),
    };
  }

  @override
  List<Object?> get props => [
    categoryId,
    brandId,
    minPrice,
    maxPrice,
    sortBy,
    inStock,
    minRating,
    searchQuery,
    page,
    perPage,
  ];
}
