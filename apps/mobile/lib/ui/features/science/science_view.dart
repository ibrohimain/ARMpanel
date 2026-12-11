import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../data/catalog_data.dart';
import '../../../domain/models/profile.dart';
import '../../core/widgets.dart';
import '../session/session_controller.dart';

class ScienceView extends StatefulWidget {
  const ScienceView({super.key});

  @override
  State<ScienceView> createState() => _ScienceViewState();
}

class _ScienceViewState extends State<ScienceView> {
  String? _sent;

  Future<void> _ask(String title) async {
    if (!ensureAccount(context, '$title bo‘yicha so‘rov uchun tasdiqlangan profil kerak.')) return;
    final topic = TextEditingController();
    final message = TextEditingController();
    final saved = await showDialog<bool>(
      context: context,
      builder: (dialogContext) => AlertDialog(
        title: Text(title),
        content: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            TextField(controller: topic, decoration: const InputDecoration(labelText: 'Mavzu')),
            TextField(controller: message, minLines: 3, maxLines: 5, decoration: const InputDecoration(labelText: 'Nima kerak')),
          ],
        ),
        actions: [
          TextButton(onPressed: () => Navigator.pop(dialogContext, false), child: const Text('Bekor')),
          FilledButton(onPressed: () => Navigator.pop(dialogContext, true), child: const Text('Saqlash')),
        ],
      ),
    );
    if (saved == true && mounted && topic.text.trim().length >= 3 && message.text.trim().length >= 10) {
      await context.read<SessionController>().addRequest(
            kind: RequestKind.science,
            title: title,
            detail: '${topic.text.trim()} — ${message.text.trim()}',
          );
      setState(() => _sent = 'So‘rov saqlandi.');
    }
    topic.dispose();
    message.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Ilmiy ko‘mak', style: Theme.of(context).textTheme.headlineMedium),
        const Text('Xizmat tavsifini hisobsiz o‘qing. So‘rov profildan keyin saqlanadi.'),
        if (_sent != null) Padding(padding: const EdgeInsets.only(top: 8), child: Text(_sent!)),
        for (final service in services)
          Card(
            color: const Color(0xFFFFFAF2),
            child: ListTile(
              title: Text(service.title),
              subtitle: Text('${service.text}\n${service.forWhom}'),
              isThreeLine: true,
              onTap: () => _ask(service.title),
            ),
          ),
      ],
    );
  }
}
