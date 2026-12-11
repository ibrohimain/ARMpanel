import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../domain/models/catalog.dart';
import '../features/session/session_controller.dart';

String money(int value) {
  final text = value.toString();
  final buffer = StringBuffer();
  for (var i = 0; i < text.length; i++) {
    if (i > 0 && (text.length - i) % 3 == 0) buffer.write(' ');
    buffer.write(text[i]);
  }
  return "$buffer so'm";
}

class BookTile extends StatelessWidget {
  const BookTile({required this.book, super.key});

  final Book book;

  @override
  Widget build(BuildContext context) {
    return Card(
      color: const Color(0xFFFFFAF2),
      child: ListTile(
        leading: CircleAvatar(
          backgroundColor: Color(book.tone),
          child: Text(book.title.substring(0, 1), style: const TextStyle(color: Colors.white)),
        ),
        title: Text(book.title),
        subtitle: Text(book.free ? 'Tekin · ${book.field}' : '${money(book.price ?? 0)} · ${book.field}'),
        onTap: () => context.push('/kutubxona/${book.id}'),
      ),
    );
  }
}

bool ensureAccount(BuildContext context, String reason) {
  final session = context.read<SessionController>();
  if (session.canUse) return true;
  final from = GoRouterState.of(context).uri.path;
  showModalBottomSheet<void>(
    context: context,
    showDragHandle: true,
    backgroundColor: const Color(0xFFFFFAF2),
    builder: (sheetContext) {
      return Padding(
        padding: const EdgeInsets.fromLTRB(20, 0, 20, 28),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Text('Bu qadam tasdiqlangan profil bilan ochiladi', style: Theme.of(sheetContext).textTheme.titleLarge),
            const SizedBox(height: 8),
            Text(reason),
            const SizedBox(height: 16),
            FilledButton(
              onPressed: () {
                Navigator.pop(sheetContext);
                context.push('/royxat', extra: from);
              },
              child: const Text('Profil yaratish'),
            ),
          ],
        ),
      );
    },
  );
  return false;
}
