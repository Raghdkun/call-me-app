import 'package:equatable/equatable.dart';

class CheckoutData extends Equatable {
  final int? addressId;
  final String? shippingMethod;
  final String paymentMethod; // cod, stripe
  final String? notes;

  const CheckoutData({
    this.addressId,
    this.shippingMethod,
    this.paymentMethod = 'cod',
    this.notes,
  });

  CheckoutData copyWith({
    int? addressId,
    String? shippingMethod,
    String? paymentMethod,
    String? notes,
  }) {
    return CheckoutData(
      addressId: addressId ?? this.addressId,
      shippingMethod: shippingMethod ?? this.shippingMethod,
      paymentMethod: paymentMethod ?? this.paymentMethod,
      notes: notes ?? this.notes,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      if (addressId != null) 'address_id': addressId,
      if (shippingMethod != null) 'shipping_method': shippingMethod,
      'payment_method': paymentMethod,
      if (notes != null && notes!.isNotEmpty) 'notes': notes,
    };
  }

  @override
  List<Object?> get props => [addressId, shippingMethod, paymentMethod, notes];
}

class ShippingMethod extends Equatable {
  final String id;
  final String name;
  final double cost;
  final String? estimatedDays;

  const ShippingMethod({
    required this.id,
    required this.name,
    required this.cost,
    this.estimatedDays,
  });

  @override
  List<Object?> get props => [id, name, cost];
}
