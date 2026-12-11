import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';
import '../data/models.dart';
import '../data/seats_store.dart';

class HallsPage extends StatefulWidget {
  const HallsPage({super.key});

  @override
  State<HallsPage> createState() => _HallsPageState();
}

class _HallsPageState extends State<HallsPage> {
  AdminHall? draft;
  String hallId = 'elektron';
  String day = DateTime.now().toIso8601String().substring(0, 10);
  String slot = '09:00–12:00';
  List<HallSeat> seats = [];
  List<SeatBooking> bookings = [];
  List<SeatBooking> pending = [];

  @override
  void initState() {
    super.initState();
    _loadSeats();
  }

  Future<void> _loadSeats() async {
    final data = await loadSeats();
    final wait = await pendingSeatBookings();
    if (!mounted) return;
    setState(() {
      seats = data.seats;
      bookings = data.bookings;
      pending = wait;
    });
  }

  void _edit(AdminHall hall) => setState(() => draft = AdminHall.fromJson(hall.toJson()));

  void _create() {
    setState(() {
      draft = AdminHall(
        id: 'hall-${DateTime.now().microsecondsSinceEpoch}',
        name: '',
        floor: '1-qavat',
        seats: 20,
        occupied: 0,
        hours: '09:00–18:00',
        note: '',
        announcement: '',
        open: true,
      );
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    final mapSeats = seats.where((s) => s.hallId == hallId && s.active).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(child: Text('Zallar', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700))),
            FilledButton(onPressed: _create, child: const Text('Qo‘shish')),
          ],
        ),
        const Text('Raqamlangan joylar. Yashil — bo‘sh, qizil — band. Bronni tasdiqlang.'),
        const SizedBox(height: 12),
        Text('Joy bron so‘rovlari · ${pending.length}', style: const TextStyle(fontWeight: FontWeight.w700)),
        if (pending.isEmpty) const Text('Kutilayotgan bron yo‘q.'),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: pending.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 1.05,
          ),
          itemBuilder: (context, index) {
            final item = pending[index];
            return Card(
              child: Padding(
                padding: const EdgeInsets.all(10),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text('${item.hallId} · ${item.seatId}', style: const TextStyle(fontWeight: FontWeight.w700)),
                    Text('${item.userName}\n${item.day} · ${item.slot}'),
                    const Spacer(),
                    Row(
                      children: [
                        Expanded(
                          child: FilledButton(
                            onPressed: () async {
                              await decideSeatBooking(item.id, 'approved');
                              await _loadSeats();
                            },
                            child: const Text('OK'),
                          ),
                        ),
                        const SizedBox(width: 4),
                        Expanded(
                          child: OutlinedButton(
                            onPressed: () async {
                              await decideSeatBooking(item.id, 'rejected');
                              await _loadSeats();
                            },
                            child: const Text('Rad'),
                          ),
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            );
          },
        ),
        if (draft != null) ...[
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  TextField(decoration: const InputDecoration(labelText: 'Nomi'), controller: TextEditingController(text: draft!.name), onChanged: (v) => draft!.name = v),
                  TextField(decoration: const InputDecoration(labelText: 'Qavat'), controller: TextEditingController(text: draft!.floor), onChanged: (v) => draft!.floor = v),
                  TextField(decoration: const InputDecoration(labelText: 'Sig‘im'), keyboardType: TextInputType.number, controller: TextEditingController(text: '${draft!.seats}'), onChanged: (v) => draft!.seats = int.tryParse(v) ?? draft!.seats),
                  TextField(decoration: const InputDecoration(labelText: 'Band'), keyboardType: TextInputType.number, controller: TextEditingController(text: '${draft!.occupied}'), onChanged: (v) => draft!.occupied = int.tryParse(v) ?? draft!.occupied),
                  TextField(decoration: const InputDecoration(labelText: 'E’lon'), controller: TextEditingController(text: draft!.announcement), onChanged: (v) => draft!.announcement = v, maxLines: 2),
                  SwitchListTile(contentPadding: EdgeInsets.zero, title: const Text('Ochiq'), value: draft!.open, onChanged: (v) => setState(() => draft!.open = v)),
                  Row(
                    children: [
                      FilledButton(
                        onPressed: () {
                          if (draft!.name.trim().isEmpty) return;
                          store.upsertHall(draft!);
                          setState(() => draft = null);
                        },
                        child: const Text('Saqlash'),
                      ),
                      const SizedBox(width: 8),
                      OutlinedButton(onPressed: () => setState(() => draft = null), child: const Text('Bekor')),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
        const SizedBox(height: 12),
        for (final hall in store.state.halls)
          Card(
            child: ListTile(
              title: Text(hall.name),
              subtitle: Text('${hall.floor} · ${hall.occupied}/${hall.seats} · ${hall.open ? "ochiq" : "yopiq"}'),
              trailing: Wrap(
                children: [
                  IconButton(onPressed: () => _edit(hall), icon: const Icon(Icons.edit)),
                  IconButton(onPressed: () => store.removeHall(hall.id), icon: const Icon(Icons.delete_outline)),
                ],
              ),
            ),
          ),
        const SizedBox(height: 12),
        Text('Joy sxemasi', style: Theme.of(context).textTheme.titleMedium),
        Wrap(
          spacing: 8,
          children: [
            ChoiceChip(label: const Text('Elektron'), selected: hallId == 'elektron', onSelected: (_) => setState(() => hallId = 'elektron')),
            ChoiceChip(label: const Text('Ilmiy'), selected: hallId == 'ilmiy', onSelected: (_) => setState(() => hallId = 'ilmiy')),
          ],
        ),
        DropdownButtonFormField<String>(
          initialValue: slot,
          decoration: const InputDecoration(labelText: 'Vaqt'),
          items: const ['09:00–12:00', '12:00–15:00', '15:00–18:00']
              .map((e) => DropdownMenuItem(value: e, child: Text(e)))
              .toList(),
          onChanged: (v) => setState(() => slot = v ?? slot),
        ),
        const SizedBox(height: 8),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 6,
          mainAxisSpacing: 6,
          crossAxisSpacing: 6,
          children: [
            for (final seat in mapSeats)
              Container(
                alignment: Alignment.center,
                decoration: BoxDecoration(
                  color: isSeatBooked(bookings, hallId, seat.id, day, slot)
                      ? const Color(0xFFF0D4D0)
                      : isSeatPending(bookings, hallId, seat.id, day, slot)
                          ? const Color(0xFFEFE2C4)
                          : const Color(0xFFDCE8DF),
                  borderRadius: BorderRadius.circular(8),
                  border: Border.all(color: const Color(0xFFD7CBB7)),
                ),
                child: Text(seat.label, style: const TextStyle(fontSize: 10, fontWeight: FontWeight.w700)),
              ),
          ],
        ),
        const SizedBox(height: 8),
        const Text('Yashil — bo‘sh · Qizil — band · Sariq — so‘rov'),
      ],
    );
  }
}
