import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import '../../../../core/widgets/cached_image.dart';
import '../../domain/entities/banner.dart';

class BannerCard extends StatelessWidget {
  final BannerEntity banner;

  const BannerCard({super.key, required this.banner});

  void _onTap(BuildContext context) {
    if (banner.linkType == null || banner.linkValue == null) return;
    switch (banner.linkType) {
      case 'product':
        context.push('/products/${banner.linkValue}');
      case 'category':
        context.push('/categories/${banner.linkValue}');
      case 'collection':
        context.push('/collections/${banner.linkValue}');
    }
  }

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: () => _onTap(context),
      child: ClipRRect(
        borderRadius: BorderRadius.circular(12),
        child: AppCachedImage(
          imageUrl: banner.image,
          height: 120,
          width: double.infinity,
          borderRadius: 12,
        ),
      ),
    );
  }
}
