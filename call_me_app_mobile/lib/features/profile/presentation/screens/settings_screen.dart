import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:hive/hive.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/constants/storage_keys.dart';
import '../../../currency/presentation/bloc/currency_bloc.dart';
import '../../../currency/presentation/widgets/currency_selector.dart';

class SettingsScreen extends StatefulWidget {
  const SettingsScreen({super.key});

  @override
  State<SettingsScreen> createState() => _SettingsScreenState();
}

class _SettingsScreenState extends State<SettingsScreen> {
  late final Box _settingsBox;
  bool _notificationsEnabled = true;
  String _language = 'en';
  String _themeMode = 'system';

  @override
  void initState() {
    super.initState();
    _settingsBox = Hive.box(StorageKeys.settingsBox);
    _notificationsEnabled =
        _settingsBox.get(StorageKeys.notificationsEnabled, defaultValue: true)
            as bool;
    _language =
        _settingsBox.get(StorageKeys.language, defaultValue: 'en') as String;
    _themeMode =
        _settingsBox.get(StorageKeys.themeMode, defaultValue: 'system')
            as String;
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.settings)),
      body: ListView(
        children: [
          // Language
          ListTile(
            leading: const Icon(Icons.language),
            title: Text(l10n.language),
            subtitle: Text(_language == 'ar' ? l10n.arabic : l10n.english),
            onTap: () {
              showDialog(
                context: context,
                builder: (_) => AlertDialog(
                  title: Text(l10n.language),
                  content: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      RadioListTile<String>(
                        value: 'en',
                        groupValue: _language,
                        title: Text(l10n.english),
                        onChanged: (v) {
                          setState(() => _language = v!);
                          _settingsBox.put(StorageKeys.language, v);
                          Navigator.pop(context);
                        },
                      ),
                      RadioListTile<String>(
                        value: 'ar',
                        groupValue: _language,
                        title: Text(l10n.arabic),
                        onChanged: (v) {
                          setState(() => _language = v!);
                          _settingsBox.put(StorageKeys.language, v);
                          Navigator.pop(context);
                        },
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
          const Divider(),

          // Theme
          ListTile(
            leading: const Icon(Icons.palette_outlined),
            title: Text(l10n.theme),
            subtitle: Text(
              _themeMode == 'dark'
                  ? l10n.darkMode
                  : _themeMode == 'light'
                  ? l10n.lightMode
                  : l10n.systemDefault,
            ),
            onTap: () {
              showDialog(
                context: context,
                builder: (_) => AlertDialog(
                  title: Text(l10n.theme),
                  content: Column(
                    mainAxisSize: MainAxisSize.min,
                    children: [
                      RadioListTile<String>(
                        value: 'system',
                        groupValue: _themeMode,
                        title: Text(l10n.systemDefault),
                        onChanged: (v) {
                          setState(() => _themeMode = v!);
                          _settingsBox.put(StorageKeys.themeMode, v);
                          Navigator.pop(context);
                        },
                      ),
                      RadioListTile<String>(
                        value: 'light',
                        groupValue: _themeMode,
                        title: Text(l10n.lightMode),
                        onChanged: (v) {
                          setState(() => _themeMode = v!);
                          _settingsBox.put(StorageKeys.themeMode, v);
                          Navigator.pop(context);
                        },
                      ),
                      RadioListTile<String>(
                        value: 'dark',
                        groupValue: _themeMode,
                        title: Text(l10n.darkMode),
                        onChanged: (v) {
                          setState(() => _themeMode = v!);
                          _settingsBox.put(StorageKeys.themeMode, v);
                          Navigator.pop(context);
                        },
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
          const Divider(),

          // Currency
          BlocBuilder<CurrencyBloc, CurrencyState>(
            builder: (context, state) {
              final subtitle = state is CurrencyLoaded
                  ? (state.activeCurrency?.name ?? state.displayCurrency)
                  : 'USD';
              return ListTile(
                leading: const Icon(Icons.currency_exchange),
                title: Text(l10n.currency),
                subtitle: Text(subtitle),
                onTap: () => CurrencySelector.show(context),
              );
            },
          ),
          const Divider(),

          // Show Dual Prices
          BlocBuilder<CurrencyBloc, CurrencyState>(
            builder: (context, state) {
              final enabled = state is CurrencyLoaded
                  ? state.showDualPrices
                  : true;
              return SwitchListTile(
                secondary: const Icon(Icons.swap_horiz),
                title: Text(l10n.showDualPrices),
                subtitle: Text(l10n.showDualPricesDescription),
                value: enabled,
                onChanged: (_) {
                  context.read<CurrencyBloc>().add(
                    const CurrencyShowDualToggled(),
                  );
                },
              );
            },
          ),
          const Divider(),

          // Notifications
          SwitchListTile(
            secondary: const Icon(Icons.notifications_outlined),
            title: Text(l10n.notifications),
            value: _notificationsEnabled,
            onChanged: (value) {
              setState(() => _notificationsEnabled = value);
              _settingsBox.put(StorageKeys.notificationsEnabled, value);
            },
          ),
          const Divider(),

          // Clear Cache
          ListTile(
            leading: const Icon(Icons.cleaning_services_outlined),
            title: Text(l10n.clearCache),
            onTap: () async {
              final cacheBox = Hive.box(StorageKeys.cacheBox);
              await cacheBox.clear();
              if (context.mounted) {
                ScaffoldMessenger.of(
                  context,
                ).showSnackBar(SnackBar(content: Text(l10n.cacheCleared)));
              }
            },
          ),
        ],
      ),
    );
  }
}
