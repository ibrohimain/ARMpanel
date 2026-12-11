import 'dart:convert';

import 'package:shared_preferences/shared_preferences.dart';

import '../../domain/models/profile.dart';

class LocalStore {
  static const _profileKey = 'jpi-arm-profile';
  static const _requestsKey = 'jpi-arm-requests';

  Future<Profile?> readProfile() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_profileKey);
    if (raw == null) return null;
    try {
      final profile = Profile.fromJson(jsonDecode(raw) as Map<String, dynamic>);
      if (!profile.faceVerified || !profile.livenessVerified || profile.faceImage.isEmpty) return null;
      return profile;
    } catch (_) {
      return null;
    }
  }

  Future<void> writeProfile(Profile profile) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_profileKey, jsonEncode(profile.toJson()));
  }

  Future<void> clearProfile() async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.remove(_profileKey);
  }

  Future<List<LocalRequest>> readRequests() async {
    final prefs = await SharedPreferences.getInstance();
    final raw = prefs.getString(_requestsKey);
    if (raw == null) return [];
    try {
      final list = jsonDecode(raw) as List;
      return list.map((item) => LocalRequest.fromJson(item as Map<String, dynamic>)).toList();
    } catch (_) {
      return [];
    }
  }

  Future<List<LocalRequest>> writeRequests(List<LocalRequest> items) async {
    final prefs = await SharedPreferences.getInstance();
    await prefs.setString(_requestsKey, jsonEncode(items.map((item) => item.toJson()).toList()));
    return items;
  }
}
