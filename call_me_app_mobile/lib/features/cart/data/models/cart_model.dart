import '../../domain/entities/cart.dart';

class CartModel extends Cart {
  const CartModel({
    super.items,
    super.subtotal,
    super.discount,
    super.shipping,
    super.tax,
    super.total,
    super.couponCode,
  });

  factory CartModel.fromJson(Map<String, dynamic> json) {
    return CartModel(
      items:
          (json['items'] as List<dynamic>?)
              ?.map((e) => CartItemModel.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0,
      discount: (json['discount'] as num?)?.toDouble() ?? 0,
      shipping: (json['shipping'] as num?)?.toDouble() ?? 0,
      tax: (json['tax'] as num?)?.toDouble() ?? 0,
      total: (json['total'] as num?)?.toDouble() ?? 0,
      couponCode: json['coupon_code'] as String?,
    );
  }
}

class CartItemModel extends CartItem {
  const CartItemModel({
    required super.id,
    required super.productId,
    required super.productName,
    super.productImage,
    super.productSlug,
    super.variantId,
    super.variantName,
    required super.price,
    required super.quantity,
    required super.lineTotal,
  });

  factory CartItemModel.fromJson(Map<String, dynamic> json) {
    return CartItemModel(
      id: json['id'] as int,
      productId: json['product_id'] as int,
      productName: json['product'] != null
          ? (json['product'] as Map<String, dynamic>)['name'] as String
          : json['product_name'] as String? ?? '',
      productImage: json['product'] != null
          ? (json['product'] as Map<String, dynamic>)['main_image'] as String?
          : json['product_image'] as String?,
      productSlug: json['product'] != null
          ? (json['product'] as Map<String, dynamic>)['slug'] as String?
          : json['product_slug'] as String?,
      variantId: json['variant_id'] as int?,
      variantName: json['variant_name'] as String?,
      price: (json['price'] as num).toDouble(),
      quantity: json['quantity'] as int,
      lineTotal:
          (json['line_total'] as num?)?.toDouble() ??
          (json['price'] as num).toDouble() * (json['quantity'] as int),
    );
  }
}
