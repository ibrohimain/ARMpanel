import 'kv_store_stub.dart'
    if (dart.library.html) 'kv_store_web.dart'
    if (dart.library.io) 'kv_store_io.dart' as impl;

Future<void> ensureKv() => impl.ensureKv();

String? kvGet(String key) => impl.kvGet(key);

void kvSet(String key, String value) => impl.kvSet(key, value);

void kvRemove(String key) => impl.kvRemove(key);
