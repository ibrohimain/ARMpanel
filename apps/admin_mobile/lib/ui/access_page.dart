import 'package:flutter/material.dart';

import '../data/access_store.dart';

class AccessAdminPage extends StatefulWidget {
  const AccessAdminPage({super.key});

  @override
  State<AccessAdminPage> createState() => _AccessAdminPageState();
}

class _AccessAdminPageState extends State<AccessAdminPage> {
  List<AccessRequest> items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final list = await loadAccessRequests();
    if (mounted) setState(() => items = list);
  }

  Future<void> _decide(AccessRequest item, String status) async {
    await decideAccess(item.id, status);
    await _load();
  }

  @override
  Widget build(BuildContext context) {
    final pending = items.where((e) => e.status == 'pending').toList();
    final decided = items.where((e) => e.status != 'pending').toList();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Ruxsatlar', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const Text('Bron / xarid / yuklash. Ilovada 2 ustun.'),
        const SizedBox(height: 12),
        Text('Kutilmoqda · ${pending.length}', style: const TextStyle(fontWeight: FontWeight.w700)),
        if (pending.isEmpty) const Text('Yangi so‘rov yo‘q.'),
        if (pending.isNotEmpty)
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: pending.length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              mainAxisSpacing: 8,
              crossAxisSpacing: 8,
              childAspectRatio: 0.78,
            ),
            itemBuilder: (context, index) {
              final item = pending[index];
              return Card(
                child: Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item.bookTitle, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text(actionLabel(item.action)),
                      Text('${item.userName}\n${item.cardNumber}', maxLines: 2, overflow: TextOverflow.ellipsis),
                      Text(item.detail, maxLines: 2, overflow: TextOverflow.ellipsis),
                      const Spacer(),
                      Row(
                        children: [
                          Expanded(child: FilledButton(onPressed: () => _decide(item, 'approved'), child: const Text('Ruxsat'))),
                          const SizedBox(width: 4),
                          Expanded(child: OutlinedButton(onPressed: () => _decide(item, 'rejected'), child: const Text('Rad'))),
                        ],
                      ),
                    ],
                  ),
                ),
              );
            },
          ),
        const SizedBox(height: 16),
        const Text('Tarix', style: TextStyle(fontWeight: FontWeight.w700)),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: decided.take(20).length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 1.2,
          ),
          itemBuilder: (context, index) {
            final item = decided[index];
            return Card(
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(item.bookTitle, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700)),
                    Text('${actionLabel(item.action)} · ${item.status}'),
                    Text('${item.userName} · ${item.cardNumber}', maxLines: 2, overflow: TextOverflow.ellipsis),
                  ],
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}
