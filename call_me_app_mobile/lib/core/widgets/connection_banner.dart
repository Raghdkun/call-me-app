import 'package:flutter/material.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

class ConnectionBanner extends StatelessWidget {
  final bool isOffline;

  const ConnectionBanner({super.key, this.isOffline = false});

  @override
  Widget build(BuildContext context) {
    if (!isOffline) return const SizedBox.shrink();

    final l10n = AppLocalizations.of(context);

    return MaterialBanner(
      content: Row(
        children: [
          const Icon(Icons.wifi_off, size: 20),
          const SizedBox(width: 8),
          Text(l10n.offlineMode),
        ],
      ),
      backgroundColor: Theme.of(context).colorScheme.errorContainer,
      actions: [
        TextButton(
          onPressed: () =>
              ScaffoldMessenger.of(context).hideCurrentMaterialBanner(),
          child: Text(l10n.close),
        ),
      ],
    );
  }
}
