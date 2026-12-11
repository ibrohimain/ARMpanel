import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../data/access_store.dart';
import '../data/activity_store.dart';
import '../data/admin_store.dart';
import '../data/seats_store.dart';

class DashboardPage extends StatefulWidget {
  const DashboardPage({super.key});

  @override
  State<DashboardPage> createState() => _DashboardPageState();
}

class _DashboardPageState extends State<DashboardPage> {
  List<AccessRequest> access = [];
  List<SeatBooking> seatPending = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final a = await loadAccessRequests();
    final s = await pendingSeatBookings();
    if (!mounted) return;
    setState(() {
      access = a.where((e) => e.status == 'pending').toList();
      seatPending = s;
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    final todayRequests = store.state.requests.where((r) => store.isToday(r.createdAt)).toList();
    final openThreads = store.state.threads.where((t) => t.status != 'closed').length;
    final pendingPosts = store.state.posts.where((p) => p.status == 'pending').length;
    final freeSeats = store.state.halls.fold<int>(0, (sum, h) => sum + (h.seats - h.occupied).clamp(0, h.seats));
    final visits = todayVisits().length;
    final inside = currentlyInside().length;
    final userMessages = store.state.messages.where((m) => m.from == 'user').toList().reversed.take(8).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Bosh sahifa', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const Text('Bugungi bron/xarid so‘rovlari va foydalanuvchi xabarlari.'),
        const SizedBox(height: 12),
        Wrap(
          spacing: 8,
          runSpacing: 8,
          children: [
            _Stat('Jami userlar', '${store.state.users.length}'),
            _Stat('Bugungi so‘rov', '${access.length + todayRequests.length + seatPending.length}'),
            _Stat('Ochiq suhbat', '$openThreads'),
            _Stat('Tekshiruv post', '$pendingPosts'),
            _Stat('Fond', '${store.state.books.where((b) => b.published).length}'),
            _Stat('Bo‘sh o‘rin', '$freeSeats'),
            _Stat('Bugungi tashrif', '$visits'),
            _Stat('Hozir zalda', '$inside'),
          ],
        ),
        const SizedBox(height: 16),
        FilledButton.icon(
          onPressed: () => context.go('/skaner'),
          icon: const Icon(Icons.qr_code_scanner),
          label: const Text('Kartani skanerlash'),
        ),
        const SizedBox(height: 16),
        Row(
          children: [
            Text('Bugungi so‘rovlar', style: Theme.of(context).textTheme.titleMedium),
            const Spacer(),
            TextButton(onPressed: () => context.go('/ruxsatlar'), child: const Text('Ruxsatlar')),
          ],
        ),
        if (access.isEmpty && todayRequests.isEmpty && seatPending.isEmpty) const Text('Bugun yangi so‘rov yo‘q.'),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 2,
          mainAxisSpacing: 8,
          crossAxisSpacing: 8,
          childAspectRatio: 1.35,
          children: [
            for (final item in access.take(8))
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item.bookTitle, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('${actionLabel(item.action)} · ${item.userName}', maxLines: 2, overflow: TextOverflow.ellipsis),
                    ],
                  ),
                ),
              ),
            for (final item in seatPending.take(4))
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      const Text('Joy bron', style: TextStyle(fontWeight: FontWeight.w700)),
                      Text('${item.hallId} · ${item.seatId} · ${item.userName}', maxLines: 2, overflow: TextOverflow.ellipsis),
                    ],
                  ),
                ),
              ),
            for (final item in todayRequests.take(4))
              Card(
                child: Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('${item.userName} · ${item.kind}', maxLines: 2, overflow: TextOverflow.ellipsis),
                    ],
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 12),
        Text('Kelgan xabarlar', style: Theme.of(context).textTheme.titleMedium),
        for (final msg in userMessages)
          Builder(
            builder: (context) {
              String? userId;
              for (final t in store.state.threads) {
                if (t.id == msg.threadId) userId = t.userId;
              }
              String name = 'Foydalanuvchi';
              if (userId != null) {
                for (final u in store.state.users) {
                  if (u.id == userId) name = u.fullName;
                }
              }
              return ListTile(
                contentPadding: EdgeInsets.zero,
                title: Text(name),
                subtitle: Text(msg.text),
                onTap: userId == null ? null : () => context.go('/foydalanuvchilar/$userId/chat'),
              );
            },
          ),
        Text('Tekshirish kerak', style: Theme.of(context).textTheme.titleMedium),
        for (final post in store.state.posts.where((p) => p.status == 'pending').take(5))
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(post.title),
            subtitle: Text(post.authorName.isEmpty ? 'Muallif kiritilmagan' : post.authorName),
            onTap: () => context.go('/postlar'),
          ),
      ],
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat(this.label, this.value);
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 150,
      padding: const EdgeInsets.all(12),
      decoration: BoxDecoration(color: const Color(0xFF1B3F34), borderRadius: BorderRadius.circular(12)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(value, style: const TextStyle(color: Colors.white, fontSize: 20, fontWeight: FontWeight.w700)),
          Text(label, style: const TextStyle(color: Color(0xCCF6F1E6), fontSize: 12)),
        ],
      ),
    );
  }
}
