import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/models/profile.dart';

const communitySeed = <PublicMember>[
  PublicMember(
    id: 'writer-aziza',
    cardNumber: 'ARM-2024-100001',
    firstName: 'Aziza',
    lastName: 'Karimova',
    patronymic: 'Akmal qizi',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    dialCode: '+998',
    phone: '901112233',
    email: 'aziza.karimova@example.uz',
    telegram: '@aziza_arm',
    occupation: Occupation.work,
    workplace: 'JPI',
    position: 'Yozuvchi / uslubchi',
    createdAt: '2026-01-10T10:00:00.000Z',
    bio: 'Texnik qo‘llanmalar va uslubiy nashrlar yozadi.',
    roleLabel: 'Yozuvchi',
    isWriter: true,
  ),
  PublicMember(
    id: 'writer-jasur',
    cardNumber: 'ARM-2024-100002',
    firstName: 'Jasur',
    lastName: 'Tursunov',
    patronymic: 'Bahodir o‘g‘li',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    dialCode: '+998',
    phone: '933334455',
    email: 'jasur.tursunov@example.uz',
    telegram: '@jasur_kitob',
    occupation: Occupation.work,
    workplace: 'ARM fond',
    position: 'Muharrir',
    createdAt: '2026-02-02T10:00:00.000Z',
    bio: 'Fond yangiliklari va tavsiyalar.',
    roleLabel: 'Yozuvchi',
    isWriter: true,
  ),
  PublicMember(
    id: 'reader-dilnoza',
    cardNumber: 'ARM-2025-200011',
    firstName: 'Dilnoza',
    lastName: 'Rahimova',
    patronymic: 'Sodiq qizi',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    dialCode: '+998',
    phone: '944556677',
    email: 'dilnoza.r@example.uz',
    telegram: '@dilnoza_oqi',
    occupation: Occupation.study,
    institutionKind: InstitutionKind.institut,
    institutionName: 'Jizzax politexnika instituti',
    classOrGroup: '311-guruh',
    createdAt: '2026-03-15T10:00:00.000Z',
    bio: 'Muhandislik va matematika kitoblarini kuzatadi.',
    roleLabel: 'Kitobxon',
  ),
  PublicMember(
    id: 'reader-bekzod',
    cardNumber: 'ARM-2025-200022',
    firstName: 'Bekzod',
    lastName: 'Aliyev',
    patronymic: 'Karim o‘g‘li',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Zomin tumani',
    dialCode: '+998',
    phone: '977889900',
    email: 'bekzod.a@example.uz',
    telegram: '@bekzod_arm',
    occupation: Occupation.study,
    institutionKind: InstitutionKind.institut,
    institutionName: 'JPI',
    classOrGroup: '205-guruh',
    createdAt: '2026-04-01T10:00:00.000Z',
    bio: 'Elektron resurslar zali foydalanuvchisi.',
    roleLabel: 'Kitobxon',
  ),
];

final seedActivities = <MemberActivity>[
  MemberActivity(
    id: 'act-1',
    authorId: 'writer-aziza',
    title: 'Yangi uslubiy nashr',
    body: 'Muhandislik matematikasi bo‘yicha qisqa qo‘llanma fondga qo‘shildi.',
    createdAt: '2026-11-26T09:00:00.000Z',
    kind: 'book',
    bookId: 'matematika',
    annotation: 'Darslik · Matematika',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    pdfUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    views: 42,
    likedBy: const ['reader-dilnoza', 'reader-bekzod'],
  ),
  MemberActivity(
    id: 'act-2',
    authorId: 'writer-jasur',
    title: 'Haftalik tavsiya',
    body: 'Axborot xavfsizligi asoslari eng ko‘p o‘qilayotgan nashrlar orasida.',
    createdAt: '2026-11-25T12:00:00.000Z',
    kind: 'announce',
    annotation: 'E’lon · Axborot texnologiyalari',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
    views: 28,
    likedBy: const ['reader-dilnoza'],
  ),
  MemberActivity(
    id: 'act-3',
    authorId: 'reader-dilnoza',
    title: 'O‘qish eslatmasi',
    body: 'Elektron zalda 3 ta yangi o‘rin ochildi.',
    createdAt: '2026-11-24T16:00:00.000Z',
    kind: 'news',
    annotation: 'Yangilik · Zallar',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
    views: 19,
  ),
  MemberActivity(
    id: 'act-4',
    authorId: 'writer-aziza',
    title: 'Jamiyatga ochiq xabar',
    body: 'Yangi yozuvchilar uchun uslubiy uchrashuv — juma 15:00.',
    createdAt: '2026-11-23T11:00:00.000Z',
    kind: 'message',
    annotation: 'Xabar · Uchrashuv',
    coverImage: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
    views: 33,
  ),
];

