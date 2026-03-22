import 'package:equatable/equatable.dart';

class Order extends Equatable {
  final int id;
  final String orderNumber;
  final String status;
  final double subtotal;
  final double discount;
  final double shipping;
  final double tax;
  final double total;
  final String paymentMethod;
  final String paymentStatus;
  final String? notes;
  final List<OrderItem> items;
  final OrderAddress? shippingAddress;
  final DateTime createdAt;
  final DateTime? updatedAt;

  const Order({
    required this.id,
    required this.orderNumber,
    required this.status,
    required this.subtotal,
    this.discount = 0,
    this.shipping = 0,
    this.tax = 0,
    required this.total,
    required this.paymentMethod,
    required this.paymentStatus,
    this.notes,
    this.items = const [],
    this.shippingAddress,
    required this.createdAt,
    this.updatedAt,
  });

  String get statusLabel {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'confirmed':
        return 'Confirmed';
      case 'processing':
        return 'Processing';
      case 'shipped':
        return 'Shipped';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      case 'refunded':
        return 'Refunded';
      default:
        return status;
    }
  }

  @override
  List<Object?> get props => [id, orderNumber, status, total, paymentStatus];
}

class OrderItem extends Equatable {
  final int id;
  final String productName;
  final String? productImage;
  final String? productSlug;
  final String? variantName;
  final double price;
  final int quantity;
  final double total;

  const OrderItem({
    required this.id,
    required this.productName,
    this.productImage,
    this.productSlug,
    this.variantName,
    required this.price,
    required this.quantity,
    required this.total,
  });

  @override
  List<Object?> get props => [id, productName, price, quantity, total];
}

class OrderAddress extends Equatable {
  final String name;
  final String phone;
  final String street;
  final String city;
  final String? state;
  final String? zipCode;
  final String country;

  const OrderAddress({
    required this.name,
    required this.phone,
    required this.street,
    required this.city,
    this.state,
    this.zipCode,
    required this.country,
  });

  String get fullAddress => [
    street,
    city,
    state,
    zipCode,
    country,
  ].where((e) => e != null && e.isNotEmpty).join(', ');

  @override
  List<Object?> get props => [name, phone, street, city, country];
}
