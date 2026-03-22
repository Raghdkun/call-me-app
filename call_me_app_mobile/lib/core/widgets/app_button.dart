import 'package:flutter/material.dart';

enum AppButtonVariant { primary, secondary, outlined, text }

class AppButton extends StatelessWidget {
  final String label;
  final VoidCallback? onPressed;
  final AppButtonVariant variant;
  final bool isLoading;
  final bool isFullWidth;
  final IconData? icon;
  final double? height;

  const AppButton({
    super.key,
    required this.label,
    this.onPressed,
    this.variant = AppButtonVariant.primary,
    this.isLoading = false,
    this.isFullWidth = true,
    this.icon,
    this.height,
  });

  @override
  Widget build(BuildContext context) {
    final effectiveOnPressed = isLoading ? null : onPressed;
    final child = isLoading
        ? const SizedBox(
            height: 20,
            width: 20,
            child: CircularProgressIndicator(strokeWidth: 2),
          )
        : icon != null
        ? Row(
            mainAxisSize: MainAxisSize.min,
            children: [
              Icon(icon, size: 20),
              const SizedBox(width: 8),
              Text(label),
            ],
          )
        : Text(label);

    final style = height != null
        ? ButtonStyle(
            minimumSize: WidgetStatePropertyAll(
              Size(isFullWidth ? double.infinity : 0, height!),
            ),
          )
        : null;

    return SizedBox(
      width: isFullWidth ? double.infinity : null,
      child: switch (variant) {
        AppButtonVariant.primary => ElevatedButton(
          onPressed: effectiveOnPressed,
          style: style,
          child: child,
        ),
        AppButtonVariant.secondary => FilledButton.tonal(
          onPressed: effectiveOnPressed,
          style: style,
          child: child,
        ),
        AppButtonVariant.outlined => OutlinedButton(
          onPressed: effectiveOnPressed,
          style: style,
          child: child,
        ),
        AppButtonVariant.text => TextButton(
          onPressed: effectiveOnPressed,
          style: style,
          child: child,
        ),
      },
    );
  }
}
