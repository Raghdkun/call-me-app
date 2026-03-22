import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/empty_view.dart';
import '../../../../core/widgets/shimmer_loading.dart';
import '../../../../injection.dart';
import '../../domain/entities/product_filter.dart';
import '../bloc/product_list_bloc.dart';
import '../widgets/product_card.dart';

class ProductListScreen extends StatelessWidget {
  final String? categoryId;

  const ProductListScreen({super.key, this.categoryId});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return BlocProvider(
      create: (_) => getIt<ProductListBloc>()
        ..add(
          ProductListLoadRequested(
            filter: ProductFilter(
              categoryId: categoryId != null ? int.tryParse(categoryId!) : null,
            ),
          ),
        ),
      child: Scaffold(
        appBar: AppBar(
          title: Text(l10n.products),
          actions: [
            IconButton(
              icon: const Icon(Icons.filter_list),
              onPressed: () {
                // TODO: Show filter bottom sheet
              },
            ),
          ],
        ),
        body: BlocBuilder<ProductListBloc, ProductListState>(
          builder: (context, state) {
            if (state is ProductListLoading) {
              return GridView.builder(
                padding: const EdgeInsets.all(16),
                gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                  crossAxisCount: 2,
                  crossAxisSpacing: 12,
                  mainAxisSpacing: 12,
                  childAspectRatio: 0.65,
                ),
                itemCount: 6,
                itemBuilder: (_, __) => const ProductCardSkeleton(),
              );
            }
            if (state is ProductListError) {
              return ErrorView(
                message: state.message,
                onRetry: () => context.read<ProductListBloc>().add(
                  ProductListLoadRequested(
                    filter: ProductFilter(
                      categoryId: categoryId != null
                          ? int.tryParse(categoryId!)
                          : null,
                    ),
                  ),
                ),
              );
            }
            if (state is ProductListLoaded) {
              if (state.products.isEmpty) {
                return EmptyView(
                  message: l10n.emptyProducts,
                  icon: Icons.shopping_bag_outlined,
                );
              }
              return NotificationListener<ScrollNotification>(
                onNotification: (notification) {
                  if (notification is ScrollEndNotification &&
                      notification.metrics.pixels >=
                          notification.metrics.maxScrollExtent - 200) {
                    context.read<ProductListBloc>().add(
                      const ProductListLoadMore(),
                    );
                  }
                  return false;
                },
                child: GridView.builder(
                  padding: const EdgeInsets.all(16),
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    crossAxisSpacing: 12,
                    mainAxisSpacing: 12,
                    childAspectRatio: 0.65,
                  ),
                  itemCount:
                      state.products.length + (state.isLoadingMore ? 2 : 0),
                  itemBuilder: (context, index) {
                    if (index >= state.products.length) {
                      return const ProductCardSkeleton();
                    }
                    final product = state.products[index];
                    return ProductCard(
                      product: product,
                      onTap: () => context.push('/products/${product.slug}'),
                    );
                  },
                ),
              );
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    );
  }
}
