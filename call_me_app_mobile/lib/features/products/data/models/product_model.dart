import '../../domain/entities/product.dart';

class ProductModel extends Product {
  const ProductModel({
    required super.id,
    required super.name,
    required super.slug,
    super.description,
    super.shortDescription,
    required super.price,
    super.compareAtPrice,
    super.costPrice,
    super.sku,
    super.stockQuantity,
    super.inStock,
    super.mainImage,
    super.images,
    super.averageRating,
    super.reviewsCount,
    super.categoryId,
    super.categoryName,
    super.brandId,
    super.brandName,
    super.isFeatured,
    super.isNew,
    super.attributes,
    super.variants,
  });

  factory ProductModel.fromJson(Map<String, dynamic> json) {
    return ProductModel(
      id: json['id'] as int,
      name: json['name'] as String,
      slug: json['slug'] as String,
      description: json['description'] as String?,
      shortDescription: json['short_description'] as String?,
      price: (json['price'] as num).toDouble(),
      compareAtPrice: json['compare_at_price'] != null
          ? (json['compare_at_price'] as num).toDouble()
          : null,
      costPrice: json['cost_price'] != null
          ? (json['cost_price'] as num).toDouble()
          : null,
      sku: json['sku'] as String?,
      stockQuantity: json['stock_quantity'] as int? ?? 0,
      inStock: json['in_stock'] as bool? ?? true,
      mainImage: json['main_image'] as String?,
      images:
          (json['images'] as List<dynamic>?)
              ?.map(
                (e) => e is String
                    ? e
                    : (e as Map<String, dynamic>)['url'] as String,
              )
              .toList() ??
          [],
      averageRating: (json['average_rating'] as num?)?.toDouble() ?? 0,
      reviewsCount: json['reviews_count'] as int? ?? 0,
      categoryId: json['category_id'] as int?,
      categoryName: json['category'] != null
          ? (json['category'] as Map<String, dynamic>)['name'] as String?
          : json['category_name'] as String?,
      brandId: json['brand_id'] as int?,
      brandName: json['brand'] != null
          ? (json['brand'] as Map<String, dynamic>)['name'] as String?
          : json['brand_name'] as String?,
      isFeatured: json['is_featured'] as bool? ?? false,
      isNew: json['is_new'] as bool? ?? false,
      attributes: json['attributes'] as Map<String, dynamic>?,
      variants:
          (json['variants'] as List<dynamic>?)
              ?.map(
                (v) => ProductVariantModel.fromJson(v as Map<String, dynamic>),
              )
              .toList() ??
          [],
    );
  }
}

class ProductVariantModel extends ProductVariant {
  const ProductVariantModel({
    required super.id,
    super.name,
    super.sku,
    required super.price,
    super.compareAtPrice,
    super.stockQuantity,
    super.inStock,
    super.options,
  });

  factory ProductVariantModel.fromJson(Map<String, dynamic> json) {
    return ProductVariantModel(
      id: json['id'] as int,
      name: json['name'] as String?,
      sku: json['sku'] as String?,
      price: (json['price'] as num).toDouble(),
      compareAtPrice: json['compare_at_price'] != null
          ? (json['compare_at_price'] as num).toDouble()
          : null,
      stockQuantity: json['stock_quantity'] as int? ?? 0,
      inStock: json['in_stock'] as bool? ?? true,
      options:
          (json['options'] as Map<String, dynamic>?)?.map(
            (k, v) => MapEntry(k, v.toString()),
          ) ??
          {},
    );
  }
}
