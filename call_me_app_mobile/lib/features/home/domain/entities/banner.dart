import 'package:equatable/equatable.dart';

class BannerEntity extends Equatable {
  final int id;
  final String title;
  final String? subtitle;
  final String image;
  final String? link;
  final String? linkType; // product, category, collection, url
  final String? linkValue;
  final int sortOrder;

  const BannerEntity({
    required this.id,
    required this.title,
    this.subtitle,
    required this.image,
    this.link,
    this.linkType,
    this.linkValue,
    this.sortOrder = 0,
  });

  @override
  List<Object?> get props => [
    id,
    title,
    image,
    link,
    linkType,
    linkValue,
    sortOrder,
  ];
}
