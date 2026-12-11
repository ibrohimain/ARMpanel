import 'package:flutter/foundation.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../../data/services/local_store.dart';
import '../../../data/services/social_store.dart';
import '../../../domain/models/profile.dart';

class SessionController extends ChangeNotifier {
  SessionController(this._store, [SocialStore? social]) : _social = social ?? SocialStore();

  final LocalStore _store;
  final SocialStore _social;
  Profile? profile;
  List<LocalRequest> requests = [];
  int unread = 0;

  SocialStore get social => _social;
  bool get canUse => profile?.faceVerified == true && profile?.livenessVerified == true;

  Future<void> load() async {
    profile = await _store.readProfile();
    if (profile != null) await _social.upsertProfile(profile!);
    requests = await _store.readRequests();
    unread = await _social.unreadCount();
    notifyListeners();
  }

  Future<void> refreshUnread() async {
    unread = await _social.unreadCount();
    notifyListeners();
  }

  Future<void> commit(Profile next) async {
    final first = profile == null;
    final ready = Profile(
      id: next.id.isEmpty ? (profile?.id ?? DateTime.now().microsecondsSinceEpoch.toString()) : next.id,
      cardNumber: next.cardNumber.isEmpty ? (profile?.cardNumber ?? generateCardNumber()) : next.cardNumber,
      firstName: next.firstName,
      lastName: next.lastName,
      patronymic: next.patronymic,
      countryId: next.countryId,
      countryName: next.countryName,
      region: next.region,
      district: next.district,
      dialCode: next.dialCode,
      phone: next.phone,
      email: next.email,
      telegram: next.telegram,
      occupation: next.occupation,
      institutionKind: next.institutionKind,
      institutionName: next.institutionName,
      classOrGroup: next.classOrGroup,
      workplace: next.workplace,
      position: next.position,
      guestNote: next.guestNote,
      faceVerified: next.faceVerified,
      livenessVerified: next.livenessVerified,
      faceImage: next.faceImage,
      createdAt: next.createdAt.isEmpty ? (profile?.createdAt ?? DateTime.now().toIso8601String()) : next.createdAt,
      roleLabel: next.roleLabel,
      bio: next.bio,
    );
    await _store.writeProfile(ready);
    await _social.upsertProfile(ready);
    if (first) {
      final prefs = await SharedPreferences.getInstance();
      final current = prefs.getInt('jpi-arm-user-count') ?? 1284;
      await prefs.setInt('jpi-arm-user-count', current + 1);
      await _social.pushNotification(
        title: 'Profil ochildi',
        body: 'Elektron kartangiz: ${ready.cardNumber}',
        source: 'system',
        href: '/profil',
      );
    } else {
      await _social.pushNotification(
        title: 'Profil yangilandi',
        body: 'Ma’lumotlaringiz saqlandi.',
        source: 'action',
        href: '/profil',
      );
    }
    profile = ready;
    unread = await _social.unreadCount();
    notifyListeners();
  }

  Future<void> signOut() async {
    await _store.clearProfile();
    profile = null;
    notifyListeners();
  }

  Future<void> addRequest({
    required RequestKind kind,
    required String title,
    required String detail,
  }) async {
    final next = [
      LocalRequest(
        id: DateTime.now().microsecondsSinceEpoch.toString(),
        kind: kind,
        title: title,
        detail: detail,
        createdAt: DateTime.now().toIso8601String(),
      ),
      ...requests,
    ].take(40).toList();
    requests = await _store.writeRequests(next);
    await _social.pushNotification(
      title: 'So‘rov yuborildi',
      body: title,
      source: 'action',
      href: '/profil',
    );
    unread = await _social.unreadCount();
    notifyListeners();
  }
}
