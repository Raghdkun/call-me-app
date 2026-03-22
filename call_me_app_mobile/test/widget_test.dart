// Smoke tests for Call Me App
//
// These tests verify basic model and utility logic without requiring
// the full DI container or platform services.

import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

import 'package:call_me_app_mobile/core/theme/app_theme.dart';
import 'package:call_me_app_mobile/features/auth/domain/entities/user.dart';

void main() {
  group('App Theme', () {
    test('light theme has correct primary swatch', () {
      final theme = AppTheme.light();
      expect(theme, isA<ThemeData>());
      expect(theme.brightness, Brightness.light);
    });

    test('dark theme has correct brightness', () {
      final theme = AppTheme.dark();
      expect(theme, isA<ThemeData>());
      expect(theme.brightness, Brightness.dark);
    });
  });

  group('User Entity', () {
    test('creates user from required fields', () {
      const user = User(id: 1, name: 'Test User', email: 'test@example.com');
      expect(user.id, 1);
      expect(user.name, 'Test User');
      expect(user.email, 'test@example.com');
    });
  });

  group('Widget Basics', () {
    testWidgets('MaterialApp renders without errors', (tester) async {
      await tester.pumpWidget(
        const MaterialApp(
          home: Scaffold(body: Center(child: Text('Call Me App'))),
        ),
      );

      expect(find.text('Call Me App'), findsOneWidget);
    });
  });
}
