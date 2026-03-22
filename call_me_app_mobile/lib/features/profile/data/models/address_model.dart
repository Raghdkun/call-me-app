import '../../domain/entities/address.dart';

class AddressModel extends Address {
  const AddressModel({
    required super.id,
    required super.label,
    required super.name,
    required super.phone,
    required super.street,
    super.street2,
    required super.city,
    super.state,
    super.zipCode,
    required super.country,
    super.latitude,
    super.longitude,
    super.isDefault,
  });

  factory AddressModel.fromJson(Map<String, dynamic> json) {
    return AddressModel(
      id: json['id'] as int,
      label: json['label'] as String? ?? 'Home',
      name: json['name'] as String? ?? '',
      phone: json['phone'] as String? ?? '',
      street:
          json['street'] as String? ?? json['address_line_1'] as String? ?? '',
      street2: json['street2'] as String? ?? json['address_line_2'] as String?,
      city: json['city'] as String? ?? '',
      state: json['state'] as String?,
      zipCode: json['zip_code'] as String? ?? json['postal_code'] as String?,
      country: json['country'] as String? ?? '',
      latitude: (json['latitude'] as num?)?.toDouble(),
      longitude: (json['longitude'] as num?)?.toDouble(),
      isDefault: json['is_default'] as bool? ?? false,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'label': label,
      'name': name,
      'phone': phone,
      'street': street,
      if (street2 != null) 'street2': street2,
      'city': city,
      if (state != null) 'state': state,
      if (zipCode != null) 'zip_code': zipCode,
      'country': country,
      if (latitude != null) 'latitude': latitude,
      if (longitude != null) 'longitude': longitude,
      'is_default': isDefault,
    };
  }
}
