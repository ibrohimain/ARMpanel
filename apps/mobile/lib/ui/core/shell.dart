import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../features/session/session_controller.dart';

class AppShell extends StatelessWidget {
  const AppShell({required this.location, required this.child, super.key});

  final String location;
  final Widget child;

  int get _index {
    if (location.startsWith('/kutubxona')) return 1;
    if (location.startsWith('/zallar') || location.startsWith('/ilmiy')) return 2;
    if (location.startsWith('/hamjamiyat') ||
        location.startsWith('/jamiyat') ||
        location.startsWith('/xabar') ||
        location.startsWith('/yangiliklar')) {
      return 3;
    }
    if (location.startsWith('/profil') ||
        location.startsWith('/murojaat') ||
        location.startsWith('/bildirishnomalar') ||
        location.startsWith('/royxat') ||
        location.startsWith('/karta')) {
      return 4;
    }
    return 0;
  }

  void _go(BuildContext context, int index) {
    switch (index) {
      case 0:
        context.go('/');
      case 1:
        context.go('/kutubxona');
      case 2:
        context.go('/zallar');
      case 3:
        context.go('/hamjamiyat');
      case 4:
        context.go('/profil');
    }
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    return Scaffold(
      backgroundColor: const Color(0xFFF3ECDF),
      appBar: AppBar(
        backgroundColor: const Color(0xFFF3ECDF),
        elevation: 0,
        automaticallyImplyLeading: false,
        leading: context.canPop()
            ? IconButton(
                tooltip: 'Ortga',
                onPressed: () => context.pop(),
                icon: const Icon(Icons.arrow_back),
              )
            : null,
        title: const Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Axborot resurs markazi', style: TextStyle(fontSize: 16, fontWeight: FontWeight.w700)),
            Text('Jizzax politexnika instituti', style: TextStyle(fontSize: 11, color: Color(0xFF4D5B53))),
          ],
        ),
        actions: [
          IconButton(
            tooltip: 'Bildirishnomalar',
            onPressed: () => context.go('/bildirishnomalar'),
            icon: Badge(
              isLabelVisible: session.unread > 0,
              label: Text('${session.unread > 9 ? '9+' : session.unread}'),
              child: const Icon(Icons.notifications_outlined),
            ),
          ),
          IconButton(
            tooltip: 'Murojaat',
            onPressed: () => context.go('/murojaat'),
            icon: const Icon(Icons.support_agent_outlined),
          ),
        ],
      ),
      body: Column(
        crossAxisAlignment: CrossAxisAlignment.stretch,
        children: [
          Container(
            color: session.canUse ? const Color(0xFFDCE8DF) : const Color(0xFFEFE2C4),
            padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 8),
            child: Text(
              session.canUse
                  ? 'Profil tasdiqlangan. Karta: ${session.profile?.cardNumber ?? ''}'
                  : 'Tanishish bepul. Kitob, bron va so‘rov uchun profil ochiladi.',
              style: const TextStyle(fontSize: 13),
            ),
          ),
          Expanded(child: child),
        ],
      ),
      bottomNavigationBar: NavigationBar(
        selectedIndex: _index,
        onDestinationSelected: (index) => _go(context, index),
        backgroundColor: const Color(0xFFFFFAF2),
        indicatorColor: const Color(0xFFDCE8DF),
        destinations: const [
          NavigationDestination(icon: Icon(Icons.home_outlined), selectedIcon: Icon(Icons.home), label: 'Bosh'),
          NavigationDestination(icon: Icon(Icons.menu_book_outlined), selectedIcon: Icon(Icons.menu_book), label: 'Fond'),
          NavigationDestination(icon: Icon(Icons.meeting_room_outlined), selectedIcon: Icon(Icons.meeting_room), label: 'Zallar'),
          NavigationDestination(icon: Icon(Icons.groups_outlined), selectedIcon: Icon(Icons.groups), label: 'Jamiyat'),
          NavigationDestination(icon: Icon(Icons.person_outline), selectedIcon: Icon(Icons.person), label: 'Profil'),
        ],
      ),
    );
  }
}

