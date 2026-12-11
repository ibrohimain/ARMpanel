import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import 'ui/core/shell.dart';
import 'ui/core/theme.dart';
import 'ui/features/contact/contact_view.dart';
import 'ui/features/halls/halls_view.dart';
import 'ui/features/home/home_view.dart';
import 'ui/features/library/book_view.dart';
import 'ui/features/library/library_view.dart';
import 'ui/features/news/news_view.dart';
import 'ui/features/profile/create_post_view.dart';
import 'ui/features/profile/profile_settings_view.dart';
import 'ui/features/profile/profile_view.dart';
import 'ui/features/profile/register_view.dart';
import 'ui/features/science/science_view.dart';
import 'ui/features/session/session_controller.dart';
import 'ui/features/social/community_view.dart';

class ArmApp extends StatefulWidget {
  const ArmApp({super.key});

  @override
  State<ArmApp> createState() => _ArmAppState();
}

class _ArmAppState extends State<ArmApp> {
  GoRouter? _router;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_router != null) return;
    final session = context.read<SessionController>();
    _router = GoRouter(
      refreshListenable: session,
      redirect: (context, state) {
        final path = state.uri.path;
        final locked = path.endsWith('/oqish') || path.endsWith('/xarid');
        if (locked && !session.canUse) return '/royxat';
        return null;
      },
      routes: [
        ShellRoute(
          builder: (context, state, child) => AppShell(location: state.uri.path, child: child),
          routes: [
            GoRoute(path: '/', builder: (context, state) => const HomeView()),
            GoRoute(
              path: '/kutubxona',
              builder: (context, state) => LibraryView(initialQuery: state.uri.queryParameters['q'] ?? ''),
              routes: [
                GoRoute(
                  path: ':id',
                  builder: (context, state) => BookView(id: state.pathParameters['id']!),
                  routes: [
                    GoRoute(path: 'oqish', builder: (context, state) => ReaderView(id: state.pathParameters['id']!)),
                    GoRoute(path: 'xarid', builder: (context, state) => PurchaseView(id: state.pathParameters['id']!)),
                  ],
                ),
              ],
            ),
            GoRoute(path: '/zallar', builder: (context, state) => const HallsView()),
            GoRoute(path: '/ilmiy', builder: (context, state) => const ScienceView()),
            GoRoute(path: '/murojaat', builder: (context, state) => const ContactView()),
            GoRoute(
              path: '/yangiliklar',
              builder: (context, state) => const NewsView(),
              routes: [
                GoRoute(path: ':id', builder: (context, state) => ArticleView(id: state.pathParameters['id']!)),
              ],
            ),
            GoRoute(
              path: '/profil',
              builder: (context, state) => const ProfileView(),
              routes: [
                GoRoute(path: 'sozlamalar', builder: (context, state) => const ProfileSettingsView()),
                GoRoute(path: 'yangi-post', builder: (context, state) => const CreatePostView()),
              ],
            ),
            GoRoute(path: '/hamjamiyat', builder: (context, state) => const CommunityView()),
            GoRoute(path: '/jamiyat', builder: (context, state) => const CommunityView()),
            GoRoute(path: '/bildirishnomalar', builder: (context, state) => const NotificationsView()),
            GoRoute(
              path: '/foydalanuvchi/:id',
              builder: (context, state) => PublicMemberView(id: state.pathParameters['id']!),
            ),
            GoRoute(
              path: '/xabar/:id',
              builder: (context, state) => DmView(id: state.pathParameters['id']!),
            ),
            GoRoute(
              path: '/karta/:id',
              builder: (context, state) => CardView(id: state.pathParameters['id']!),
            ),
            GoRoute(
              path: '/royxat',
              builder: (context, state) => RegisterView(
                returnTo: state.extra is String ? state.extra as String : null,
                editing: state.uri.queryParameters['tahrir'] == '1',
              ),
            ),
          ],
        ),
      ],
    );
  }

  @override
  Widget build(BuildContext context) {
    return MaterialApp.router(
      title: 'JPI ARM',
      theme: armTheme(),
      routerConfig: _router!,
    );
  }
}
