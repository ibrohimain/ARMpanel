import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../data/activity_store.dart';
import '../data/admin_store.dart';
import '../data/models.dart';

class UserDetailPage extends StatelessWidget {
  const UserDetailPage({required this.userId, super.key});

  final String userId;

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    AdminUser? user;
    for (final item in store.state.users) {
      if (item.id == userId) user = item;
    }
    if (user == null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Foydalanuvchi topilmadi'),
            TextButton(onPressed: () => context.go('/foydalanuvchilar'), child: const Text('Orqaga')),
          ],
        ),
      );
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            IconButton(onPressed: () => context.go('/foydalanuvchilar'), icon: const Icon(Icons.arrow_back)),
            Expanded(
              child: Text(user.fullName, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
            ),
          ],
        ),
        Text('${user.cardNumber} · ${user.roleLabel} · ${scoreForUser(user.id)} ball'),
        const SizedBox(height: 8),
        Text('${user.phone} · ${user.email}'),
        Text(user.telegram),
        Text('${user.region}, ${user.district}'),
        Text(user.occupation),
        Text(user.blocked ? 'Bloklangan' : 'Faol'),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          children: [
            FilledButton(
              onPressed: () => context.go('/foydalanuvchilar/${user!.id}/chat'),
              child: const Text('Xabarlar chat'),
            ),
            OutlinedButton(
              onPressed: () {
                user!.blocked = !user.blocked;
                store.updateUser(user);
              },
              child: Text(user.blocked ? 'Blokdan chiqarish' : 'Bloklash'),
            ),
          ],
        ),
        const SizedBox(height: 16),
        Text('Karta tarixi', style: Theme.of(context).textTheme.titleMedium),
        for (final h in store.historyFor(user).take(12))
          ListTile(contentPadding: EdgeInsets.zero, title: Text(h.title), subtitle: Text(h.detail)),
      ],
    );
  }
}
