import 'package:equatable/equatable.dart';

class Product extends Equatable {
  final int id;
  final String name;
  final String slug;
  final String? description;
  final String? shortDescription;
  final double price;
  final double? compareAtPrice;
  final double? costPrice;
  final String? sku;
  final int stockQuantity;
  final bool inStock;
  final String? mainImage;
  final List<String> images;
  final double averageRating;
  final int reviewsCount;
  final int? categoryId;
  final String? categoryName;
  final int? brandId;
  final String? brandName;
  final bool isFeatured;
  final bool isNew;
  final Map<String, dynamic>? attributes;
  final List<ProductVariant> variants;

  const Product({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    this.shortDescription,
    required this.price,
    this.compareAtPrice,
    this.costPrice,
    this.sku,
    this.stockQuantity = 0,
    this.inStock = true,
    this.mainImage,
    this.images = const [],
    this.averageRating = 0,
    this.reviewsCount = 0,
    this.categoryId,
    this.categoryName,
    this.brandId,
    this.brandName,
    this.isFeatured = false,
    this.isNew = false,
    this.attributes,
    this.variants = const [],
  });

  bool get hasDiscount => compareAtPrice != null && compareAtPrice! > price;

  double get discountPercentage {
    if (!hasDiscount) return 0;
    return ((compareAtPrice! - price) / compareAtPrice! * 100);
  }

  @override
  List<Object?> get props => [
    id,
    slug,
    price,
    stockQuantity,
    averageRating,
    reviewsCount,
  ];
}

class ProductVariant extends Equatable {
  final int id;
  final String? name;
  final String? sku;
  final double price;
  final double? compareAtPrice;
  final int stockQuantity;
  final bool inStock;
  final Map<String, String> options; // e.g. {'color': 'Red', 'size': 'XL'}

  const ProductVariant({
    required this.id,
    this.name,
    this.sku,
    required this.price,
    this.compareAtPrice,
    this.stockQuantity = 0,
    this.inStock = true,
    this.options = const {},
  });

  @override
  List<Object?> get props => [id, sku, price, stockQuantity];
}
