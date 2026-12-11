import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../data/seats_store.dart';
import '../session/session_controller.dart';

class ProfileSettingsView extends StatefulWidget {
  const ProfileSettingsView({super.key});

  @override
  State<ProfileSettingsView> createState() => _ProfileSettingsViewState();
}

class _ProfileSettingsViewState extends State<ProfileSettingsView> {
  List<SeatBooking> mySeats = [];
  List<HallSeat> seats = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final profile = context.read<SessionController>().profile;
    if (profile == null) return;
    final data = await loadSeats();
    final mine = await bookingsForUser(profile.id);
    if (!mounted) return;
    setState(() {
      seats = data.seats;
      mySeats = mine;
    });
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    final profile = session.profile;
    if (profile == null) {
      return Scaffold(
        appBar: AppBar(
          title: const Text('Sozlamalar'),
          leading: IconButton(
            tooltip: 'Ortga',
            icon: const Icon(Icons.arrow_back),
            onPressed: () => context.canPop() ? context.pop() : context.go('/profil'),
          ),
        ),
        body: Center(child: FilledButton(onPressed: () => context.push('/royxat'), child: const Text('Profil ochish'))),
      );
    }

    return Scaffold(
      appBar: AppBar(
        title: const Text('Shaxsiy ma’lumotlar'),
        backgroundColor: const Color(0xFF1B3F34),
        foregroundColor: const Color(0xFFFFFAF2),
        leading: IconButton(
          tooltip: 'Ortga',
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.canPop() ? context.pop() : context.go('/profil'),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          _Section(
            title: 'Profil',
            children: [
              ListTile(
                leading: const Icon(Icons.edit_outlined),
                title: const Text('Profilni tahrirlash'),
                subtitle: const Text('Ism, aloqa, yuz tasdiqi'),
                onTap: () => context.push('/royxat?tahrir=1'),
              ),
              const ListTile(
                leading: Icon(Icons.lock_outline),
                title: Text('Parol / kirish'),
                subtitle: Text('Tez orada — FaceID + kartani yangilash'),
              ),
            ],
          ),
          _Section(
            title: 'Kontent',
            children: [
              ListTile(
                leading: const Icon(Icons.add_box_outlined),
                title: const Text('Yangi post / e’lon'),
                subtitle: const Text('Matn, rasm, yangilik, xabar'),
                onTap: () => context.push('/profil/yangi-post'),
              ),
              ListTile(
                leading: const Icon(Icons.dynamic_feed_outlined),
                title: const Text('Post statuslari'),
                subtitle: const Text('Tekshiruvda / nashr / rad'),
                onTap: () => context.push('/profil'),
              ),
            ],
          ),
          _Section(
            title: 'Xabarlar va buyurtmalar',
            children: [
              ListTile(
                leading: const Icon(Icons.chat_bubble_outline),
                title: const Text('Xabarlar'),
                onTap: () => context.push('/hamjamiyat'),
              ),
              ListTile(
                leading: const Icon(Icons.receipt_long_outlined),
                title: const Text('So‘rovlar / buyurtmalar'),
                subtitle: Text('${session.requests.length} ta yozuv'),
                onTap: () {},
              ),
              for (final item in session.requests.take(5))
                ListTile(
                  dense: true,
                  title: Text(item.title),
                  subtitle: Text('${item.kind.name} · ${item.detail}'),
                ),
            ],
          ),
          _Section(
            title: 'Joylarim (zallar)',
            children: [
              if (mySeats.isEmpty)
                const ListTile(title: Text('Hali bron yo‘q'), subtitle: Text('Zallar sahifasidan joy band qiling')),
              for (final b in mySeats.take(8))
                ListTile(
                  leading: Icon(
                    b.userConfirmed ? Icons.verified : Icons.event_seat_outlined,
                    color: b.status == 'approved' ? const Color(0xFF1B3F34) : const Color(0xFF8D6418),
                  ),
                  title: Text('${findSeat(seats, b.seatId)?.label ?? b.seatId} · ${b.durationHours}s'),
                  subtitle: Text('${b.day} · ${b.slot} · ${b.status}${b.userConfirmed ? " · tasdiqlangan" : ""}'),
                  trailing: b.userConfirmed
                      ? null
                      : TextButton(
                          onPressed: () async {
                            await confirmSeatBooking(b.id);
                            await _load();
                            if (!context.mounted) return;
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(content: Text('Joy tasdiqlandi. QR endi faol.')),
                            );
                          },
                          child: const Text('Tasdiq'),
                        ),
                  onTap: () {
                    final seat = findSeat(seats, b.seatId);
                    if (seat == null) return;
                    showDialog<void>(
                      context: context,
                      builder: (context) => AlertDialog(
                        title: Text(seat.label),
                        content: Column(
                          mainAxisSize: MainAxisSize.min,
                          children: [
                            Image.network(seat.qrImageUrl, width: 160, height: 160),
                            const SizedBox(height: 8),
                            Text(seat.equipment),
                            Text(seat.placeNote),
                          ],
                        ),
                        actions: [TextButton(onPressed: () => Navigator.pop(context), child: const Text('Yopish'))],
                      ),
                    );
                  },
                ),
            ],
          ),
          const SizedBox(height: 8),
          OutlinedButton(
            onPressed: () async {
              await session.signOut();
              if (context.mounted) context.go('/');
            },
            child: const Text('Profildan chiqish'),
          ),
          const SizedBox(height: 20),
          const Text(
            'Keyinchalik: bildirishnoma sozlamalari, til, maxfiylik va yangi funksiyalar shu yerda kengayadi.',
            style: TextStyle(fontSize: 12, color: Color(0xFF4D5B53)),
          ),
        ],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.children});
  final String title;
  final List<Widget> children;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
          const SizedBox(height: 6),
          Card(
            color: const Color(0xFFFFFAF2),
            clipBehavior: Clip.antiAlias,
            child: Column(children: children),
          ),
        ],
      ),
    );
  }
}
