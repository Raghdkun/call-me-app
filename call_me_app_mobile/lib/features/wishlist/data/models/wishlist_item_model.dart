import '../../domain/entities/wishlist_item.dart';

class WishlistItemModel extends WishlistItem {
  const WishlistItemModel({
    required super.id,
    required super.productId,
    required super.productName,
    super.productImage,
    super.productSlug,
    required super.price,
    super.originalPrice,
    super.inStock,
    super.rating,
  });

  factory WishlistItemModel.fromJson(Map<String, dynamic> json) {
    final product = json['product'] as Map<String, dynamic>?;
    return WishlistItemModel(
      id: json['id'] as int,
      productId: product?['id'] as int? ?? json['product_id'] as int,
      productName:
          product?['name'] as String? ?? json['product_name'] as String? ?? '',
      productImage:
          product?['main_image'] as String? ?? json['product_image'] as String?,
      productSlug:
          product?['slug'] as String? ?? json['product_slug'] as String?,
      price:
          (product?['price'] as num?)?.toDouble() ??
          (json['price'] as num?)?.toDouble() ??
          0,
      originalPrice: (product?['compare_at_price'] as num?)?.toDouble(),
      inStock:
          product?['in_stock'] as bool? ?? json['in_stock'] as bool? ?? true,
      rating: (product?['average_rating'] as num?)?.toDouble(),
    );
  }
}
