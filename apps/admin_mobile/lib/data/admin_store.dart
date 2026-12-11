import 'dart:convert';

import 'package:flutter/foundation.dart';

import 'kv_store.dart';
import 'models.dart';

/// Web superadmin bilan bir xil kalitlar — bir brauzerda sinxron ishlaydi.
const stateKey = 'jpi-arm-admin-state';
const catalogKey = 'jpi-arm-admin-catalog';
const hallsKey = 'jpi-arm-admin-halls';
const newsKey = 'jpi-arm-admin-news';
const communityPostsKey = 'jpi-arm-community-posts';
const historyKey = 'jpi-arm-card-history';
const profileKey = 'jpi-arm-profile';
const requestsUserKey = 'jpi-arm-requests';

class IntegratedAdminStore extends ChangeNotifier {
  AdminState state = AdminState(
    users: [],
    threads: [],
    messages: [],
    posts: [],
    books: [],
    halls: [],
    news: [],
    requests: [],
  );
  List<CardHistoryItem> cardHistory = [];

  Future<void> load() async {
    await ensureKv();
    final raw = kvGet(stateKey);
    if (raw == null || raw.isEmpty) {
      state = _seed();
      _persist();
    } else {
      try {
        state = AdminState.fromJson(jsonDecode(raw) as Map<String, dynamic>);
      } catch (_) {
        state = _seed();
        _persist();
      }
    }
    _mergeLiveProfile();
    _loadHistory();
    _syncPublic();
    notifyListeners();
  }

  void refresh() {
    final raw = kvGet(stateKey);
    if (raw != null && raw.isNotEmpty) {
      try {
        state = AdminState.fromJson(jsonDecode(raw) as Map<String, dynamic>);
      } catch (_) {}
    }
    _mergeLiveProfile();
    _loadHistory();
    notifyListeners();
  }

  void _persist() {
    kvSet(stateKey, jsonEncode(state.toJson()));
    _syncPublic();
    notifyListeners();
  }

  void _syncPublic() {
    final published = state.books.where((b) => b.published).map((b) => b.toJson()).toList();
    kvSet(catalogKey, jsonEncode(published));
    kvSet(hallsKey, jsonEncode(state.halls.map((h) => h.toJson()).toList()));
    final news = state.news.where((n) => n.status == 'published').map((n) => n.toJson()).toList();
    kvSet(newsKey, jsonEncode(news));
    final posts = state.posts.where((p) => p.status == 'published').map((p) => p.toJson()).toList();
    kvSet(communityPostsKey, jsonEncode(posts));
  }

  void _loadHistory() {
    final raw = kvGet(historyKey);
    if (raw == null || raw.isEmpty) {
      cardHistory = [];
      return;
    }
    try {
      final list = jsonDecode(raw) as List;
      cardHistory = list
          .whereType<Map>()
          .map((item) => CardHistoryItem.fromJson(Map<String, dynamic>.from(item)))
          .toList();
    } catch (_) {
      cardHistory = [];
    }
  }

  void _mergeLiveProfile() {
    final raw = kvGet(profileKey);
    if (raw == null) return;
    try {
      final p = jsonDecode(raw) as Map<String, dynamic>;
      final id = p['id'] as String?;
      if (id == null) return;
      if (state.users.any((u) => u.id == id)) return;
      state.users.insert(
        0,
        AdminUser(
          id: id,
          cardNumber: p['cardNumber'] as String? ?? 'ARM-LOCAL',
          firstName: p['firstName'] as String? ?? '',
          lastName: p['lastName'] as String? ?? '',
          patronymic: p['patronymic'] as String? ?? '',
          phone: '${p['dialCode'] ?? ''} ${p['phone'] ?? ''}'.trim(),
          email: p['email'] as String? ?? '',
          telegram: p['telegram'] as String? ?? '',
          roleLabel: p['roleLabel'] as String? ?? 'Kitobxon',
          occupation: p['occupation'] as String? ?? 'guest',
          region: p['region'] as String? ?? '',
          district: p['district'] as String? ?? '',
          createdAt: p['createdAt'] as String? ?? DateTime.now().toIso8601String(),
          lastSeen: DateTime.now().toIso8601String(),
        ),
      );
    } catch (_) {}
  }

  AdminUser? findUser(String raw) {
    final value = raw.trim();
    final idFromUrl = RegExp(r'/(?:karta|foydalanuvchi)/([^/?#]+)').firstMatch(value)?.group(1);
    final key = Uri.decodeComponent(idFromUrl ?? value);
    for (final user in state.users) {
      if (user.id == key || user.cardNumber.toLowerCase() == key.toLowerCase()) return user;
    }
    return null;
  }

  List<CardHistoryItem> historyFor(AdminUser user) => cardHistory
      .where((item) => item.userId == user.id || item.cardNumber == user.cardNumber)
      .toList();

  void updateUser(AdminUser user) {
    state.users = state.users.map((u) => u.id == user.id ? user : u).toList();
    _persist();
  }

