import 'dart:convert';

import 'kv_store.dart';

const visitsKey = 'jpi-arm-visits';
const pointsKey = 'jpi-arm-activity-points';

class LibraryVisit {
  LibraryVisit({
    required this.id,
    required this.userId,
    required this.cardNumber,
    required this.userName,
    required this.checkInAt,
    required this.status,
    this.checkOutAt,
    this.byStaff,
    this.note,
  });

  final String id;
  final String userId;
  final String cardNumber;
  final String userName;
  final String checkInAt;
  final String? checkOutAt;
  final String status;
  final String? byStaff;
  final String? note;

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'cardNumber': cardNumber,
        'userName': userName,
        'checkInAt': checkInAt,
        'checkOutAt': checkOutAt,
        'status': status,
        'byStaff': byStaff,
        'note': note,
      };

  factory LibraryVisit.fromJson(Map<String, dynamic> json) => LibraryVisit(
        id: json['id'] as String? ?? '',
        userId: json['userId'] as String? ?? '',
        cardNumber: json['cardNumber'] as String? ?? '',
        userName: json['userName'] as String? ?? '',
        checkInAt: json['checkInAt'] as String? ?? '',
        checkOutAt: json['checkOutAt'] as String?,
        status: json['status'] as String? ?? 'inside',
        byStaff: json['byStaff'] as String?,
        note: json['note'] as String?,
      );
}

class PointEvent {
  PointEvent({
    required this.id,
    required this.userId,
    required this.cardNumber,
    required this.kind,
    required this.points,
    required this.title,
    required this.createdAt,
  });

  final String id;
  final String userId;
  final String cardNumber;
  final String kind;
  final int points;
  final String title;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'cardNumber': cardNumber,
        'kind': kind,
        'points': points,
        'title': title,
        'createdAt': createdAt,
      };

  factory PointEvent.fromJson(Map<String, dynamic> json) => PointEvent(
        id: json['id'] as String? ?? '',
        userId: json['userId'] as String? ?? '',
        cardNumber: json['cardNumber'] as String? ?? '',
        kind: json['kind'] as String? ?? 'bonus',
        points: json['points'] as int? ?? 1,
        title: json['title'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

List<LibraryVisit> loadVisits() {
  final raw = kvGet(visitsKey);
  if (raw == null || raw.isEmpty) return [];
  try {
    final list = jsonDecode(raw) as List;
    return list.whereType<Map>().map((e) => LibraryVisit.fromJson(Map<String, dynamic>.from(e))).toList();
  } catch (_) {
    return [];
  }
}

void _saveVisits(List<LibraryVisit> list) {
  kvSet(visitsKey, jsonEncode(list.take(500).map((e) => e.toJson()).toList()));
}

List<PointEvent> loadPoints() {
  final raw = kvGet(pointsKey);
  if (raw == null || raw.isEmpty) return [];
  try {
    final list = jsonDecode(raw) as List;
    return list.whereType<Map>().map((e) => PointEvent.fromJson(Map<String, dynamic>.from(e))).toList();
  } catch (_) {
    return [];
  }
}

void _savePoints(List<PointEvent> list) {
  kvSet(pointsKey, jsonEncode(list.take(800).map((e) => e.toJson()).toList()));
}

LibraryVisit? openVisitFor(String userId) {
  try {
    return loadVisits().firstWhere((v) => v.userId == userId && v.status == 'inside');
  } catch (_) {
    return null;
  }
}

int scoreForUser(String userId) =>
    loadPoints().where((e) => e.userId == userId).fold<int>(0, (sum, e) => sum + e.points);

void awardPoints({
  required String userId,
  required String cardNumber,
  required String kind,
  required String title,
  int points = 1,
}) {
  final event = PointEvent(
    id: 'pt-${DateTime.now().microsecondsSinceEpoch}',
    userId: userId,
    cardNumber: cardNumber,
    kind: kind,
    points: points,
    title: title,
    createdAt: DateTime.now().toIso8601String(),
  );
  _savePoints([event, ...loadPoints()]);
}

LibraryVisit checkInVisitor({
  required String userId,
  required String cardNumber,
  required String userName,
  String byStaff = 'Superadmin',
}) {
  final existing = openVisitFor(userId);
  if (existing != null) return existing;
  final visit = LibraryVisit(
    id: 'vis-${DateTime.now().microsecondsSinceEpoch}',
    userId: userId,
    cardNumber: cardNumber,
    userName: userName,
    checkInAt: DateTime.now().toIso8601String(),
    status: 'inside',
    byStaff: byStaff,
  );
  _saveVisits([visit, ...loadVisits()]);
  awardPoints(userId: userId, cardNumber: cardNumber, kind: 'visit', title: 'Kutubxonaga tashrif');
  return visit;
}

LibraryVisit? checkOutVisitor(String userId, {String byStaff = 'Superadmin'}) {
  final all = loadVisits();
  final idx = all.indexWhere((v) => v.userId == userId && v.status == 'inside');
  if (idx < 0) return null;
  final old = all[idx];
  final visit = LibraryVisit(
    id: old.id,
    userId: old.userId,
    cardNumber: old.cardNumber,
    userName: old.userName,
    checkInAt: old.checkInAt,
    checkOutAt: DateTime.now().toIso8601String(),
    status: 'left',
    byStaff: byStaff,
    note: old.note,
  );
  all[idx] = visit;
  _saveVisits(all);
  return visit;
}

List<LibraryVisit> todayVisits() {
  final now = DateTime.now();
  return loadVisits().where((v) {
    try {
      final d = DateTime.parse(v.checkInAt);
      return d.year == now.year && d.month == now.month && d.day == now.day;
    } catch (_) {
      return false;
    }
  }).toList();
}

List<LibraryVisit> currentlyInside() => loadVisits().where((v) => v.status == 'inside').toList();
