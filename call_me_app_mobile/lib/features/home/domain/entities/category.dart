import 'package:equatable/equatable.dart';

class Category extends Equatable {
  final int id;
  final String name;
  final String slug;
  final String? description;
  final String? image;
  final int? parentId;
  final int productsCount;
  final List<Category> children;

  const Category({
    required this.id,
    required this.name,
    required this.slug,
    this.description,
    this.image,
    this.parentId,
    this.productsCount = 0,
    this.children = const [],
  });

  @override
  List<Object?> get props => [id, name, slug, parentId, productsCount];
}
