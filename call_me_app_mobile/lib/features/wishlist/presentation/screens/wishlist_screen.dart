import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/utils/l10n_message_resolver.dart';
import '../../../../core/widgets/cached_image.dart';
import '../../../../core/widgets/empty_view.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/price_text.dart';
import '../../../../core/widgets/star_rating.dart';
import '../../../cart/presentation/bloc/cart_bloc.dart';
import '../../domain/entities/wishlist_item.dart';
import '../bloc/wishlist_bloc.dart';

class WishlistScreen extends StatelessWidget {
  const WishlistScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.wishlist)),
      body: BlocConsumer<WishlistBloc, WishlistState>(
        listener: (context, state) {
          if (state is WishlistLoaded && state.message != null) {
            final l10n = AppLocalizations.of(context);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(resolveMessage(state.message!, l10n))),
            );
          }
        },
        builder: (context, state) {
          if (state is WishlistLoading) {
            return const Center(child: CircularProgressIndicator());
          }
          if (state is WishlistError) {
            return ErrorView(
              message: state.message,
              onRetry: () => context.read<WishlistBloc>().add(
                const WishlistLoadRequested(),
              ),
            );
          }
          if (state is WishlistLoaded) {
            if (state.items.isEmpty) {
              return EmptyView(
                message: l10n.emptyWishlist,
                icon: Icons.favorite_outline,
                actionLabel: l10n.shopNow,
                onAction: () => context.go('/home'),
              );
            }
            return ListView.builder(
              padding: const EdgeInsets.all(16),
              itemCount: state.items.length,
              itemBuilder: (context, index) {
                return _WishlistItemCard(item: state.items[index]);
              },
            );
          }
          // Auto load
          context.read<WishlistBloc>().add(const WishlistLoadRequested());
          return const Center(child: CircularProgressIndicator());
        },
      ),
    );
  }
}

class _WishlistItemCard extends StatelessWidget {
  final WishlistItem item;

  const _WishlistItemCard({required this.item});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Dismissible(
      key: ValueKey(item.id),
      direction: DismissDirection.endToStart,
      background: Container(
        alignment: Alignment.centerRight,
        padding: const EdgeInsets.only(right: 20),
        color: Colors.red,
        child: const Icon(Icons.delete, color: Colors.white),
      ),
      onDismissed: (_) {
        context.read<WishlistBloc>().add(WishlistRemoveItem(item.productId));
      },
      child: Card(
        margin: const EdgeInsets.only(bottom: 12),
        child: InkWell(
          onTap: () {
            if (item.productSlug != null) {
              context.push('/products/${item.productSlug}');
            }
          },
          borderRadius: BorderRadius.circular(12),
          child: Padding(
            padding: const EdgeInsets.all(12),
            child: Row(
              children: [
                AppCachedImage(
                  imageUrl: item.productImage,
                  width: 80,
                  height: 80,
                  borderRadius: 8,
                ),
                const SizedBox(width: 12),
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(
                        item.productName,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: Theme.of(context).textTheme.titleSmall,
                      ),
                      if (item.rating != null) ...[
                        const SizedBox(height: 4),
                        StarRating(rating: item.rating!, size: 14),
                      ],
                      const SizedBox(height: 4),
                      PriceText(
                        price: item.price,
                        originalPrice: item.hasDiscount
                            ? item.originalPrice
                            : null,
                      ),
                      if (!item.inStock)
                        Padding(
                          padding: const EdgeInsets.only(top: 4),
                          child: Text(
                            l10n.outOfStock,
                            style: Theme.of(context).textTheme.bodySmall
                                ?.copyWith(
                                  color: Theme.of(context).colorScheme.error,
                                ),
                          ),
                        ),
                    ],
                  ),
                ),
                Column(
                  children: [
                    IconButton(
                      icon: const Icon(Icons.delete_outline, size: 20),
                      onPressed: () {
                        context.read<WishlistBloc>().add(
                          WishlistRemoveItem(item.productId),
                        );
                      },
                    ),
                    if (item.inStock)
                      IconButton(
                        icon: Icon(
                          Icons.add_shopping_cart,
                          size: 20,
                          color: Theme.of(context).colorScheme.primary,
                        ),
                        onPressed: () {
                          context.read<CartBloc>().add(
                            CartAddItem(productId: item.productId),
                          );
                          ScaffoldMessenger.of(context).showSnackBar(
                            SnackBar(content: Text(l10n.addedToCart)),
                          );
                        },
                      ),
                  ],
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}
