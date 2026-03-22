import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/utils/l10n_message_resolver.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/app_text_field.dart';
import '../../../../core/widgets/cached_image.dart';
import '../../../../core/widgets/empty_view.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/price_text.dart';
import '../../domain/entities/cart.dart';
import '../bloc/cart_bloc.dart';

class CartScreen extends StatelessWidget {
  const CartScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.cart),
        actions: [
          BlocBuilder<CartBloc, CartState>(
            builder: (context, state) {
              if (state is CartLoaded && state.cart.items.isNotEmpty) {
                return IconButton(
                  icon: const Icon(Icons.delete_outline),
                  onPressed: () {
                    showDialog(
                      context: context,
                      builder: (_) => AlertDialog(
                        title: Text(l10n.clearCart),
                        content: Text(l10n.clearCartConfirm),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(context),
                            child: Text(l10n.cancel),
                          ),
                          TextButton(
                            onPressed: () {
                              context.read<CartBloc>().add(
                                const CartClearRequested(),
                              );
                              Navigator.pop(context);
                            },
                            child: Text(l10n.confirm),
                          ),
                        ],
                      ),
                    );
                  },
                );
              }
              return const SizedBox.shrink();
            },
          ),
        ],
      ),
      body: BlocConsumer<CartBloc, CartState>(
        listener: (context, state) {
          if (state is CartLoaded && state.message != null) {
            final l10n = AppLocalizations.of(context);
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(content: Text(resolveMessage(state.message!, l10n))),
            );
          }
        },
        builder: (context, state) {
          if (state is CartLoading) {
            return const Center(child: CircularProgressIndicator());
          }
          if (state is CartError) {
            return ErrorView(
              message: state.message,
              onRetry: () =>
                  context.read<CartBloc>().add(const CartLoadRequested()),
            );
          }
          if (state is CartLoaded) {
            if (state.cart.items.isEmpty) {
              return EmptyView(
                message: l10n.emptyCart,
                icon: Icons.shopping_cart_outlined,
                actionLabel: l10n.shopNow,
                onAction: () => context.go('/home'),
              );
            }
            return _buildCartContent(context, state.cart, l10n);
          }
          // Load cart on initial
          context.read<CartBloc>().add(const CartLoadRequested());
          return const Center(child: CircularProgressIndicator());
        },
      ),
    );
  }

  Widget _buildCartContent(
    BuildContext context,
    Cart cart,
    AppLocalizations l10n,
  ) {
    return Column(
      children: [
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: cart.items.length,
            itemBuilder: (context, index) {
              final item = cart.items[index];
              return _CartItemCard(item: item);
            },
          ),
        ),
        // Coupon
        _CouponSection(cart: cart),
        // Summary
        Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surface,
            boxShadow: [
              BoxShadow(
                color: Colors.black.withValues(alpha: 0.05),
                blurRadius: 10,
                offset: const Offset(0, -2),
              ),
            ],
          ),
          child: SafeArea(
            child: Column(
              children: [
                _SummaryRow(label: l10n.subtotal, value: cart.subtotal),
                if (cart.discount > 0)
                  _SummaryRow(
                    label: l10n.discount,
                    value: -cart.discount,
                    isDiscount: true,
                  ),
                if (cart.shipping > 0)
                  _SummaryRow(label: l10n.shipping, value: cart.shipping),
                if (cart.tax > 0) _SummaryRow(label: l10n.tax, value: cart.tax),
                const Divider(),
                _SummaryRow(label: l10n.total, value: cart.total, isBold: true),
                const SizedBox(height: 12),
                AppButton(
                  label: l10n.proceedToCheckout,
                  onPressed: () => context.push('/checkout'),
                ),
              ],
            ),
          ),
        ),
      ],
    );
  }
}

class _CartItemCard extends StatelessWidget {
  final CartItem item;

