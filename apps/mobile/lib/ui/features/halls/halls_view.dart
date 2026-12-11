import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../data/catalog_data.dart';
import '../../../data/seats_store.dart';
import '../../../domain/models/profile.dart';
import '../../core/widgets.dart';
import '../session/session_controller.dart';

class HallsView extends StatefulWidget {
  const HallsView({super.key});

  @override
  State<HallsView> createState() => _HallsViewState();
}

class _HallsViewState extends State<HallsView> {
  String hallId = 'elektron';
  String? selected;
  String slot = '09:00–11:00';
  int durationHours = 1;
  String day = DateTime.now().toIso8601String().substring(0, 10);
  List<HallSeat> seats = [];
  List<SeatBooking> bookings = [];
  String? message;

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final data = await loadSeats();
    if (!mounted) return;
    setState(() {
      seats = data.seats;
      bookings = data.bookings;
    });
  }

  List<HallSeat> get currentSeats => seats.where((s) => s.hallId == hallId && s.active).toList();

  HallSeat? get selectedSeat => selected == null ? null : findSeat(currentSeats, selected!);

  bool _busy(String seatId) => isSeatBusy(bookings, hallId, seatId, day, slot);

  bool _pending(String seatId) => bookings.any(
        (b) =>
            b.hallId == hallId &&
            b.seatId == seatId &&
            b.day == day &&
            b.slot == slot &&
            b.status == 'pending',
      );

  List<String> get _slots {
    if (durationHours == 2) {
      return const ['09:00–11:00', '11:00–13:00', '13:00–15:00', '15:00–17:00'];
    }
    return const ['09:00–10:00', '10:00–11:00', '11:00–12:00', '12:00–13:00', '13:00–14:00', '14:00–15:00', '15:00–16:00', '16:00–17:00'];
  }

  Future<void> _book() async {
    if (selected == null) return;
    if (!ensureAccount(context, 'Joy bron qilish uchun profil kerak.')) return;
    final profile = context.read<SessionController>().profile;
    if (profile == null) return;
    final session = context.read<SessionController>();
    final hallName = halls.firstWhere((h) => h.id == hallId).name;
    final seat = selectedSeat!;
    try {
      await bookSeatMobile(
        hallId: hallId,
        seatId: seat.id,
        userId: profile.id,
        userName: profile.fullName,
        day: day,
        slot: slot,
        durationHours: durationHours,
      );
      await session.addRequest(
        kind: RequestKind.hall,
        title: hallName,
        detail: '${seat.label} · $day · $slot · ${durationHours}s · ${seat.equipment}',
      );
      if (!mounted) return;
      setState(() => message = 'Bron so‘rovi: ${seat.label}. Profil orqali kelib tasdiqlashingiz mumkin.');
      await _load();
      if (!mounted) return;
      _showSeatSheet(seat, pending: true);
    } catch (e) {
      if (!mounted) return;
      setState(() => message = e.toString());
    }
  }

  void _showSeatSheet(HallSeat seat, {bool pending = false}) {
    final busy = _busy(seat.id);
    showModalBottomSheet<void>(
      context: context,
      backgroundColor: const Color(0xFFFFFAF2),
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (context) {
        return Padding(
          padding: const EdgeInsets.fromLTRB(20, 16, 20, 28),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(width: 40, height: 4, decoration: BoxDecoration(color: const Color(0xFFD9D0C2), borderRadius: BorderRadius.circular(99))),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(seat.label, style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
                        Text(busy ? (pending || _pending(seat.id) ? 'So‘rov holati' : 'Band') : 'Bo‘sh'),
                      ],
                    ),
                  ),
                  Image.network(seat.qrImageUrl, width: 88, height: 88),
                ],
              ),
              const SizedBox(height: 12),
              _InfoRow(icon: Icons.chair_alt_outlined, label: 'Jihoz', value: seat.equipment),
              _InfoRow(icon: Icons.place_outlined, label: 'Joylashuv', value: seat.placeNote),
              _InfoRow(icon: Icons.schedule, label: 'Muddat', value: '$durationHours soat · $slot'),
              const SizedBox(height: 8),
              Text(
                pending
                    ? 'QR kod belgilangan vaqtda faol bo‘ladi. Profil → Joylarim orqali tasdiqlang.'
                    : 'Stol/stul QR kodli. Kelganda profil orqali joyingizni tasdiqlang.',
                style: const TextStyle(color: Color(0xFF4D5B53), fontSize: 13),
              ),
            ],
          ),
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final office = halls.where((h) => h.id == 'elektron' || h.id == 'ilmiy').toList();
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 28),
      children: [
        Text('Foydalanish zallari', style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 6),
        const Text('Har bir stol/stul — 1 yoki 2 soat. Yashil bo‘sh, qizil band. QR kod va jihoz holati bilan.'),
        if (message != null) ...[
          const SizedBox(height: 10),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: const Color(0xFFE7F0EA), borderRadius: BorderRadius.circular(14)),
            child: Text(message!),
          ),
        ],
        const SizedBox(height: 14),
        SizedBox(
          height: 42,
          child: ListView(
            scrollDirection: Axis.horizontal,
            children: [
              for (final hall in office)
                Padding(
                  padding: const EdgeInsets.only(right: 8),
                  child: ChoiceChip(
                    label: Text('${hall.name} · ${hall.seats}'),
                    selected: hallId == hall.id,
                    onSelected: (_) => setState(() {
                      hallId = hall.id;
                      selected = null;
                    }),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: SegmentedButton<int>(
                segments: const [
                  ButtonSegment(value: 1, label: Text('1 soat'), icon: Icon(Icons.timer_outlined, size: 16)),
                  ButtonSegment(value: 2, label: Text('2 soat'), icon: Icon(Icons.timelapse, size: 16)),
                ],
                selected: {durationHours},
                onSelectionChanged: (v) => setState(() {
                  durationHours = v.first;
                  slot = _slots.first;
                }),
              ),
            ),
          ],
        ),
        const SizedBox(height: 12),
        Row(
          children: [
            Expanded(
              child: TextField(
                decoration: const InputDecoration(labelText: 'Kun', border: OutlineInputBorder(), isDense: true),
                controller: TextEditingController(text: day),
                onChanged: (v) => day = v,
              ),
            ),
            const SizedBox(width: 10),
            Expanded(
              child: DropdownButtonFormField<String>(
                initialValue: _slots.contains(slot) ? slot : _slots.first,
                decoration: const InputDecoration(labelText: 'Vaqt oralig‘i', border: OutlineInputBorder(), isDense: true),
                items: _slots.map((e) => DropdownMenuItem(value: e, child: Text(e, style: const TextStyle(fontSize: 13)))).toList(),
                onChanged: (v) => setState(() => slot = v ?? slot),
              ),
            ),
          ],
        ),
        const SizedBox(height: 14),
        GridView.count(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          crossAxisCount: 6,
          mainAxisSpacing: 8,
          crossAxisSpacing: 8,
          children: [
            for (final seat in currentSeats)
              Material(
                color: _busy(seat.id)
                    ? (_pending(seat.id) ? const Color(0xFFEFE2C4) : const Color(0xFFF0D4D0))
                    : selected == seat.id
                        ? const Color(0xFF1B3F34)
                        : const Color(0xFFDCE8DF),
                borderRadius: BorderRadius.circular(12),
                child: InkWell(
                  borderRadius: BorderRadius.circular(12),
                  onTap: _busy(seat.id)
                      ? () => _showSeatSheet(seat)
                      : () {
                          setState(() => selected = seat.id);
                          _showSeatSheet(seat);
                        },
                  child: Center(
                    child: Text(
                      seat.label,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w800,
                        color: selected == seat.id && !_busy(seat.id) ? Colors.white : const Color(0xFF17211C),
                      ),
                    ),
                  ),
                ),
              ),
          ],
        ),
        const SizedBox(height: 10),
        Row(
          children: [
            _Legend(color: const Color(0xFFDCE8DF), label: 'Bo‘sh'),
            const SizedBox(width: 12),
            _Legend(color: const Color(0xFFF0D4D0), label: 'Band'),
            const SizedBox(width: 12),
            _Legend(color: const Color(0xFFEFE2C4), label: 'So‘rov'),
          ],
        ),
        if (selectedSeat != null) ...[
          const SizedBox(height: 14),
          Container(
            padding: const EdgeInsets.all(14),
            decoration: BoxDecoration(
              color: const Color(0xFFFFFAF2),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: const Color(0xFFD9D0C2)),
            ),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text('Tanlangan: ${selectedSeat!.label}', style: const TextStyle(fontWeight: FontWeight.w700)),
                Text(selectedSeat!.equipment),
                Text(selectedSeat!.placeNote, style: const TextStyle(color: Color(0xFF4D5B53), fontSize: 13)),
              ],
            ),
          ),
        ],
        const SizedBox(height: 14),
        FilledButton(
          onPressed: selected == null ? null : _book,
          child: Text(selected == null ? 'Joy tanlang' : 'Bron · ${durationHours}s'),
        ),
        const SizedBox(height: 20),
        Text('Boshqa zallar', style: Theme.of(context).textTheme.titleMedium),
        for (final hall in halls.where((h) => h.id != 'elektron' && h.id != 'ilmiy'))
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(hall.name),
            subtitle: Text('${hall.floor} · ${hall.seats} o‘rin · ${hall.hours}'),
          ),
      ],
    );
  }
}

class _Legend extends StatelessWidget {
  const _Legend({required this.color, required this.label});
  final Color color;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Row(
      children: [
        Container(width: 14, height: 14, decoration: BoxDecoration(color: color, borderRadius: BorderRadius.circular(4))),
        const SizedBox(width: 6),
        Text(label, style: const TextStyle(fontSize: 12)),
      ],
    );
  }
}

class _InfoRow extends StatelessWidget {
  const _InfoRow({required this.icon, required this.label, required this.value});
  final IconData icon;
  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.only(bottom: 8),
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Icon(icon, size: 18, color: const Color(0xFF1B3F34)),
          const SizedBox(width: 8),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(label, style: const TextStyle(fontSize: 11, color: Color(0xFF4D5B53))),
                Text(value, style: const TextStyle(fontWeight: FontWeight.w600)),
              ],
            ),
          ),
        ],
      ),
    );
  }
}
