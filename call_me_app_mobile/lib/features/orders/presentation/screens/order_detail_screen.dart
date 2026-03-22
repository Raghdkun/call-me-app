import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/utils/formatters.dart';
import '../../../../core/widgets/app_button.dart';
import '../../../../core/widgets/cached_image.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/price_text.dart';
import '../../../../injection.dart';
import '../../domain/entities/order.dart';
import '../bloc/orders_bloc.dart';

class OrderDetailScreen extends StatelessWidget {
  final int orderId;

  const OrderDetailScreen({super.key, required this.orderId});

  @override
  Widget build(BuildContext context) {
    return BlocProvider(
      create: (_) =>
          getIt<OrdersBloc>()..add(OrderDetailLoadRequested(orderId)),
      child: _OrderDetailView(orderId: orderId),
    );
  }
}

class _OrderDetailView extends StatelessWidget {
  final int orderId;
  const _OrderDetailView({required this.orderId});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.orderDetails)),
      body: BlocBuilder<OrdersBloc, OrdersState>(
        builder: (context, state) {
          if (state is OrdersLoading) {
            return const Center(child: CircularProgressIndicator());
          }
          if (state is OrdersError) {
            return ErrorView(
              message: state.message,
              onRetry: () => context.read<OrdersBloc>().add(
                OrderDetailLoadRequested(orderId),
              ),
            );
          }
          if (state is OrderDetailLoaded) {
            return _buildDetail(context, state.order, l10n);
          }
          return const SizedBox.shrink();
        },
      ),
    );
  }

  Widget _buildDetail(
    BuildContext context,
    Order order,
    AppLocalizations l10n,
  ) {
    return SingleChildScrollView(
      padding: const EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Order header
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Text(
                        order.orderNumber,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      _buildStatusChip(context, order.status),
                    ],
                  ),
                  const SizedBox(height: 8),
                  Text(
                    '${l10n.placedOn}: ${Formatters.formatDate(order.createdAt)}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${l10n.paymentMethod}: ${order.paymentMethod.toUpperCase()}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                  const SizedBox(height: 4),
                  Text(
                    '${l10n.paymentStatus}: ${order.paymentStatus}',
                    style: Theme.of(context).textTheme.bodySmall,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 16),

          // Shipping Address
          if (order.shippingAddress != null) ...[
            Text(
              l10n.shippingAddress,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            const SizedBox(height: 8),
            Card(
              child: Padding(
                padding: const EdgeInsets.all(16),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      order.shippingAddress!.name,
                      style: Theme.of(context).textTheme.titleSmall,
                    ),
                    const SizedBox(height: 4),
                    Text(order.shippingAddress!.phone),
                    const SizedBox(height: 4),
                    Text(order.shippingAddress!.fullAddress),
                  ],
                ),
              ),
            ),
            const SizedBox(height: 16),
          ],

          // Order items
          Text(l10n.orderItems, style: Theme.of(context).textTheme.titleMedium),
          const SizedBox(height: 8),
          ...order.items.map((item) => _OrderItemTile(item: item)),
          const SizedBox(height: 16),

          // Order summary
          Card(
            child: Padding(
              padding: const EdgeInsets.all(16),
              child: Column(
                children: [
                  _SummaryLine(label: l10n.subtotal, value: order.subtotal),
                  if (order.discount > 0)
                    _SummaryLine(label: l10n.discount, value: -order.discount),
                  if (order.shipping > 0)
                    _SummaryLine(label: l10n.shipping, value: order.shipping),
                  if (order.tax > 0)
                    _SummaryLine(label: l10n.tax, value: order.tax),
                  const Divider(),
                  _SummaryLine(
                    label: l10n.total,
                    value: order.total,
                    isBold: true,
                  ),
                ],
              ),
            ),
          ),
          const SizedBox(height: 24),

          // Actions
          if (order.status == 'pending' || order.status == 'confirmed')
            AppButton(
              label: l10n.cancelOrder,
              variant: AppButtonVariant.outlined,
              onPressed: () {
                showDialog(
                  context: context,
                  builder: (_) => AlertDialog(
                    title: Text(l10n.cancelOrder),
                    content: Text(l10n.cancelOrderConfirm),
                    actions: [
                      TextButton(
                        onPressed: () => Navigator.pop(context),
                        child: Text(l10n.no),
                      ),
                      TextButton(
                        onPressed: () {
                          context.read<OrdersBloc>().add(
                            OrderCancelRequested(order.id),
                          );
                          Navigator.pop(context);
                        },
                        child: Text(l10n.yes),
                      ),
                    ],
                  ),
                );
              },
            ),
          if (order.status == 'delivered') ...[
            const SizedBox(height: 8),
            AppButton(
              label: l10n.reorder,
              onPressed: () {
                context.read<OrdersBloc>().add(OrderReorderRequested(order.id));
                context.go('/cart');
              },
            ),
          ],
        ],
      ),
    );
  }

  Widget _buildStatusChip(BuildContext context, String status) {
    final l10n = AppLocalizations.of(context);
    Color color;
    switch (status) {
      case 'confirmed':
      case 'delivered':
        color = Colors.green;
        break;
      case 'processing':
      case 'shipped':
        color = Colors.blue;
        break;
      case 'cancelled':
      case 'refunded':
        color = Colors.red;
        break;
      default:
        color = Colors.orange;
    }

    String label;
    switch (status) {
      case 'pending':
        label = l10n.statusPending;
        break;
      case 'confirmed':
        label = l10n.statusConfirmed;
        break;
      case 'processing':
        label = l10n.statusProcessing;
        break;
      case 'shipped':
        label = l10n.statusShipped;
        break;
      case 'delivered':
        label = l10n.statusDelivered;
        break;
      case 'cancelled':
        label = l10n.statusCancelled;
        break;
      case 'refunded':
        label = l10n.statusRefunded;
        break;
      default:
        label = status[0].toUpperCase() + status.substring(1);
    }

    return Chip(
      label: Text(label),
      backgroundColor: color.withValues(alpha: 0.1),
      labelStyle: TextStyle(color: color, fontSize: 12),
    );
  }
}

class _OrderItemTile extends StatelessWidget {
  final OrderItem item;
  const _OrderItemTile({required this.item});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: AppCachedImage(
          imageUrl: item.productImage,
          width: 50,
          height: 50,
          borderRadius: 8,
        ),
        title: Text(
          item.productName,
          maxLines: 2,
          overflow: TextOverflow.ellipsis,
        ),
        subtitle: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            if (item.variantName != null) Text(item.variantName!),
            Text('${AppLocalizations.of(context).quantity}: ${item.quantity}'),
          ],
        ),
        trailing: PriceText(price: item.total),
        onTap: () {
          if (item.productSlug != null) {
            context.push('/products/${item.productSlug}');
          }
        },
      ),
    );
  }
}

class _SummaryLine extends StatelessWidget {
  final String label;
  final double value;
  final bool isBold;

  const _SummaryLine({
    required this.label,
    required this.value,
    this.isBold = false,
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
            style: isBold ? Theme.of(context).textTheme.titleMedium : null,
          ),
          Text(
            '\$${value.toStringAsFixed(2)}',
            style: isBold
                ? Theme.of(
                    context,
                  ).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)
                : null,
          ),
        ],
      ),
    );
  }
}
