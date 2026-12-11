import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import 'social_store.dart';

const dmKey = 'jpi-arm-dm-messages';

class DmMessage {
  DmMessage({
    required this.id,
    required this.fromId,
    required this.toId,
    required this.text,
    required this.createdAt,
    this.read = false,
  });

  final String id;
  final String fromId;
  final String toId;
  final String text;
  final String createdAt;
  bool read;

  Map<String, dynamic> toJson() => {
        'id': id,
        'fromId': fromId,
        'toId': toId,
        'text': text,
        'createdAt': createdAt,
        'read': read,
      };

  factory DmMessage.fromJson(Map<String, dynamic> json) => DmMessage(
        id: json['id'] as String? ?? '',
        fromId: json['fromId'] as String? ?? '',
        toId: json['toId'] as String? ?? '',
        text: json['text'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        read: json['read'] == true,
      );
}

Future<List<DmMessage>> loadDms() async {
  final prefs = await SharedPreferences.getInstance();
  final raw = prefs.getString(dmKey);
  if (raw == null || raw.isEmpty) return [];
  try {
    final list = jsonDecode(raw) as List;
    return list.whereType<Map>().map((e) => DmMessage.fromJson(Map<String, dynamic>.from(e))).toList();
  } catch (_) {
    return [];
  }
}

Future<void> saveDms(List<DmMessage> list) async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString(dmKey, jsonEncode(list.take(800).map((e) => e.toJson()).toList()));
}

Future<bool> canMessage(String selfId, String peerId) async {
  if (selfId.isEmpty || peerId.isEmpty || selfId == peerId) return false;
  return SocialStore().isFollowing(peerId);
}

Future<List<DmMessage>> loadThread(String selfId, String peerId) async {
  final all = await loadDms();
  return all
      .where((item) =>
          (item.fromId == selfId && item.toId == peerId) || (item.fromId == peerId && item.toId == selfId))
      .toList()
    ..sort((a, b) => a.createdAt.compareTo(b.createdAt));
}

Future<List<({String peerId, DmMessage last})>> listDmPeers(String selfId) async {
  final map = <String, DmMessage>{};
  for (final item in await loadDms()) {
    final peer = item.fromId == selfId
        ? item.toId
        : item.toId == selfId
            ? item.fromId
            : null;
    if (peer == null) continue;
    final prev = map[peer];
    if (prev == null || item.createdAt.compareTo(prev.createdAt) > 0) map[peer] = item;
  }
  final list = map.entries.map((e) => (peerId: e.key, last: e.value)).toList();
  list.sort((a, b) => b.last.createdAt.compareTo(a.last.createdAt));
  return list;
}

Future<DmMessage?> sendDm({
  required String fromId,
  required String toId,
  required String text,
  required String fromName,
}) async {
  final trimmed = text.trim();
  if (trimmed.isEmpty) return null;
  if (!await canMessage(fromId, toId)) return null;
  final item = DmMessage(
    id: 'dm-${DateTime.now().microsecondsSinceEpoch}',
    fromId: fromId,
    toId: toId,
    text: trimmed,
    createdAt: DateTime.now().toIso8601String(),
  );
  final next = [...await loadDms(), item];
  await saveDms(next);
  await SocialStore().pushNotification(
    title: 'Yangi xabar',
    body: '$fromName: ${trimmed.length > 80 ? '${trimmed.substring(0, 80)}…' : trimmed}',
    source: 'social',
    href: '/xabar/$fromId',
  );
  return item;
}

/// Tizim / PDF yetkazish — obuna shartisiz.
Future<DmMessage> sendSystemDm({
  required String toId,
  required String text,
  String fromId = 'arm-library',
}) async {
  final item = DmMessage(
    id: 'dm-${DateTime.now().microsecondsSinceEpoch}',
    fromId: fromId,
    toId: toId,
    text: text.trim(),
    createdAt: DateTime.now().toIso8601String(),
  );
  final next = [...await loadDms(), item];
  await saveDms(next);
  await SocialStore().pushNotification(
    title: 'PDF yuklandi',
    body: text.length > 90 ? '${text.substring(0, 90)}…' : text,
    source: 'library',
    href: '/xabar/$fromId',
  );
  return item;
}

Future<DmMessage> deliverPdfToChat({
  required String userId,
  required String title,
  required String pdfUrl,
}) {
  return sendSystemDm(
    toId: userId,
    text: '📄 PDF: $title\n$pdfUrl\n\nYuklab olish uchun havolani oching.',
  );
}

Future<void> markThreadRead(String selfId, String peerId) async {
  final all = await loadDms();
  for (final item in all) {
    if (item.toId == selfId && item.fromId == peerId) item.read = true;
  }
  await saveDms(all);
}
