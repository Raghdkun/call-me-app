import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:go_router/go_router.dart';
import 'package:call_me_app_mobile/l10n/app_localizations.dart';

import '../../../auth/presentation/bloc/auth_bloc.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final l10n = AppLocalizations.of(context);

    return Scaffold(
      appBar: AppBar(title: Text(l10n.profile)),
      body: BlocBuilder<AuthBloc, AuthState>(
        builder: (context, state) {
          if (state is AuthAuthenticated) {
            return ListView(
              children: [
                // User header
                Container(
                  padding: const EdgeInsets.all(24),
                  color: Theme.of(
                    context,
                  ).colorScheme.primaryContainer.withValues(alpha: 0.3),
                  child: Column(
                    children: [
                      CircleAvatar(
                        radius: 40,
                        backgroundColor: Theme.of(context).colorScheme.primary,
                        backgroundImage: state.user.avatar != null
                            ? NetworkImage(state.user.avatar!)
                            : null,
                        child: state.user.avatar == null
                            ? Text(
                                state.user.name.substring(0, 1).toUpperCase(),
                                style: const TextStyle(
                                  fontSize: 32,
                                  color: Colors.white,
                                ),
                              )
                            : null,
                      ),
                      const SizedBox(height: 12),
                      Text(
                        state.user.name,
                        style: Theme.of(context).textTheme.titleLarge,
                      ),
                      const SizedBox(height: 4),
                      Text(
                        state.user.email,
                        style: Theme.of(context).textTheme.bodyMedium?.copyWith(
                          color: Theme.of(context).colorScheme.outline,
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(height: 8),
                // Menu items
                _ProfileTile(
                  icon: Icons.person_outline,
                  title: l10n.editProfile,
                  onTap: () => context.push('/profile/edit'),
                ),
                _ProfileTile(
                  icon: Icons.receipt_long_outlined,
                  title: l10n.myOrders,
                  onTap: () => context.push('/orders'),
                ),
                _ProfileTile(
                  icon: Icons.location_on_outlined,
                  title: l10n.addresses,
                  onTap: () => context.push('/profile/addresses'),
                ),
                _ProfileTile(
                  icon: Icons.favorite_outline,
                  title: l10n.wishlist,
                  onTap: () => context.go('/wishlist'),
                ),
                _ProfileTile(
                  icon: Icons.notifications_outlined,
                  title: l10n.notifications,
                  onTap: () => context.push('/notifications'),
                ),
                _ProfileTile(
                  icon: Icons.settings_outlined,
                  title: l10n.settings,
                  onTap: () => context.push('/profile/settings'),
                ),
                const Divider(),
                _ProfileTile(
                  icon: Icons.info_outline,
                  title: l10n.about,
                  onTap: () {
                    showAboutDialog(
                      context: context,
                      applicationName: l10n.appTitle,
                      applicationVersion: '1.0.0',
                    );
                  },
                ),
                _ProfileTile(
                  icon: Icons.logout,
                  title: l10n.logout,
                  isDestructive: true,
                  onTap: () {
                    showDialog(
                      context: context,
                      builder: (_) => AlertDialog(
                        title: Text(l10n.logout),
                        content: Text(l10n.logoutConfirm),
                        actions: [
                          TextButton(
                            onPressed: () => Navigator.pop(context),
                            child: Text(l10n.cancel),
                          ),
                          TextButton(
                            onPressed: () {
                              Navigator.pop(context);
                              context.read<AuthBloc>().add(
                                const AuthLogoutRequested(),
                              );
                            },
                            child: Text(l10n.logout),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ],
            );
          }
          return Center(
            child: Column(
              mainAxisAlignment: MainAxisAlignment.center,
              children: [
                Icon(
                  Icons.person_outline,
                  size: 64,
                  color: Theme.of(context).colorScheme.outline,
                ),
                const SizedBox(height: 16),
                Text(
                  l10n.loginRequired,
                  style: Theme.of(context).textTheme.titleMedium,
                ),
                const SizedBox(height: 16),
                ElevatedButton(
                  onPressed: () => context.push('/login'),
                  child: Text(l10n.login),
                ),
              ],
            ),
          );
        },
      ),
    );
  }
}

class _ProfileTile extends StatelessWidget {
  final IconData icon;
  final String title;
  final VoidCallback onTap;
  final bool isDestructive;

  const _ProfileTile({
    required this.icon,
    required this.title,
    required this.onTap,
    this.isDestructive = false,
  });

  @override
  Widget build(BuildContext context) {
    final color = isDestructive ? Theme.of(context).colorScheme.error : null;
    return ListTile(
      leading: Icon(icon, color: color),
      title: Text(title, style: TextStyle(color: color)),
      trailing: const Icon(Icons.chevron_right, size: 20),
      onTap: onTap,
    );
  }
}
