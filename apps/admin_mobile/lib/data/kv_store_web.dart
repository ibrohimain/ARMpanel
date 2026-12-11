import 'dart:html' as html;

String? kvGet(String key) => html.window.localStorage[key];

void kvSet(String key, String value) {
  html.window.localStorage[key] = value;
}

void kvRemove(String key) {
  html.window.localStorage.remove(key);
}

Future<void> ensureKv() async {}
