import '../../domain/entities/banner.dart';

class BannerModel extends BannerEntity {
  const BannerModel({
    required super.id,
    required super.title,
    super.subtitle,
    required super.image,
    super.link,
    super.linkType,
    super.linkValue,
    super.sortOrder,
  });

  factory BannerModel.fromJson(Map<String, dynamic> json) {
    return BannerModel(
      id: json['id'] as int,
      title: json['title'] as String,
      subtitle: json['subtitle'] as String?,
      image: json['image'] as String? ?? '',
      link: json['link'] as String?,
      linkType: json['link_type'] as String?,
      linkValue: json['link_value'] as String?,
      sortOrder: json['sort_order'] as int? ?? 0,
    );
  }
}
