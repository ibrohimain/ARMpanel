import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';

class AdminShell extends StatelessWidget {
  const AdminShell({required this.location, required this.child, super.key});

  final String location;
  final Widget child;

  int get _index {
    if (location.startsWith('/skaner')) return 1;
    if (location.startsWith('/foydalanuvchilar')) return 2;
    if (location.startsWith('/fond')) return 3;
    if (location.startsWith('/yana') ||
        location.startsWith('/inventar') ||
        location.startsWith('/postlar') ||
        location.startsWith('/zallar') ||
        location.startsWith('/yangiliklar') ||
        location.startsWith('/murojaatlar') ||
        location.startsWith('/ruxsatlar')) {
      return 4;
    }
    return 0;
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    return Scaffold(
      appBar: AppBar(
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('ARM Superadmin', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            Text('Web panel bilan sinxron', style: TextStyle(fontSize: 11)),
          ],
        ),
        backgroundColor: const Color(0xFF1B3F34),
        foregroundColor: const Color(0xFFFFFAF2),
        actions: [
          IconButton(
            tooltip: 'Sinxronlash',
            onPressed: store.refresh,
            icon: const Icon(Icons.sync),
          ),
        ],
      ),
      body: child,
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (index) {
          switch (index) {
            case 0:
              context.go('/');
            case 1:
              context.go('/skaner');
            case 2:
              context.go('/foydalanuvchilar');
            case 3:
              context.go('/fond');
            case 4:
              context.go('/yana');
          }
        },
        destinations: const [
          NavigationDestination(icon: Icon(Icons.dashboard_outlined), selectedIcon: Icon(Icons.dashboard), label: 'Bosh'),
          NavigationDestination(icon: Icon(Icons.qr_code_scanner), selectedIcon: Icon(Icons.qr_code_scanner), label: 'Skaner'),
          NavigationDestination(icon: Icon(Icons.people_outline), selectedIcon: Icon(Icons.people), label: 'Userlar'),
          NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'Fond'),
          NavigationDestination(icon: Icon(Icons.apps_outlined), selectedIcon: Icon(Icons.apps), label: 'Yana'),
        ],
      ),
    );
  }
}