  ChatThread ensureUserThread(String userId, String subject) {
    for (final thread in state.threads) {
      if (thread.userId == userId) return thread;
    }
    final created = ChatThread(
      id: 'th-${DateTime.now().microsecondsSinceEpoch}',
      userId: userId,
      subject: subject,
      kind: 'support',
      status: 'open',
      updatedAt: DateTime.now().toIso8601String(),
    );
    state.threads = [created, ...state.threads];
    _persist();
    return created;
  }

  void sendMessage(String threadId, String text) {
    final msg = ChatMessage(
      id: 'msg-${DateTime.now().microsecondsSinceEpoch}',
      threadId: threadId,
      from: 'admin',
      text: text.trim(),
      createdAt: DateTime.now().toIso8601String(),
    );
    if (msg.text.isEmpty) return;
    state.messages = [...state.messages, msg];
    state.threads = state.threads
        .map((t) => t.id == threadId
            ? ChatThread(
                id: t.id,
                userId: t.userId,
                subject: t.subject,
                kind: t.kind,
                status: 'pending',
                updatedAt: msg.createdAt,
              )
            : t)
        .toList();
    _persist();
  }

  void setThreadStatus(String threadId, String status) {
    state.threads = state.threads
        .map((t) => t.id == threadId
            ? ChatThread(
                id: t.id,
                userId: t.userId,
                subject: t.subject,
                kind: t.kind,
                status: status,
                updatedAt: DateTime.now().toIso8601String(),
              )
            : t)
        .toList();
    _persist();
  }

  void updatePost(UserPost post) {
    final exists = state.posts.any((p) => p.id == post.id);
    state.posts = exists
        ? state.posts.map((p) => p.id == post.id ? post : p).toList()
        : [post, ...state.posts];
    _persist();
  }

  void upsertBook(AdminBook book) {
    final exists = state.books.any((b) => b.id == book.id);
    state.books = exists ? state.books.map((b) => b.id == book.id ? book : b).toList() : [book, ...state.books];
    _persist();
  }

  void removeBook(String id) {
    state.books = state.books.where((b) => b.id != id).toList();
    _persist();
  }

  void upsertHall(AdminHall hall) {
    final exists = state.halls.any((h) => h.id == hall.id);
    state.halls = exists ? state.halls.map((h) => h.id == hall.id ? hall : h).toList() : [hall, ...state.halls];
    _persist();
  }

  void updateHall(AdminHall hall) => upsertHall(hall);

  void removeHall(String id) {
    state.halls = state.halls.where((h) => h.id != id).toList();
    _persist();
  }

  void upsertNews(AdminNews item) {
    final exists = state.news.any((n) => n.id == item.id);
    state.news = exists ? state.news.map((n) => n.id == item.id ? item : n).toList() : [item, ...state.news];
    _persist();
  }

  void removeNews(String id) {
    state.news = state.news.where((n) => n.id != id).toList();
    _persist();
  }

  void addPost(UserPost post) {
    state.posts = [post, ...state.posts];
    _persist();
  }

  void removePost(String id) {
    state.posts = state.posts.where((p) => p.id != id).toList();
    _persist();
  }

  void updateRequest(AdminRequest item) {
    state.requests = state.requests.map((r) => r.id == item.id ? item : r).toList();
    _persist();
  }

  void replyRequest(String id, String text) {
    final reply = text.trim();
    if (reply.isEmpty) return;
    state.requests = state.requests
        .map((r) => r.id == id
            ? AdminRequest(
                id: r.id,
                userId: r.userId,
                userName: r.userName,
                kind: r.kind,
                title: r.title,
                detail: '${r.detail}\n\nAdmin: $reply',
                createdAt: r.createdAt,
                status: 'done',
              )
            : r)
        .toList();
    _persist();
  }

  void pushCardEvent({
    required AdminUser user,
    required String kind,
    required String title,
    required String detail,
  }) {
    final item = CardHistoryItem(
      id: 'h-${DateTime.now().microsecondsSinceEpoch}',
      userId: user.id,
      cardNumber: user.cardNumber,
      kind: kind,
      title: title,
      detail: detail,
      createdAt: DateTime.now().toIso8601String(),
    );
    cardHistory = [item, ...cardHistory];
    kvSet(historyKey, jsonEncode(cardHistory.map((e) => e.toJson()).toList()));
    notifyListeners();
  }

  bool isToday(String iso) {
    try {
      final a = DateTime.parse(iso);
      final b = DateTime.now();
      return a.year == b.year && a.month == b.month && a.day == b.day;
    } catch (_) {
      return false;
    }
  }

