import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/widgets/error_view.dart';
import '../../../../core/widgets/shimmer_loading.dart';
import '../../../../injection.dart';
import '../bloc/home_bloc.dart';
import '../widgets/home_slider.dart';
import '../widgets/category_grid.dart';
import '../widgets/banner_card.dart';

class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return BlocProvider(
      create: (_) => getIt<HomeBloc>()..add(const HomeLoadRequested()),
      child: Scaffold(
        appBar: AppBar(
          title: Text(l10n.appTitle),
          actions: [
            IconButton(
              icon: const Icon(Icons.search),
              onPressed: () => context.push('/search'),
            ),
            IconButton(
              icon: const Icon(Icons.notifications_outlined),
              onPressed: () => context.push('/notifications'),
            ),
          ],
        ),
        body: BlocBuilder<HomeBloc, HomeState>(
          builder: (context, state) {
            if (state is HomeLoading) {
              return _buildSkeleton();
            }
            if (state is HomeError) {
              return ErrorView(
                message: state.message,
                onRetry: () =>
                    context.read<HomeBloc>().add(const HomeLoadRequested()),
              );
            }
            if (state is HomeLoaded) {
              return RefreshIndicator(
                onRefresh: () async {
                  context.read<HomeBloc>().add(const HomeRefreshRequested());
                },
                child: ListView(
                  children: [
                    // Slider
                    if (state.sliders.isNotEmpty)
                      HomeSlider(sliders: state.sliders),

                    // Categories
                    if (state.categories.isNotEmpty) ...[
                      _SectionHeader(
                        title: l10n.categories,
                        onSeeAll: () => context.push('/categories'),
                      ),
                      CategoryGrid(categories: state.categories),
                    ],

                    // Banners
                    if (state.banners.isNotEmpty)
                      Padding(
                        padding: const EdgeInsets.symmetric(
                          horizontal: 16,
                          vertical: 8,
                        ),
                        child: Column(
                          children: state.banners
                              .take(2)
                              .map(
                                (b) => Padding(
                                  padding: const EdgeInsets.only(bottom: 8),
                                  child: BannerCard(banner: b),
                                ),
                              )
                              .toList(),
                        ),
                      ),

                    // Featured products placeholder
                    if (state.featuredProducts.isNotEmpty)
                      _SectionHeader(
                        title: l10n.featuredProducts,
                        onSeeAll: () {},
                      ),

                    // New arrivals placeholder
                    if (state.newArrivals.isNotEmpty)
                      _SectionHeader(title: l10n.newArrivals, onSeeAll: () {}),

                    const SizedBox(height: 24),
                  ],
                ),
              );
            }
            return const SizedBox.shrink();
          },
        ),
      ),
    );
  }

  Widget _buildSkeleton() {
    return ListView(
      children: [
        const ShimmerLoading(height: 200),
        const SizedBox(height: 16),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 16),
          child: Row(
            children: List.generate(
              4,
              (_) => const Expanded(
                child: Padding(
                  padding: EdgeInsets.all(4),
                  child: Column(
                    children: [
                      ShimmerLoading(height: 60, borderRadius: 30),
                      SizedBox(height: 8),
                      ShimmerLoading(height: 12, width: 60),
                    ],
                  ),
                ),
              ),
            ),
          ),
        ),
        const SizedBox(height: 16),
        ...List.generate(
          3,
          (_) => const Padding(
            padding: EdgeInsets.symmetric(horizontal: 16, vertical: 4),
            child: ShimmerLoading(height: 120, borderRadius: 12),
          ),
        ),
      ],
    );
  }
}

class _SectionHeader extends StatelessWidget {
  final String title;
  final VoidCallback? onSeeAll;

  const _SectionHeader({required this.title, this.onSeeAll});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Text(title, style: Theme.of(context).textTheme.titleLarge),
          if (onSeeAll != null)
            TextButton(onPressed: onSeeAll, child: Text(l10n.seeAll)),
        ],
      ),
    );
  }
}
