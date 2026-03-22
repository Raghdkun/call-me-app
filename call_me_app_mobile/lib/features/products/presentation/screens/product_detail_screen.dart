import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/widgets/cached_image.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/price_text.dart';
import '../../../../core/widgets/star_rating.dart';
import '../../../../core/widgets/shimmer_loading.dart';
import '../../../../injection.dart';
import '../bloc/product_detail_bloc.dart';
import '../widgets/product_card.dart';

class ProductDetailScreen extends StatelessWidget {
  final String slug;

  const ProductDetailScreen({super.key, required this.slug});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return BlocProvider(
      create: (_) =>
          getIt<ProductDetailBloc>()..add(ProductDetailLoadRequested(slug)),
      child: Scaffold(
        body: BlocBuilder<ProductDetailBloc, ProductDetailState>(
          builder: (context, state) {
            if (state is ProductDetailLoading) {
              return _buildSkeleton();
            }
            if (state is ProductDetailError) {
              return ErrorView(
                message: state.message,
                onRetry: () => context.read<ProductDetailBloc>().add(
                  ProductDetailLoadRequested(slug),
                ),
              );
            }
            if (state is ProductDetailLoaded) {
              return _buildContent(context, state, l10n);
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    );
  }

  Widget _buildContent(
    BuildContext context,
    ProductDetailLoaded state,
    AppLocalizations l10n,
  ) {
    final product = state.product;

    return CustomScrollView(
      slivers: [
        // Image gallery
        SliverAppBar(
          expandedHeight: 350,
          pinned: true,
          flexibleSpace: FlexibleSpaceBar(
            background: product.images.isNotEmpty
                ? PageView.builder(
                    itemCount: product.images.length,
                    itemBuilder: (context, index) => AppCachedImage(
                      imageUrl: product.images[index],
                      fit: BoxFit.contain,
                    ),
                  )
                : AppCachedImage(imageUrl: product.mainImage),
          ),
          actions: [
            IconButton(
              icon: const Icon(Icons.favorite_border),
              onPressed: () {
                // TODO: Toggle wishlist
              },
            ),
            IconButton(
              icon: const Icon(Icons.share),
              onPressed: () {
                // TODO: Share product
              },
            ),
          ],
        ),

        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                // Category & Brand
                if (product.categoryName != null || product.brandName != null)
                  Padding(
                    padding: const EdgeInsets.only(bottom: 8),
                    child: Row(
                      children: [
                        if (product.categoryName != null)
                          Chip(label: Text(product.categoryName!)),
                        if (product.brandName != null) ...[
                          const SizedBox(width: 8),
                          Chip(label: Text(product.brandName!)),
                        ],
                      ],
                    ),
                  ),

                // Name
                Text(
                  product.name,
                  style: Theme.of(context).textTheme.headlineSmall,
                ),
                const SizedBox(height: 8),

                // Rating
                Row(
                  children: [
                    StarRating(rating: product.averageRating),
                    const SizedBox(width: 8),
                    Text(
                      '(${product.reviewsCount} ${l10n.reviews})',
                      style: Theme.of(context).textTheme.bodySmall,
                    ),
                  ],
                ),
                const SizedBox(height: 16),

                // Price
                PriceText(
                  price: product.price,
                  originalPrice: product.compareAtPrice,
                  style: Theme.of(context).textTheme.headlineMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
                ),

                // Discount badge
                if (product.hasDiscount) ...[
                  const SizedBox(height: 8),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 4,
                    ),
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.error,
                      borderRadius: BorderRadius.circular(4),
                    ),
                    child: Text(
                      '-${product.discountPercentage.toStringAsFixed(0)}%',
                      style: Theme.of(context).textTheme.labelSmall?.copyWith(
                        color: Colors.white,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ),
                ],
                const SizedBox(height: 16),

                // Stock status
                Row(
                  children: [
                    Icon(
                      product.inStock ? Icons.check_circle : Icons.cancel,
                      size: 20,
                      color: product.inStock ? Colors.green : Colors.red,
                    ),
                    const SizedBox(width: 4),
                    Text(
                      product.inStock ? l10n.inStock : l10n.outOfStock,
                      style: TextStyle(
                        color: product.inStock ? Colors.green : Colors.red,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 24),

                // Description
                if (product.description != null) ...[
                  Text(
                    l10n.description,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  Text(
                    product.description!,
                    style: Theme.of(context).textTheme.bodyMedium,
                  ),
                  const SizedBox(height: 24),
                ],

                // Variants
                if (product.variants.isNotEmpty) ...[
                  Text(
                    l10n.filterOptions,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  Wrap(
                    spacing: 8,
                    children: product.variants.map((v) {
                      return ChoiceChip(
                        label: Text(v.name ?? v.options.values.join(' / ')),
                        selected: state.selectedVariantId == v.id,
                        onSelected: (_) {
                          // TODO: Select variant
                        },
                      );
                    }).toList(),
                  ),
                  const SizedBox(height: 24),
                ],

                // Reviews
                if (state.reviews.isNotEmpty) ...[
                  Text(
                    '${l10n.reviews} (${state.reviews.length})',
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                  ...state.reviews
                      .take(3)
                      .map(
                        (review) => Card(
                          margin: const EdgeInsets.only(bottom: 8),
                          child: Padding(
                            padding: const EdgeInsets.all(12),
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Row(
                                  children: [
                                    Text(
                                      review.userName,
                                      style: Theme.of(
                                        context,
                                      ).textTheme.titleSmall,
                                    ),
                                    const Spacer(),
                                    StarRating(
                                      rating: review.rating.toDouble(),
                                      size: 14,
                                    ),
                                  ],
                                ),
                                if (review.comment != null) ...[
                                  const SizedBox(height: 4),
                                  Text(review.comment!),
                                ],
                              ],
                            ),
                          ),
                        ),
                      ),
                  const SizedBox(height: 24),
                ],

                // Related products
                if (state.relatedProducts.isNotEmpty) ...[
                  Text(
                    l10n.relatedProducts,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                  const SizedBox(height: 8),
                ],
              ],
            ),
          ),
        ),

        // Related products horizontal scroll
        if (state.relatedProducts.isNotEmpty)
          SliverToBoxAdapter(
            child: SizedBox(
              height: 260,
              child: ListView.builder(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: state.relatedProducts.length,
                itemBuilder: (context, index) {
                  final product = state.relatedProducts[index];
                  return SizedBox(
                    width: 160,
                    child: Padding(
                      padding: const EdgeInsetsDirectional.only(end: 12),
                      child: ProductCard(
                        product: product,
                        onTap: () => context.push('/products/${product.slug}'),
                      ),
                    ),
                  );
                },
              ),
            ),
          ),

        const SliverToBoxAdapter(child: SizedBox(height: 100)),
      ],
    );
  }

  Widget _buildSkeleton() {
    return const SingleChildScrollView(
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          ShimmerLoading(height: 350),
          Padding(
            padding: EdgeInsets.all(16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                ShimmerLoading(height: 24, width: 200),
                SizedBox(height: 12),
                ShimmerLoading(height: 16, width: 120),
                SizedBox(height: 12),
                ShimmerLoading(height: 28, width: 100),
                SizedBox(height: 24),
                ShimmerLoading(height: 14),
                SizedBox(height: 8),
                ShimmerLoading(height: 14),
                SizedBox(height: 8),
                ShimmerLoading(height: 14, width: 250),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
