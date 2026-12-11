import 'package:flutter/services.dart';
import 'package:flutter/widgets.dart';
import 'package:provider/provider.dart';

import 'app.dart';
import 'data/geo_catalog.dart';
import 'data/services/local_store.dart';
import 'ui/core/geo_scope.dart';
import 'ui/features/session/session_controller.dart';

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  final raw = await rootBundle.loadString('assets/geo.json');
  final session = SessionController(LocalStore());
  await session.load();
  runApp(
    GeoScope(
      catalog: GeoCatalog.parse(raw),
      child: ChangeNotifierProvider.value(
        value: session,
        child: const ArmApp(),
      ),
    ),
  );
}
