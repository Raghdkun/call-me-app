import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/widgets/empty_view.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../injection.dart';
import '../../data/models/address_model.dart';
import '../../domain/entities/address.dart';

class AddressesScreen extends StatefulWidget {
  const AddressesScreen({super.key});

  @override
  State<AddressesScreen> createState() => _AddressesScreenState();
}

class _AddressesScreenState extends State<AddressesScreen> {
  final Dio _dio = getIt<Dio>();
  List<Address>? _addresses;
  String? _error;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadAddresses();
  }

  Future<void> _loadAddresses() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await _dio.get(ApiConstants.addresses);
      final data = response.data['data'] as List<dynamic>;
      setState(() {
        _addresses = data
            .map((e) => AddressModel.fromJson(e as Map<String, dynamic>))
            .toList();
        _loading = false;
      });
    } catch (e) {
      setState(() {
        _error = e.toString();
        _loading = false;
      });
    }
  }

  Future<void> _deleteAddress(int id) async {
    try {
      await _dio.delete('${ApiConstants.addresses}/$id');
      _loadAddresses();
    } catch (e) {
      if (mounted) {
        ScaffoldMessenger.of(
          context,
        ).showSnackBar(SnackBar(content: Text(e.toString())));
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.addresses)),
      floatingActionButton: FloatingActionButton(
        onPressed: () {
          // TODO: Navigate to add address screen
        },
        child: const Icon(Icons.add),
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? ErrorView(message: _error!, onRetry: _loadAddresses)
          : _addresses == null || _addresses!.isEmpty
          ? EmptyView(
              message: l10n.noAddresses,
              icon: Icons.location_off_outlined,
            )
          : RefreshIndicator(
              onRefresh: _loadAddresses,
              child: ListView.builder(
                padding: const EdgeInsets.all(16),
                itemCount: _addresses!.length,
                itemBuilder: (context, index) {
                  final address = _addresses![index];
                  return _AddressCard(
                    address: address,
                    onDelete: () => _deleteAddress(address.id),
                  );
                },
              ),
            ),
    );
  }
}

class _AddressCard extends StatelessWidget {
  final Address address;
  final VoidCallback onDelete;

  const _AddressCard({required this.address, required this.onDelete});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);
    return Card(
      margin: const EdgeInsets.only(bottom: 12),
      child: Padding(
        padding: const EdgeInsets.all(16),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Row(
              children: [
                Icon(
                  address.label.toLowerCase() == 'home'
                      ? Icons.home
                      : Icons.business,
                  size: 20,
                  color: Theme.of(context).colorScheme.primary,
                ),
                const SizedBox(width: 8),
                Text(
                  address.label,
                  style: Theme.of(context).textTheme.titleSmall,
                ),
                if (address.isDefault) ...[
                  const SizedBox(width: 8),
                  Chip(
                    label: Text(
                      l10n.defaultAddress,
                      style: const TextStyle(fontSize: 10),
                    ),
                    visualDensity: VisualDensity.compact,
                  ),
                ],
                const Spacer(),
                PopupMenuButton<String>(
                  onSelected: (value) {
                    if (value == 'delete') onDelete();
                  },
                  itemBuilder: (_) => [
                    PopupMenuItem(value: 'edit', child: Text(l10n.edit)),
                    PopupMenuItem(value: 'delete', child: Text(l10n.delete)),
                  ],
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text(address.name),
            Text(address.phone, style: Theme.of(context).textTheme.bodySmall),
            const SizedBox(height: 4),
            Text(
              address.fullAddress,
              style: Theme.of(context).textTheme.bodySmall?.copyWith(
                color: Theme.of(context).colorScheme.outline,
              ),
            ),
          ],
        ),
      ),
    );
  }
}