  AdminState _seed() {
    return AdminState(
      users: [
        AdminUser(
          id: 'reader-dilnoza',
          cardNumber: 'ARM-2025-200011',
          firstName: 'Dilnoza',
          lastName: 'Rahimova',
          patronymic: 'Sodiq qizi',
          phone: '+998 94 455 66 77',
          email: 'dilnoza.r@example.uz',
          telegram: '@dilnoza_oqi',
          roleLabel: 'Kitobxon',
          occupation: 'study',
          region: 'Jizzax viloyati',
          district: 'Jizzax shahri',
          createdAt: '2026-03-15T10:00:00.000Z',
        ),
        AdminUser(
          id: 'reader-bekzod',
          cardNumber: 'ARM-2025-200022',
          firstName: 'Bekzod',
          lastName: 'Aliyev',
          patronymic: 'Karim o‘g‘li',
          phone: '+998 97 788 99 00',
          email: 'bekzod.a@example.uz',
          telegram: '@bekzod_arm',
          roleLabel: 'Kitobxon',
          occupation: 'study',
          region: 'Jizzax viloyati',
          district: 'Zomin tumani',
          createdAt: '2026-04-01T10:00:00.000Z',
        ),
        AdminUser(
          id: 'writer-aziza',
          cardNumber: 'ARM-2024-100001',
          firstName: 'Aziza',
          lastName: 'Karimova',
          patronymic: 'Akmal qizi',
          phone: '+998 90 111 22 33',
          email: 'aziza.karimova@example.uz',
          telegram: '@aziza_arm',
          roleLabel: 'Yozuvchi',
          occupation: 'work',
          region: 'Jizzax viloyati',
          district: 'Jizzax shahri',
          createdAt: '2026-01-10T10:00:00.000Z',
        ),
      ],
      threads: [
        ChatThread(id: 'th-1', userId: 'reader-dilnoza', subject: 'Elektron zal o‘rni', kind: 'request', status: 'open', updatedAt: DateTime.now().toIso8601String()),
        ChatThread(id: 'th-3', userId: 'reader-bekzod', subject: 'Ilmiy ko‘mak', kind: 'call', status: 'open', updatedAt: DateTime.now().toIso8601String()),
      ],
      messages: [
        ChatMessage(id: 'm1', threadId: 'th-1', from: 'user', text: 'Bugun elektron zalda joy bormi?', createdAt: DateTime.now().toIso8601String()),
      ],
      posts: [
        UserPost(
          id: 'post-1',
          authorId: 'writer-aziza',
          authorName: 'Karimova Aziza',
          title: 'Yangi uslubiy nashr',
          body: 'Muhandislik matematikasi bo‘yicha qisqa qo‘llanma tayyor.',
          annotation: 'Darslik · Matematika',
          kind: 'book',
          bookId: 'matematika',
          coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
          createdAt: DateTime.now().toIso8601String(),
          status: 'published',
        ),
        UserPost(
          id: 'post-2',
          authorId: 'writer-jasur',
          authorName: 'Tursunov Jasur',
          title: 'Haftalik tavsiya',
          body: 'Axborot xavfsizligi asoslari eng ko‘p o‘qilmoqda.',
          annotation: 'E’lon · AT',
          kind: 'announce',
          coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
          createdAt: DateTime.now().toIso8601String(),
          status: 'published',
        ),
      ],
      books: [
        AdminBook(id: 'matematika', title: 'Muhandislik matematikasi', authors: 'ARM', year: 2025, field: 'Matematika', pages: 286, access: 'free', summary: 'Limit va integral.', sample: 'Namuna', tone: '#1b3f34', views: 1840, addedAt: '2026-11-20', published: true, publisher: 'JPI ARM', format: 'electronic'),
        AdminBook(id: 'dasturlash', title: 'Algoritmlar va dasturlash', authors: 'ARM', year: 2026, field: 'Axborot texnologiyalari', pages: 240, access: 'sale', price: 85000, summary: 'Dasturlash asoslari.', sample: 'Namuna', tone: '#8d3b2c', views: 2210, addedAt: '2026-11-26', published: true, publisher: 'JPI ARM', format: 'print'),
      ],
      halls: [
        AdminHall(id: 'umumiy', name: 'Umumiy o‘qish zali', floor: '1-qavat', seats: 80, occupied: 12, hours: '09:00–18:00', note: 'Ochiq stol', announcement: 'Bugun 18:00 gacha ochiq', open: true),
        AdminHall(id: 'elektron', name: 'Elektron resurslar zali', floor: '2-qavat', seats: 36, occupied: 8, hours: '09:00–18:00', note: 'Kompyuter', announcement: '', open: true),
      ],
      news: [
        AdminNews(id: 'fond', title: 'Fond yangilandi', lead: 'Yangi nashrlar', body: 'To‘liq matn', date: '2026-11-26', status: 'published', catalog: 'Fond', author: 'ARM', publisher: 'JPI ARM', year: 2026),
      ],
      requests: [
        AdminRequest(id: 'req-1', userId: 'reader-dilnoza', userName: 'Rahimova Dilnoza', kind: 'hall', title: 'Elektron zalga joy', detail: '15:00–17:00', createdAt: DateTime.now().toIso8601String(), status: 'new'),
      ],
    );
  }
}
