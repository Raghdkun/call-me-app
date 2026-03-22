import 'package:flutter/material.dart';
import '../theme/app_colors.dart';

class StarRating extends StatelessWidget {
  final double rating;
  final int maxRating;
  final double size;
  final Color? filledColor;
  final Color? emptyColor;
  final bool interactive;
  final ValueChanged<int>? onRatingChanged;

  const StarRating({
    super.key,
    required this.rating,
    this.maxRating = 5,
    this.size = 20,
    this.filledColor,
    this.emptyColor,
    this.interactive = false,
    this.onRatingChanged,
  });

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisSize: MainAxisSize.min,
      children: List.generate(maxRating, (index) {
        final starValue = index + 1;
        final isFilled = starValue <= rating;
        final isHalf = !isFilled && starValue - 0.5 <= rating;

        return GestureDetector(
          onTap: interactive ? () => onRatingChanged?.call(starValue) : null,
          child: Padding(
            padding: const EdgeInsetsDirectional.only(end: 2),
            child: Icon(
              isHalf
                  ? Icons.star_half
                  : (isFilled ? Icons.star : Icons.star_border),
              size: size,
              color: isFilled || isHalf
                  ? (filledColor ?? AppColors.starFilled)
                  : (emptyColor ?? AppColors.starEmpty),
            ),
          ),
        );
      }),
    );
  }
}
