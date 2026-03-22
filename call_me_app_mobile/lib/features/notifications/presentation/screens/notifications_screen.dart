import 'package:flutter/material.dart';
import 'package:dio/dio.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../../core/constants/api_constants.dart';
import '../../../../core/utils/formatters.dart';
import '../../../../core/widgets/empty_view.dart';
import '../../../../core/widgets/error_view.dart';
import '../../../../injection.dart';

class NotificationsScreen extends StatefulWidget {
  const NotificationsScreen({super.key});

  @override
  State<NotificationsScreen> createState() => _NotificationsScreenState();
}

class _NotificationsScreenState extends State<NotificationsScreen> {
  final Dio _dio = getIt<Dio>();
  List<_NotificationItem>? _notifications;
  String? _error;
  bool _loading = true;

  @override
  void initState() {
    super.initState();
    _loadNotifications();
  }

  Future<void> _loadNotifications() async {
    setState(() {
      _loading = true;
      _error = null;
    });
    try {
      final response = await _dio.get(ApiConstants.notifications);
      final data = response.data['data'] as List<dynamic>;
      setState(() {
        _notifications = data
            .map((e) => _NotificationItem.fromJson(e as Map<String, dynamic>))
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

  Future<void> _markAsRead(String id) async {
    try {
      await _dio.post('${ApiConstants.notificationsMarkRead}/$id');
      _loadNotifications();
    } catch (_) {}
  }

  Future<void> _markAllAsRead() async {
    try {
      await _dio.post(ApiConstants.notificationsMarkAllRead);
      _loadNotifications();
    } catch (_) {}
  }

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(
        title: Text(l10n.notifications),
        actions: [
          if (_notifications != null && _notifications!.isNotEmpty)
            TextButton(
              onPressed: _markAllAsRead,
              child: Text(l10n.markAllRead),
            ),
        ],
      ),
      body: _loading
          ? const Center(child: CircularProgressIndicator())
          : _error != null
          ? ErrorView(message: _error!, onRetry: _loadNotifications)
          : _notifications == null || _notifications!.isEmpty
          ? EmptyView(
              message: l10n.noNotifications,
              icon: Icons.notifications_off_outlined,
            )
          : RefreshIndicator(
              onRefresh: _loadNotifications,
              child: ListView.separated(
                itemCount: _notifications!.length,
                separatorBuilder: (_, __) => const Divider(height: 1),
                itemBuilder: (context, index) {
                  final item = _notifications![index];
                  return _NotificationTile(
                    item: item,
                    onTap: () {
                      if (!item.isRead) _markAsRead(item.id);
                      if (item.actionUrl != null) {
                        context.push(item.actionUrl!);
                      }
                    },
                  );
                },
              ),
            ),
    );
  }
}

class _NotificationItem {
  final String id;
  final String title;
  final String body;
  final String? type;
  final String? actionUrl;
  final bool isRead;
  final DateTime createdAt;

  _NotificationItem({
    required this.id,
    required this.title,
    required this.body,
    this.type,
    this.actionUrl,
    required this.isRead,
    required this.createdAt,
  });

  factory _NotificationItem.fromJson(Map<String, dynamic> json) {
    final data = json['data'] as Map<String, dynamic>? ?? {};
    return _NotificationItem(
      id: json['id'] as String,
      title: data['title'] as String? ?? json['type'] as String? ?? '',
      body: data['body'] as String? ?? data['message'] as String? ?? '',
      type: json['type'] as String?,
      actionUrl: data['action_url'] as String?,
      isRead: json['read_at'] != null,
      createdAt: DateTime.parse(json['created_at'] as String),
    );
  }

  IconData get icon {
    switch (type) {
      case 'order_status':
        return Icons.local_shipping;
      case 'promotion':
        return Icons.local_offer;
      case 'review':
        return Icons.star;
      default:
        return Icons.notifications;
    }
  }
}

class _NotificationTile extends StatelessWidget {
  final _NotificationItem item;
  final VoidCallback onTap;

  const _NotificationTile({required this.item, required this.onTap});

  @override
  Widget build(BuildContext context) {
    return ListTile(
      onTap: onTap,
      tileColor: item.isRead
          ? null
          : Theme.of(
              context,
            ).colorScheme.primaryContainer.withValues(alpha: 0.1),
      leading: CircleAvatar(
        backgroundColor: Theme.of(context).colorScheme.primaryContainer,
        child: Icon(item.icon, color: Theme.of(context).colorScheme.primary),
      ),
      title: Text(
        item.title,
        style: TextStyle(
          fontWeight: item.isRead ? FontWeight.normal : FontWeight.w600,
        ),
      ),
      subtitle: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(item.body, maxLines: 2, overflow: TextOverflow.ellipsis),
          const SizedBox(height: 4),
          Text(
            Formatters.formatRelativeTime(
              item.createdAt,
              AppLocalizations.of(context),
            ),
            style: Theme.of(context).textTheme.bodySmall?.copyWith(
              color: Theme.of(context).colorScheme.outline,
            ),
          ),
        ],
      ),
      isThreeLine: true,
    );
  }
}
