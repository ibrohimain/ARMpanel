import 'dart:convert';

import 'kv_store.dart';

const seatsKey = 'jpi-arm-hall-seats';

class HallSeat {
  HallSeat({
    required this.id,
    required this.hallId,
    required this.label,
    required this.row,
    required this.col,
    this.active = true,
  });

  final String id;
  final String hallId;
  String label;
  final int row;
  final int col;
  bool active;

  Map<String, dynamic> toJson() => {
        'id': id,
        'hallId': hallId,
        'label': label,
        'row': row,
        'col': col,
        'active': active,
      };

  factory HallSeat.fromJson(Map<String, dynamic> json) => HallSeat(
        id: json['id'] as String? ?? '',
        hallId: json['hallId'] as String? ?? '',
        label: json['label'] as String? ?? '',
        row: json['row'] as int? ?? 1,
        col: json['col'] as int? ?? 1,
        active: json['active'] != false,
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
      );
}

List<HallSeat> _seed() {
  final seats = <HallSeat>[];
  void add(String hallId, int count, String prefix) {
    for (var i = 0; i < count; i++) {
      seats.add(HallSeat(
        id: '$hallId-s${i + 1}',
        hallId: hallId,
        label: '$prefix${(i + 1).toString().padLeft(2, '0')}',
        row: i ~/ 6 + 1,
        col: i % 6 + 1,
      ));
    }
  }

  add('elektron', 18, 'E');
  add('ilmiy', 30, 'I');
  return seats;
}

Future<({List<HallSeat> seats, List<SeatBooking> bookings})> loadSeats() async {
  await ensureKv();
  final raw = kvGet(seatsKey);
  if (raw == null || raw.isEmpty) {
    final seats = _seed();
    kvSet(seatsKey, jsonEncode({'seats': seats.map((e) => e.toJson()).toList(), 'bookings': []}));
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
    return (seats: seats.isEmpty ? _seed() : seats, bookings: bookings);
  } catch (_) {
    return (seats: _seed(), bookings: <SeatBooking>[]);
  }
}

Future<void> saveSeats(List<HallSeat> seats, List<SeatBooking> bookings) async {
  await ensureKv();
  kvSet(
    seatsKey,
    jsonEncode({
      'seats': seats.map((e) => e.toJson()).toList(),
      'bookings': bookings.map((e) => e.toJson()).toList(),
    }),
  );
}

Future<List<SeatBooking>> pendingSeatBookings() async {
  final data = await loadSeats();
  return data.bookings.where((b) => b.status == 'pending').toList();
}

Future<void> decideSeatBooking(String id, String status) async {
  final data = await loadSeats();
  final next = data.bookings
      .map((b) => b.id == id
          ? SeatBooking(
              id: b.id,
              hallId: b.hallId,
              seatId: b.seatId,
              userId: b.userId,
              userName: b.userName,
              day: b.day,
              slot: b.slot,
              createdAt: b.createdAt,
              status: status,
            )
          : b)
      .toList();
  await saveSeats(data.seats, next);
}

bool isSeatBooked(List<SeatBooking> bookings, String hallId, String seatId, String day, String slot) {
  return bookings.any(
    (b) => b.hallId == hallId && b.seatId == seatId && b.day == day && b.slot == slot && b.status == 'approved',
  );
}

bool isSeatPending(List<SeatBooking> bookings, String hallId, String seatId, String day, String slot) {
  return bookings.any(
    (b) => b.hallId == hallId && b.seatId == seatId && b.day == day && b.slot == slot && b.status == 'pending',
  );
}
