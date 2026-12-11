import 'package:shared_preferences/shared_preferences.dart';

SharedPreferences? _prefs;

Future<void> _ensure() async {
  _prefs ??= await SharedPreferences.getInstance();
}

String? kvGet(String key) {
  // Sync API shim: prefs must be loaded via ensureKv() first.
  return _prefs?.getString(key);
}

void kvSet(String key, String value) {
  _prefs?.setString(key, value);
}

void kvRemove(String key) {
  _prefs?.remove(key);
}

Future<void> ensureKv() => _ensure();
