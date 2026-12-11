import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:google_fonts/google_fonts.dart';

import 'ui/access_page.dart';
import 'ui/contact_page.dart';
import 'ui/dashboard_page.dart';
import 'ui/fond_page.dart';
import 'ui/halls_page.dart';
import 'ui/inventory_page.dart';
import 'ui/more_page.dart';
import 'ui/news_page.dart';
import 'ui/posts_page.dart';
import 'ui/scan_page.dart';
import 'ui/shell.dart';
import 'ui/user_chat_page.dart';
import 'ui/user_detail_page.dart';
import 'ui/users_page.dart';

class AdminApp extends StatelessWidget {
  const AdminApp({super.key});

  @override
  Widget build(BuildContext context) {
    final router = GoRouter(
      initialLocation: '/',
      routes: [
        ShellRoute(
          builder: (context, state, child) => AdminShell(location: state.uri.path, child: child),
          routes: [
            GoRoute(path: '/', builder: (context, state) => const DashboardPage()),
            GoRoute(path: '/skaner', builder: (context, state) => const ScanPage()),
            GoRoute(path: '/foydalanuvchilar', builder: (context, state) => const UsersPage()),
            GoRoute(
              path: '/foydalanuvchilar/:userId',
              builder: (context, state) => UserDetailPage(userId: state.pathParameters['userId'] ?? ''),
              routes: [
                GoRoute(
                  path: 'chat',
                  builder: (context, state) => UserChatPage(userId: state.pathParameters['userId'] ?? ''),
                ),
              ],
            ),
            GoRoute(path: '/fond', builder: (context, state) => const FondPage()),
            GoRoute(path: '/yana', builder: (context, state) => const MorePage()),
            GoRoute(path: '/inventar', builder: (context, state) => const InventoryPage()),
            GoRoute(path: '/postlar', builder: (context, state) => const PostsPage()),
            GoRoute(path: '/zallar', builder: (context, state) => const HallsPage()),
            GoRoute(path: '/yangiliklar', builder: (context, state) => const NewsAdminPage()),
            GoRoute(path: '/murojaatlar', builder: (context, state) => const ContactAdminPage()),
            GoRoute(path: '/ruxsatlar', builder: (context, state) => const AccessAdminPage()),
          ],
        ),
      ],
    );

    return MaterialApp.router(
      title: 'ARM Superadmin',
      theme: ThemeData(
        colorScheme: ColorScheme.fromSeed(seedColor: const Color(0xFF1B3F34), surface: const Color(0xFFF3ECDF)),
        textTheme: GoogleFonts.sourceSans3TextTheme(),
        useMaterial3: true,
      ),
      routerConfig: router,
    );
  }
}
