import '../../domain/entities/order.dart';

class OrderModel extends Order {
  const OrderModel({
    required super.id,
    required super.orderNumber,
    required super.status,
    required super.subtotal,
    super.discount,
    super.shipping,
    super.tax,
    required super.total,
    required super.paymentMethod,
    required super.paymentStatus,
    super.notes,
    super.items,
    super.shippingAddress,
    required super.createdAt,
    super.updatedAt,
  });

  factory OrderModel.fromJson(Map<String, dynamic> json) {
    return OrderModel(
      id: json['id'] as int,
      orderNumber: json['order_number'] as String? ?? '#${json['id']}',
      status: json['status'] as String? ?? 'pending',
      subtotal: (json['subtotal'] as num?)?.toDouble() ?? 0,
      discount: (json['discount'] as num?)?.toDouble() ?? 0,
      shipping: (json['shipping_cost'] as num?)?.toDouble() ?? 0,
      tax: (json['tax'] as num?)?.toDouble() ?? 0,
      total: (json['total'] as num?)?.toDouble() ?? 0,
      paymentMethod: json['payment_method'] as String? ?? 'cod',
      paymentStatus: json['payment_status'] as String? ?? 'pending',
      notes: json['notes'] as String?,
      items:
          (json['items'] as List<dynamic>?)
              ?.map((e) => OrderItemModel.fromJson(e as Map<String, dynamic>))
              .toList() ??
          [],
      shippingAddress: json['shipping_address'] != null
          ? OrderAddressModel.fromJson(
              json['shipping_address'] as Map<String, dynamic>,
            )
          : null,
      createdAt: DateTime.parse(json['created_at'] as String),
      updatedAt: json['updated_at'] != null
          ? DateTime.parse(json['updated_at'] as String)
          : null,
    );
  }
}

class OrderItemModel extends OrderItem {
  const OrderItemModel({
    required super.id,
    required super.productName,
    super.productImage,
    super.productSlug,
    super.variantName,
    required super.price,
    required super.quantity,
    required super.total,
  });

  factory OrderItemModel.fromJson(Map<String, dynamic> json) {
    return OrderItemModel(
      id: json['id'] as int,
      productName: json['product'] != null
          ? (json['product'] as Map<String, dynamic>)['name'] as String
          : json['product_name'] as String? ?? '',
      productImage: json['product'] != null
          ? (json['product'] as Map<String, dynamic>)['main_image'] as String?
          : json['product_image'] as String?,
      productSlug: json['product'] != null
          ? (json['product'] as Map<String, dynamic>)['slug'] as String?
          : json['product_slug'] as String?,
      variantName: json['variant_name'] as String?,
      price: (json['price'] as num).toDouble(),
      quantity: json['quantity'] as int,
      total:
          (json['total'] as num?)?.toDouble() ??
          (json['price'] as num).toDouble() * (json['quantity'] as int),
    );
  }
}

class OrderAddressModel extends OrderAddress {
  const OrderAddressModel({
    required super.name,
    required super.phone,
    required super.street,
    required super.city,
    super.state,
    super.zipCode,
    required super.country,
  });

  factory OrderAddressModel.fromJson(Map<String, dynamic> json) {
    return OrderAddressModel(
      name: json['name'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      street:
          json['street'] as String? ?? json['address_line_1'] as String? ?? '',
      city: json['city'] as String? ?? '',
      state: json['state'] as String?,
      zipCode: json['zip_code'] as String? ?? json['postal_code'] as String?,
      country: json['country'] as String? ?? '',
    );
  }
}
