import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

const seatsKey = 'jpi-arm-hall-seats';

class HallSeat {
  HallSeat({
    required this.id,
    required this.hallId,
    required this.label,
    required this.row,
    required this.col,
    this.active = true,
    this.equipment = 'Monitor + rozetka',
    this.placeNote = '',
  });

  final String id;
  final String hallId;
  String label;
  final int row;
  final int col;
  bool active;
  String equipment;
  String placeNote;

  String get qrPayload => 'ARM-SEAT:$id';

  String get qrImageUrl {
    final data = Uri.encodeComponent(qrPayload);
    return 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&margin=8&data=$data';
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'hallId': hallId,
        'label': label,
        'row': row,
        'col': col,
        'active': active,
        'equipment': equipment,
        'placeNote': placeNote,
      };

  factory HallSeat.fromJson(Map<String, dynamic> json) => HallSeat(
        id: json['id'] as String? ?? '',
        hallId: json['hallId'] as String? ?? '',
        label: json['label'] as String? ?? '',
        row: json['row'] as int? ?? 1,
        col: json['col'] as int? ?? 1,
        active: json['active'] != false,
        equipment: json['equipment'] as String? ?? 'Monitor + rozetka',
        placeNote: json['placeNote'] as String? ?? '',
      );
}

class SeatBooking {
  SeatBooking({
    required this.id,
    required this.hallId,
    required this.seatId,
    required this.userId,
    required this.userName,
    required this.day,
    required this.slot,
    required this.createdAt,
    this.status = 'pending',
    this.durationHours = 1,
    this.userConfirmed = false,
  });

  final String id;
  final String hallId;
  final String seatId;
  final String userId;
  final String userName;
  final String day;
  final String slot;
  final String createdAt;
  String status;
  int durationHours;
  bool userConfirmed;

  Map<String, dynamic> toJson() => {
        'id': id,
        'hallId': hallId,
        'seatId': seatId,
        'userId': userId,
        'userName': userName,
        'day': day,
        'slot': slot,
        'createdAt': createdAt,
        'status': status,
        'durationHours': durationHours,
        'userConfirmed': userConfirmed,
      };

  factory SeatBooking.fromJson(Map<String, dynamic> json) => SeatBooking(
        id: json['id'] as String? ?? '',
        hallId: json['hallId'] as String? ?? '',
        seatId: json['seatId'] as String? ?? '',
        userId: json['userId'] as String? ?? '',
        userName: json['userName'] as String? ?? '',
        day: json['day'] as String? ?? '',
        slot: json['slot'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        status: json['status'] as String? ?? 'approved',
        durationHours: json['durationHours'] as int? ?? 1,
        userConfirmed: json['userConfirmed'] == true,
      );
}

List<HallSeat> _seed() {
  final seats = <HallSeat>[];
  void add(String hallId, int count, String prefix, String zone) {
    for (var i = 0; i < count; i++) {
      final n = i + 1;
      seats.add(HallSeat(
        id: '$hallId-s$n',
        hallId: hallId,
        label: '$prefix${n.toString().padLeft(2, '0')}',
        row: i ~/ 6 + 1,
        col: i % 6 + 1,
        equipment: n % 3 == 0
            ? 'PC + monitor + quvvat'
            : n % 2 == 0
                ? 'Noutbuk stoli · rozetka · lampa'
                : 'Monitor · klaviatura · rozetka',
        placeNote: '$zone · qator ${i ~/ 6 + 1} · o‘rin ${i % 6 + 1}',
      ));
    }
  }

  add('elektron', 18, 'E', 'Elektron zal');
  add('ilmiy', 30, 'I', 'Ilmiy zal');
  return seats;
}

Future<({List<HallSeat> seats, List<SeatBooking> bookings})> loadSeats() async {
  final prefs = await SharedPreferences.getInstance();
  final raw = prefs.getString(seatsKey);
  if (raw == null || raw.isEmpty) {
    final seats = _seed();
    await prefs.setString(seatsKey, jsonEncode({'seats': seats.map((e) => e.toJson()).toList(), 'bookings': []}));
    return (seats: seats, bookings: <SeatBooking>[]);
  }
  try {
    final json = jsonDecode(raw) as Map<String, dynamic>;
    final seats = (json['seats'] as List? ?? [])
        .whereType<Map>()
        .map((e) => HallSeat.fromJson(Map<String, dynamic>.from(e)))
        .toList();
    final bookings = (json['bookings'] as List? ?? [])
        .whereType<Map>()
        .map((e) => SeatBooking.fromJson(Map<String, dynamic>.from(e)))
        .toList();
    // Enrich legacy seats without equipment
    final enriched = (seats.isEmpty ? _seed() : seats).map((s) {
      if (s.equipment.isEmpty || s.placeNote.isEmpty) {
        final seeded = _seed().where((x) => x.id == s.id).toList();
        if (seeded.isNotEmpty) {
          return HallSeat(
            id: s.id,
            hallId: s.hallId,
            label: s.label,
            row: s.row,
            col: s.col,
            active: s.active,
            equipment: seeded.first.equipment,
            placeNote: seeded.first.placeNote,
          );
        }
      }
      return s;
    }).toList();
    return (seats: enriched, bookings: bookings);
  } catch (_) {
    return (seats: _seed(), bookings: <SeatBooking>[]);
  }
}

Future<void> saveSeats(List<HallSeat> seats, List<SeatBooking> bookings) async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString(
    seatsKey,
    jsonEncode({
      'seats': seats.map((e) => e.toJson()).toList(),
      'bookings': bookings.map((e) => e.toJson()).toList(),
    }),
  );
}