  const _CartItemCard({required this.item});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(12),
        child: Row(
          children: [
            GestureDetector(
              onTap: () {
                if (item.productSlug != null) {
                  context.push('/products/${item.productSlug}');
                }
              },
              child: AppCachedImage(
                imageUrl: item.productImage,
                width: 80,
                height: 80,
                borderRadius: 8,
              ),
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
                  if (item.variantName != null) ...[
                    const SizedBox(height: 2),
                    Text(
                      item.variantName!,
                      style: Theme.of(context).textTheme.bodySmall?.copyWith(
                        color: Theme.of(context).colorScheme.outline,
                      ),
                    ),
                  ],
                  const SizedBox(height: 8),
                  PriceText(price: item.lineTotal),
                ],
              ),
            ),
            Column(
              children: [
                IconButton(
                  icon: const Icon(Icons.delete_outline, size: 20),
                  onPressed: () {
                    context.read<CartBloc>().add(CartRemoveItem(item.id));
                  },
                ),
                Row(
                  children: [
                    _QtyButton(
                      icon: Icons.remove,
                      onTap: item.quantity > 1
                          ? () => context.read<CartBloc>().add(
                              CartUpdateItem(
                                cartItemId: item.id,
                                quantity: item.quantity - 1,
                              ),
                            )
                          : null,
                    ),
                    Padding(
                      padding: const EdgeInsets.symmetric(horizontal: 8),
                      child: Text(
                        '${item.quantity}',
                        style: Theme.of(context).textTheme.titleSmall,
                      ),
                    ),
                    _QtyButton(
                      icon: Icons.add,
                      onTap: () => context.read<CartBloc>().add(
                        CartUpdateItem(
                          cartItemId: item.id,
                          quantity: item.quantity + 1,
                        ),
                      ),
                    ),
                  ],
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}

class _QtyButton extends StatelessWidget {
  final IconData icon;
  final VoidCallback? onTap;

  const _QtyButton({required this.icon, this.onTap});

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: onTap,
      borderRadius: BorderRadius.circular(4),
      child: Container(
        width: 28,
        height: 28,
        decoration: BoxDecoration(
          border: Border.all(color: Theme.of(context).colorScheme.outline),
          borderRadius: BorderRadius.circular(4),
        ),
        child: Icon(
          icon,
          size: 16,
          color: onTap != null ? null : Theme.of(context).disabledColor,
        ),
      ),
    );
  }
}

class _CouponSection extends StatefulWidget {
  final Cart cart;

  const _CouponSection({required this.cart});

  @override
  State<_CouponSection> createState() => _CouponSectionState();
}

class _CouponSectionState extends State<_CouponSection> {
  final _controller = TextEditingController();

  @override
  void dispose() {
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    if (widget.cart.couponCode != null) {
      return Container(
        padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
        child: Row(
          children: [
            Icon(
              Icons.local_offer,
              size: 18,
              color: Theme.of(context).colorScheme.primary,
            ),
            const SizedBox(width: 8),
            Text(
              '${l10n.couponApplied}: ${widget.cart.couponCode}',
              style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                color: Theme.of(context).colorScheme.primary,
              ),
            ),
            const Spacer(),
            IconButton(
              icon: const Icon(Icons.close, size: 18),
              onPressed: () =>
                  context.read<CartBloc>().add(const CartRemoveCoupon()),
            ),
          ],
        ),
      );
    }

    return Padding(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
      child: Row(
        children: [
          Expanded(
            child: AppTextField(
              controller: _controller,
              hint: l10n.couponCode,
              prefixIcon: Icons.local_offer_outlined,
            ),
          ),
          const SizedBox(width: 8),
          ElevatedButton(
            onPressed: () {
              if (_controller.text.isNotEmpty) {
                context.read<CartBloc>().add(CartApplyCoupon(_controller.text));
                _controller.clear();
              }
            },
            child: Text(l10n.apply),
          ),
        ],
      ),
    );
  }
}

class _SummaryRow extends StatelessWidget {
  final String label;
  final double value;
  final bool isBold;
  final bool isDiscount;

  const _SummaryRow({
    required this.label,
    required this.value,
    this.isBold = false,
    this.isDiscount = false,
  });

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: 4),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(
            label,
            style: isBold
                ? Theme.of(context).textTheme.titleMedium
                : Theme.of(context).textTheme.bodyMedium,
          ),
          Text(
            '${isDiscount ? "-" : ""}\$${value.toStringAsFixed(2)}',
            style:
                (isBold
                        ? Theme.of(context).textTheme.titleMedium
                        : Theme.of(context).textTheme.bodyMedium)
                    ?.copyWith(
                      color: isDiscount
                          ? Theme.of(context).colorScheme.error
                          : null,
                      fontWeight: isBold ? FontWeight.w700 : null,
                    ),
          ),
        ],
      ),
    );
  }
}
