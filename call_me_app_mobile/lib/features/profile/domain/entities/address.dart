import 'package:equatable/equatable.dart';

class Address extends Equatable {
  final int id;
  final String label;
  final String name;
  final String phone;
  final String street;
  final String? street2;
  final String city;
  final String? state;
  final String? zipCode;
  final String country;
  final double? latitude;
  final double? longitude;
  final bool isDefault;

  const Address({
    required this.id,
    required this.label,
    required this.name,
    required this.phone,
    required this.street,
    this.street2,
    required this.city,
    this.state,
    this.zipCode,
    required this.country,
    this.latitude,
    this.longitude,
    this.isDefault = false,
  });

  String get fullAddress => [
    street,
    street2,
    city,
    state,
    zipCode,
    country,
  ].where((e) => e != null && e.isNotEmpty).join(', ');

  @override
  List<Object?> get props => [
    id,
    label,
    name,
    phone,
    street,
    city,
    country,
    isDefault,
  ];
}
