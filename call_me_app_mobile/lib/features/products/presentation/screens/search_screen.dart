import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/widgets/app_text_field.dart';
import '../../../../core/widgets/empty_view.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/shimmer_loading.dart';
import '../../../../core/utils/debouncer.dart';
import '../../../../injection.dart';
import '../bloc/search_bloc.dart';
import '../widgets/product_card.dart';

class SearchScreen extends StatefulWidget {
  const SearchScreen({super.key});

  @override
  State<SearchScreen> createState() => _SearchScreenState();
}

class _SearchScreenState extends State<SearchScreen> {
  final _controller = TextEditingController();
  final _debouncer = Debouncer(milliseconds: 500);

  @override
  void dispose() {
    _controller.dispose();
    _debouncer.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return BlocProvider(
      create: (_) => getIt<SearchBloc>(),
      child: Scaffold(
        appBar: AppBar(
          title: BlocBuilder<SearchBloc, SearchState>(
            builder: (context, state) {
              return AppTextField(
                controller: _controller,
                hint: l10n.searchHint,
                prefixIcon: Icons.search,
                autofocus: true,
                textInputAction: TextInputAction.search,
                onSubmitted: (query) {
                  context.read<SearchBloc>().add(SearchSubmitted(query));
                },
                suffix: _controller.text.isNotEmpty
                    ? IconButton(
                        icon: const Icon(Icons.clear),
                        onPressed: () {
                          _controller.clear();
                          setState(() {});
                        },
                      )
                    : null,
                onChanged: (value) {
                  setState(() {}); // Update clear button visibility
                },
              );
            },
          ),
        ),
        body: BlocBuilder<SearchBloc, SearchState>(
          builder: (context, state) {
            if (state is SearchInitial) {
              return _buildHistory(context, state.searchHistory, l10n);
            }
            if (state is SearchLoading) {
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
            if (state is SearchError) {
              return ErrorView(message: state.message);
            }
            if (state is SearchLoaded) {
              if (state.products.isEmpty) {
                return EmptyView(
                  message: l10n.emptySearch,
                  icon: Icons.search_off,
                );
              }
              return NotificationListener<ScrollNotification>(
                onNotification: (notification) {
                  if (notification is ScrollEndNotification &&
                      notification.metrics.pixels >=
                          notification.metrics.maxScrollExtent - 200) {
                    context.read<SearchBloc>().add(const SearchLoadMore());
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

  Widget _buildHistory(
    BuildContext context,
    List<String> history,
    AppLocalizations l10n,
  ) {
    if (history.isEmpty) {
      return EmptyView(message: l10n.searchHint, icon: Icons.search);
    }
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Text(
              l10n.searchHistory,
              style: Theme.of(context).textTheme.titleMedium,
            ),
            TextButton(
              onPressed: () =>
                  context.read<SearchBloc>().add(const SearchHistoryCleared()),
              child: Text(l10n.clearAll),
            ),
          ],
        ),
        ...history.map(
          (query) => ListTile(
            leading: const Icon(Icons.history),
            title: Text(query),
            trailing: IconButton(
              icon: const Icon(Icons.close, size: 18),
              onPressed: () => context.read<SearchBloc>().add(
                SearchHistoryItemRemoved(query),
              ),
            ),
            onTap: () {
              _controller.text = query;
              context.read<SearchBloc>().add(SearchSubmitted(query));
            },
          ),
        ),
      ],
    );
  }
}
