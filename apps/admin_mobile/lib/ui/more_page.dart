import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

class MorePage extends StatelessWidget {
  const MorePage({super.key});

  @override
  Widget build(BuildContext context) {
    final items = [
      ('/inventar', Icons.qr_code_2, 'Inventar', 'Polka/stol/javon + resurs QR (Superadmin)'),
      ('/postlar', Icons.article_outlined, 'Postlar', 'Tekshiruv postlari'),
      ('/zallar', Icons.meeting_room_outlined, 'Zallar', 'O‘rin va e’lonlar'),
      ('/yangiliklar', Icons.newspaper_outlined, 'Yangiliklar', 'Tizim xabarlari'),
      ('/murojaatlar', Icons.support_agent_outlined, 'Murojaatlar', 'Chat va so‘rovlar'),
      ('/ruxsatlar', Icons.verified_user_outlined, 'Ruxsatlar', 'Bron / xarid / yuklash tasdiqi'),
    ];
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Yana', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 8),
        const Text('Inventar katalogi faqat Superadmin ishiga mo‘ljallangan.'),
        const SizedBox(height: 12),
        for (final item in items)
          Card(
            child: ListTile(
              leading: Icon(item.$2),
              title: Text(item.$3),
              subtitle: Text(item.$4),
              trailing: const Icon(Icons.chevron_right),
              onTap: () => context.go(item.$1),
            ),
          ),
      ],
    );
  }
}
