import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:intl/intl.dart';
import '../../features/currency/presentation/bloc/currency_bloc.dart';

/// Displays a price with optional original (strikethrough) price.
/// Automatically uses the active currency from [CurrencyBloc] if available.
class PriceText extends StatelessWidget {
  final double price;
  final double? originalPrice;
  final String? currencySymbol;
  final TextStyle? style;
  final TextStyle? originalStyle;

  /// If true, format the price using the CurrencyBloc display currency
  final bool useCurrencyBloc;

  const PriceText({
    super.key,
    required this.price,
    this.originalPrice,
    this.currencySymbol,
    this.style,
    this.originalStyle,
    this.useCurrencyBloc = true,
  });

  @override
  Widget build(BuildContext context) {
    final formatter = NumberFormat('#,##0.00');
    final hasDiscount = originalPrice != null && originalPrice! > price;

    // Try to get currency formatting from bloc
    String formattedPrice;
    String? formattedOriginal;

    if (useCurrencyBloc) {
      final currencyState = context.watch<CurrencyBloc>().state;
      if (currencyState is CurrencyLoaded) {
        final locale = Localizations.localeOf(context).languageCode;
        formattedPrice = currencyState.formatPrice(price, locale: locale);
        if (hasDiscount) {
          formattedOriginal = currencyState.formatPrice(
            originalPrice!,
            locale: locale,
          );
        }
      } else {
        final sym = currencySymbol ?? '\$';
        formattedPrice = '$sym${formatter.format(price)}';
        if (hasDiscount) {
          formattedOriginal = '$sym${formatter.format(originalPrice)}';
        }
      }
    } else {
      final sym = currencySymbol ?? '\$';
      formattedPrice = '$sym${formatter.format(price)}';
      if (hasDiscount) {
        formattedOriginal = '$sym${formatter.format(originalPrice)}';
      }
    }

    return Row(
      mainAxisSize: MainAxisSize.min,
      crossAxisAlignment: CrossAxisAlignment.baseline,
      textBaseline: TextBaseline.alphabetic,
      children: [
        Text(
          formattedPrice,
          style:
              style ??
              Theme.of(context).textTheme.titleMedium?.copyWith(
                fontWeight: FontWeight.w700,
                color: hasDiscount ? Theme.of(context).colorScheme.error : null,
              ),
        ),
        if (hasDiscount && formattedOriginal != null) ...[
          const SizedBox(width: 6),
          Text(
            formattedOriginal,
            style:
                originalStyle ??
                Theme.of(context).textTheme.bodySmall?.copyWith(
                  decoration: TextDecoration.lineThrough,
                  color: Theme.of(context).colorScheme.outline,
                ),
          ),
        ],
      ],
    );
  }
}

/// Shows a price in both USD and SYR (or the active display currency).
class DualPriceText extends StatelessWidget {
  final double priceUsd;
  final TextStyle? primaryStyle;
  final TextStyle? secondaryStyle;

  const DualPriceText({
    super.key,
    required this.priceUsd,
    this.primaryStyle,
    this.secondaryStyle,
  });

  @override
  Widget build(BuildContext context) {
    return BlocBuilder<CurrencyBloc, CurrencyState>(
      builder: (context, state) {
        if (state is! CurrencyLoaded || !state.showDualPrices) {
          return PriceText(price: priceUsd);
        }

        final locale = Localizations.localeOf(context).languageCode;
        final primary = state.formatUSD(priceUsd);
        final syrAmount = state.toSYR(priceUsd);
        final secondary = state.formatSYR(syrAmount, locale: locale);

        return Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          mainAxisSize: MainAxisSize.min,
          children: [
            Text(
              primary,
              style:
                  primaryStyle ??
                  Theme.of(context).textTheme.titleMedium?.copyWith(
                    fontWeight: FontWeight.w700,
                  ),
            ),
            if (syrAmount > 0)
              Text(
                secondary,
                style:
                    secondaryStyle ??
                    Theme.of(context).textTheme.bodySmall?.copyWith(
                      color: Theme.of(context).colorScheme.outline,
                    ),
              ),
          ],
        );
      },
    );
  }
}
