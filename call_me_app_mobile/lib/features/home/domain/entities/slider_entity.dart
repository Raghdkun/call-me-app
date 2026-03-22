import 'package:equatable/equatable.dart';

class SliderEntity extends Equatable {
  final int id;
  final String title;
  final String? subtitle;
  final String image;
  final String? link;
  final String? linkType;
  final String? linkValue;
  final int sortOrder;

  const SliderEntity({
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
  List<Object?> get props => [id, title, image, link, sortOrder];
}
