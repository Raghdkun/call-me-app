import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/widgets/cached_image.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/shimmer_loading.dart';
import '../../../../injection.dart';
import '../../../home/presentation/bloc/home_bloc.dart';
import '../../../home/domain/entities/category.dart';

class CategoryScreen extends StatelessWidget {
  const CategoryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return BlocProvider(
      create: (_) => getIt<HomeBloc>()..add(const HomeLoadRequested()),
      child: Scaffold(
        appBar: AppBar(title: Text(l10n.categories)),
        body: BlocBuilder<HomeBloc, HomeState>(
          builder: (context, state) {
            if (state is HomeLoading) {
              return ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: 8,
                itemBuilder: (_, __) => const Padding(
                  padding: EdgeInsets.only(bottom: 12),
                  child: ShimmerLoading(height: 70, borderRadius: 12),
                ),
              );
            }
            if (state is HomeError) {
              return ErrorView(
                message: state.message,
                onRetry: () =>
                    context.read<HomeBloc>().add(const HomeLoadRequested()),
              );
            }
            if (state is HomeLoaded) {
              return ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: state.categories.length,
                itemBuilder: (context, index) {
                  final category = state.categories[index];
                  return _CategoryTile(category: category);
                },
              );
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    );
  }
}

class _CategoryTile extends StatelessWidget {
  final Category category;

  const _CategoryTile({required this.category});

  @override
  Widget build(BuildContext context) {
    return Card(
      margin: const EdgeInsets.only(bottom: 8),
      child: ListTile(
        leading: SizedBox(
          width: 48,
          height: 48,
          child: category.image != null
              ? AppCachedImage(
                  imageUrl: category.image,
                  width: 48,
                  height: 48,
                  borderRadius: 8,
                )
              : Container(
                  decoration: BoxDecoration(
                    color: Theme.of(
                      context,
                    ).colorScheme.surfaceContainerHighest,
                    borderRadius: BorderRadius.circular(8),
                  ),
                  child: const Icon(Icons.category),
                ),
        ),
        title: Text(category.name),
        subtitle: Text(
          AppLocalizations.of(context).productsCount(category.productsCount),
        ),
        trailing: category.children.isNotEmpty
            ? const Icon(Icons.chevron_right)
            : null,
        onTap: () {
          if (category.children.isNotEmpty) {
            // Could navigate to sub-categories
          }
          context.push('/categories/${category.id}');
        },
      ),
    );
  }
}
