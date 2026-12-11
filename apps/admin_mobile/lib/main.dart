import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import 'app.dart';
import 'data/admin_store.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final store = IntegratedAdminStore();
  await store.load();
  runApp(
    ChangeNotifierProvider.value(
      value: store,
      child: const AdminApp(),
    ),
  );
}