class SocialStore {
  static const _directoryKey = 'jpi-arm-directory';
  static const _followingKey = 'jpi-arm-following';
  static const _notificationsKey = 'jpi-arm-notifications';
  static const _communityPostsKey = 'jpi-arm-community-posts';
  static const _userPostsKey = 'jpi-arm-user-posts';
  static const _engagementKey = 'jpi-arm-post-engagement';

  Future<List<PublicMember>> listMembers() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_directoryKey);
    final local = <PublicMember>[];
    if (raw != null) {
      try {
        final list = jsonDecode(raw) as List;
        local.addAll(list.map((item) => PublicMember.fromJson(item as Map<String, dynamic>)));
      } catch (_) {}
    }
    final map = <String, PublicMember>{};
    for (final item in [...communitySeed, ...local]) {
      map[item.id] = item;
    }
    return map.values.toList()..sort((a, b) => a.lastName.compareTo(b.lastName));
  }

  Future<PublicMember?> findMember(String id) async {
    final members = await listMembers();
    for (final item in members) {
      if (item.id == id || item.cardNumber == id) return item;
    }
    return null;
  }

  Future<void> upsertProfile(Profile profile) async {
    final prefs = await SharedPreferences.getInstance();
    final members = await listMembers();
    final next = [
      PublicMember.fromProfile(profile),
      ...members.where((item) => item.id != profile.id && !communitySeed.any((seed) => seed.id == item.id)),
    ];
    await prefs.setString(_directoryKey, jsonEncode(next.map((item) => item.toJson()).toList()));
  }

  Future<List<String>> following() async {
    final prefs = await SharedPreferences.getInstance();
    return prefs.getStringList(_followingKey) ?? [];
  }

  Future<bool> isFollowing(String id) async {
    final list = await following();
    return list.contains(id);
  }

  Future<List<String>> toggleFollow(PublicMember target, String selfId) async {
    if (target.id == selfId) return following();
    final prefs = await SharedPreferences.getInstance();
    final current = await following();
    final exists = current.contains(target.id);
    final next = exists ? current.where((id) => id != target.id).toList() : [target.id, ...current];
    await prefs.setStringList(_followingKey, next);
    if (!exists) {
      await pushNotification(
        title: 'Obuna qo‘shildi',
        body: '${target.lastName} ${target.firstName} yangiliklarini kuzatasiz. Endi xabar yozishingiz mumkin.',
        source: 'social',
        href: '/foydalanuvchi/${target.id}',
      );
    }
    return next;
  }

  int followerCount(String memberId, {String? selfId}) {
    var count = 4;
    if (memberId == 'writer-aziza') count = 128;
    if (memberId == 'writer-jasur') count = 96;
    if (memberId == 'reader-dilnoza') count = 24;
    if (memberId == 'reader-bekzod') count = 18;
    if (selfId != null && memberId == selfId) count += 3;
    return count;
  }

  Future<int> followingCount(String memberId, {String? selfId}) async {
    if (selfId != null && memberId == selfId) return (await following()).length;
    if (memberId == 'writer-aziza') return 12;
    if (memberId == 'writer-jasur') return 9;
    if (memberId == 'reader-dilnoza') return 15;
    if (memberId == 'reader-bekzod') return 7;
    return 4;
  }

  Future<List<MemberActivity>> _adminPosts() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_communityPostsKey);
    if (raw == null || raw.isEmpty) return [];
    try {
      final list = jsonDecode(raw) as List;
      return list
          .whereType<Map>()
          .map((e) => MemberActivity.fromJson(Map<String, dynamic>.from(e)))
          .toList();
    } catch (_) {
      return [];
    }
  }

  Future<List<MemberActivity>> _userPosts() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_userPostsKey);
    if (raw == null || raw.isEmpty) return [];
    try {
      final list = jsonDecode(raw) as List;
      return list
          .whereType<Map>()
          .map((e) => MemberActivity.fromJson(Map<String, dynamic>.from(e)))
          .toList();
    } catch (_) {
      return [];
    }
  }

  Future<Map<String, dynamic>> _engagement() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_engagementKey);
    if (raw == null || raw.isEmpty) return {};
    try {
      return Map<String, dynamic>.from(jsonDecode(raw) as Map);
    } catch (_) {
      return {};
    }
  }

  Future<void> _saveEngagement(Map<String, dynamic> map) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_engagementKey, jsonEncode(map));
  }

  MemberActivity _mergeEngagement(MemberActivity item, Map<String, dynamic> eng) {
    final raw = eng[item.id];
    if (raw is! Map) return item;
    final data = Map<String, dynamic>.from(raw);
    final engComments = (data['comments'] as List? ?? [])
        .whereType<Map>()
        .map((e) => PostComment.fromJson(Map<String, dynamic>.from(e)))
        .toList();
    return MemberActivity(
      id: item.id,
      authorId: item.authorId,
      title: item.title,
      body: item.body,
      createdAt: item.createdAt,
      kind: item.kind,
      coverImage: item.coverImage,
      annotation: item.annotation,
      bookId: item.bookId,
      pdfUrl: item.pdfUrl,
      status: item.status,
      views: (data['views'] as int? ?? 0) + item.views,
      likedBy: {
        ...item.likedBy,
        ...(data['likedBy'] as List? ?? []).whereType<String>(),
      }.toList(),
      comments: engComments.isEmpty ? item.comments : engComments,
    );
  }

  Future<List<MemberActivity>> activities({bool includePending = false}) async {
    final admin = await _adminPosts();
    final user = await _userPosts();
    final eng = await _engagement();
    final map = <String, MemberActivity>{};
    for (final item in [...user, ...admin, ...seedActivities]) {
      final merged = _mergeEngagement(item, eng);
      if (!includePending && merged.status != 'published' && merged.status != 'pending') continue;
      map[item.id] = merged;
    }
    return map.values.toList()..sort((a, b) => b.createdAt.compareTo(a.createdAt));
  }

  Future<List<MemberActivity>> feed() async {
    final ids = (await following()).toSet();
    final all = (await activities()).where((a) => a.status == 'published').toList();
    if (ids.isEmpty) return all.take(12).toList();
    final filtered = all.where((item) => ids.contains(item.authorId)).toList();
    return filtered.isNotEmpty ? filtered : all.take(8).toList();
  }

  Future<List<MemberActivity>> messageFeed() async {
    return (await activities()).where((a) => a.kind == 'message' && a.status == 'published').toList();
  }

  Future<List<MemberActivity>> activitiesForAuthor(String authorId, {bool includePending = false}) async {
    return (await activities(includePending: includePending)).where((item) => item.authorId == authorId).toList();
  }

  Future<MemberActivity?> getActivity(String id) async {
    for (final item in await activities(includePending: true)) {
      if (item.id == id) return item;
    }
    return null;
  }

  Future<MemberActivity> recordView(String postId) async {
    final eng = await _engagement();
    final current = Map<String, dynamic>.from((eng[postId] as Map?) ?? {});
    current['views'] = ((current['views'] as int?) ?? 0) + 1;
    eng[postId] = current;
    await _saveEngagement(eng);
    final item = await getActivity(postId);
    return item ?? MemberActivity(id: postId, authorId: '', title: '', body: '', createdAt: '');
  }

  Future<MemberActivity> toggleLike(String postId, String userId) async {
    final eng = await _engagement();
    final current = Map<String, dynamic>.from((eng[postId] as Map?) ?? {});
    final liked = (current['likedBy'] as List? ?? []).whereType<String>().toList();
    if (liked.contains(userId)) {
      liked.remove(userId);
    } else {
      liked.add(userId);
    }
    current['likedBy'] = liked;
    eng[postId] = current;
    await _saveEngagement(eng);
    return (await getActivity(postId))!;
  }

  Future<MemberActivity> addComment({
    required String postId,
    required String userId,
    required String userName,
    required String text,
  }) async {
    final trimmed = text.trim();
    if (trimmed.isEmpty) throw Exception('Izoh bo‘sh');
    final eng = await _engagement();
    final current = Map<String, dynamic>.from((eng[postId] as Map?) ?? {});
    final comments = (current['comments'] as List? ?? []).whereType<Map>().map((e) => Map<String, dynamic>.from(e)).toList();
    comments.add({
      'id': 'c-${DateTime.now().microsecondsSinceEpoch}',
      'userId': userId,
      'userName': userName,
      'text': trimmed,
      'createdAt': DateTime.now().toIso8601String(),
    });
    current['comments'] = comments;
    eng[postId] = current;
    await _saveEngagement(eng);
    return (await getActivity(postId))!;
  }

  Future<MemberActivity> createUserPost({
    required String authorId,
    required String title,
    required String body,
    required String kind,
    String? coverImage,
    String? annotation,
    String? pdfUrl,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    final post = MemberActivity(
      id: 'up-${DateTime.now().microsecondsSinceEpoch}',
      authorId: authorId,
      title: title.trim(),
      body: body.trim(),
      createdAt: DateTime.now().toIso8601String(),
      kind: kind,
      coverImage: coverImage,
      annotation: annotation,
      pdfUrl: pdfUrl,
      status: 'pending',
      views: 0,
    );
    final list = [post, ...await _userPosts()];
    await prefs.setString(_userPostsKey, jsonEncode(list.map((e) => e.toJson()).toList()));
    await pushNotification(
      title: 'Post tekshiruvda',
      body: '"${post.title}" admin tasdiqlashini kutmoqda.',
      source: 'social',
      href: '/profil',
    );
    return post;
  }

  String cardQrUrl(String memberId) {
    final link = Uri.encodeComponent('https://arm.jspi.local/karta/$memberId');
    return 'https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=$link';
  }

  Future<List<AppNotification>> notifications() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_notificationsKey);
    if (raw == null) {
      final seeded = [
        AppNotification(
          id: 'sys-welcome',
          title: 'Xush kelibsiz',
          body: 'Ilova bildirishnomalari shu yerda chiqadi.',
          createdAt: DateTime.now().toIso8601String(),
          read: false,
          source: 'system',
          href: '/bildirishnomalar',
        ),
      ];
      await prefs.setString(_notificationsKey, jsonEncode(seeded.map((item) => item.toJson()).toList()));
      return seeded;
    }
    try {
      final list = jsonDecode(raw) as List;
      return list.map((item) => AppNotification.fromJson(item as Map<String, dynamic>)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<void> pushNotification({
    required String title,
    required String body,
    required String source,
    String? href,
  }) async {
    final prefs = await SharedPreferences.getInstance();
    final current = await notifications();
    final next = [
      AppNotification(
        id: DateTime.now().microsecondsSinceEpoch.toString(),
        title: title,
        body: body,
        createdAt: DateTime.now().toIso8601String(),
        read: false,
        source: source,
        href: href,
      ),
      ...current,
    ].take(80).toList();
    await prefs.setString(_notificationsKey, jsonEncode(next.map((item) => item.toJson()).toList()));
  }

  Future<List<AppNotification>> markAllRead() async {
    final prefs = await SharedPreferences.getInstance();
    final next = (await notifications()).map((item) => item.copyWith(read: true)).toList();
    await prefs.setString(_notificationsKey, jsonEncode(next.map((item) => item.toJson()).toList()));
    return next;
  }

  Future<int> unreadCount() async {
    return (await notifications()).where((item) => !item.read).length;
  }
}

String generateCardNumber() {
  final year = DateTime.now().year;
  final tail = 100000 + DateTime.now().microsecond % 900000;
  return 'ARM-$year-$tail';
}
