import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

const accessKey = 'jpi-arm-access-requests';

class AccessRequest {
  AccessRequest({
    required this.id,
    required this.bookId,
    required this.bookTitle,
    required this.action,
    required this.userId,
    required this.userName,
    required this.cardNumber,
    required this.phone,
    required this.email,
    required this.detail,
    required this.status,
    required this.createdAt,
  });

  final String id;
  final String bookId;
  final String bookTitle;
  final String action;
  final String userId;
  final String userName;
  final String cardNumber;
  final String phone;
  final String email;
  final String detail;
  String status;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'bookId': bookId,
        'bookTitle': bookTitle,
        'action': action,
        'userId': userId,
        'userName': userName,
        'cardNumber': cardNumber,
        'phone': phone,
        'email': email,
        'detail': detail,
        'status': status,
        'createdAt': createdAt,
      };

  factory AccessRequest.fromJson(Map<String, dynamic> json) => AccessRequest(
        id: json['id'] as String? ?? '',
        bookId: json['bookId'] as String? ?? '',
        bookTitle: json['bookTitle'] as String? ?? '',
        action: json['action'] as String? ?? 'reserve',
        userId: json['userId'] as String? ?? '',
        userName: json['userName'] as String? ?? '',
        cardNumber: json['cardNumber'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        email: json['email'] as String? ?? '',
        detail: json['detail'] as String? ?? '',
        status: json['status'] as String? ?? 'pending',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

Future<List<AccessRequest>> loadAccessRequests() async {
  final prefs = await SharedPreferences.getInstance();
  final raw = prefs.getString(accessKey);
  if (raw == null || raw.isEmpty) return [];
  try {
    final list = jsonDecode(raw) as List;
    return list.whereType<Map>().map((e) => AccessRequest.fromJson(Map<String, dynamic>.from(e))).toList();
  } catch (_) {
    return [];
  }
}

Future<void> saveAccessRequests(List<AccessRequest> list) async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString(accessKey, jsonEncode(list.take(400).map((e) => e.toJson()).toList()));
}

Future<bool> hasApproved(String userId, String bookId, String action) async {
  final list = await loadAccessRequests();
  return list.any((e) => e.userId == userId && e.bookId == bookId && e.action == action && e.status == 'approved');
}

Future<AccessRequest> requestAccessMobile(AccessRequest draft) async {
  final list = await loadAccessRequests();
  final pending = list.where((e) => e.userId == draft.userId && e.bookId == draft.bookId && e.action == draft.action && e.status == 'pending');
  if (pending.isNotEmpty) return pending.first;
  final approved = list.where((e) => e.userId == draft.userId && e.bookId == draft.bookId && e.action == draft.action && e.status == 'approved');
  if (approved.isNotEmpty) return approved.first;
  final next = [draft, ...list];
  await saveAccessRequests(next);
  return draft;
}
