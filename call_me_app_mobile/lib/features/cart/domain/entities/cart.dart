import 'package:equatable/equatable.dart';

class Cart extends Equatable {
  final List<CartItem> items;
  final double subtotal;
  final double discount;
  final double shipping;
  final double tax;
  final double total;
  final String? couponCode;

  const Cart({
    this.items = const [],
    this.subtotal = 0,
    this.discount = 0,
    this.shipping = 0,
    this.tax = 0,
    this.total = 0,
    this.couponCode,
  });

  int get itemCount => items.fold(0, (sum, item) => sum + item.quantity);

  @override
  List<Object?> get props => [
    items,
    subtotal,
    discount,
    shipping,
    tax,
    total,
    couponCode,
  ];
}

class CartItem extends Equatable {
  final int id;
  final int productId;
  final String productName;
  final String? productImage;
  final String? productSlug;
  final int? variantId;
  final String? variantName;
  final double price;
  final int quantity;
  final double lineTotal;

  const CartItem({
    required this.id,
    required this.productId,
    required this.productName,
    this.productImage,
    this.productSlug,
    this.variantId,
    this.variantName,
    required this.price,
    required this.quantity,
    required this.lineTotal,
  });

  @override
  List<Object?> get props => [
    id,
    productId,
    variantId,
    price,
    quantity,
    lineTotal,
  ];
}
