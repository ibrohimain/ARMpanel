import 'package:arm_admin/app.dart';
import 'package:arm_admin/data/admin_store.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:provider/provider.dart';

void main() {
  testWidgets('Admin shell loads', (WidgetTester tester) async {
    final store = IntegratedAdminStore();
    await tester.pumpWidget(
      ChangeNotifierProvider.value(
        value: store,
        child: const AdminApp(),
      ),
    );
    await tester.pump();
    expect(find.textContaining('ARM Superadmin'), findsWidgets);
  });
}
