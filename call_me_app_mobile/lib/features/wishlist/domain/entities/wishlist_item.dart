import 'package:equatable/equatable.dart';

class WishlistItem extends Equatable {
  final int id;
  final int productId;
  final String productName;
  final String? productImage;
  final String? productSlug;
  final double price;
  final double? originalPrice;
  final bool inStock;
  final double? rating;

  const WishlistItem({
    required this.id,
    required this.productId,
    required this.productName,
    this.productImage,
    this.productSlug,
    required this.price,
    this.originalPrice,
    this.inStock = true,
    this.rating,
  });

  bool get hasDiscount => originalPrice != null && originalPrice! > price;

  @override
  List<Object?> get props => [id, productId];
}