bool isSeatBusy(List<SeatBooking> bookings, String hallId, String seatId, String day, String slot) {
  return bookings.any(
    (b) =>
        b.hallId == hallId &&
        b.seatId == seatId &&
        b.day == day &&
        b.slot == slot &&
        (b.status == 'approved' || b.status == 'pending'),
  );
}

Future<void> bookSeatMobile({
  required String hallId,
  required String seatId,
  required String userId,
  required String userName,
  required String day,
  required String slot,
  int durationHours = 1,
}) async {
  final data = await loadSeats();
  if (isSeatBusy(data.bookings, hallId, seatId, day, slot)) {
    throw Exception('Bu joy band yoki so‘rov yuborilgan');
  }
  final next = [
    SeatBooking(
      id: 'sb-${DateTime.now().microsecondsSinceEpoch}',
      hallId: hallId,
      seatId: seatId,
      userId: userId,
      userName: userName,
      day: day,
      slot: slot,
      createdAt: DateTime.now().toIso8601String(),
      status: 'pending',
      durationHours: durationHours.clamp(1, 2),
      userConfirmed: false,
    ),
    ...data.bookings,
  ];
  await saveSeats(data.seats, next);
}

Future<List<SeatBooking>> bookingsForUser(String userId) async {
  final data = await loadSeats();
  return data.bookings.where((b) => b.userId == userId).toList()
    ..sort((a, b) => b.createdAt.compareTo(a.createdAt));
}

Future<void> confirmSeatBooking(String bookingId) async {
  final data = await loadSeats();
  final next = data.bookings.map((b) {
    if (b.id != bookingId) return b;
    return SeatBooking(
      id: b.id,
      hallId: b.hallId,
      seatId: b.seatId,
      userId: b.userId,
      userName: b.userName,
      day: b.day,
      slot: b.slot,
      createdAt: b.createdAt,
      status: b.status == 'pending' ? 'approved' : b.status,
      durationHours: b.durationHours,
      userConfirmed: true,
    );
  }).toList();
  await saveSeats(data.seats, next);
}

HallSeat? findSeat(List<HallSeat> seats, String seatId) {
  for (final s in seats) {
    if (s.id == seatId) return s;
  }
  return null;
}
