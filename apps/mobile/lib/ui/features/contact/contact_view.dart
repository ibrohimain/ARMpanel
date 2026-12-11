import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../../../domain/models/profile.dart';
import '../../core/widgets.dart';
import '../session/session_controller.dart';

class ContactView extends StatefulWidget {
  const ContactView({super.key});

  @override
  State<ContactView> createState() => _ContactViewState();
}

class _ContactViewState extends State<ContactView> {
  final _subject = TextEditingController();
  final _message = TextEditingController();
  var _sent = false;

  @override
  void dispose() {
    _subject.dispose();
    _message.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Murojaat', style: Theme.of(context).textTheme.headlineMedium),
        const Text('Jizzax politexnika instituti kampusi, Jizzax shahri. Manzilni hisobsiz ko‘ring. Xat profildan keyin saqlanadi.'),
        const SizedBox(height: 12),
        if (_sent)
          const Text('Xatingiz saqlandi. Profil sahifasida ko‘rinadi.')
        else ...[
          TextField(controller: _subject, decoration: const InputDecoration(labelText: 'Mavzu', border: OutlineInputBorder())),
          const SizedBox(height: 8),
          TextField(controller: _message, minLines: 4, maxLines: 6, decoration: const InputDecoration(labelText: 'Xat', border: OutlineInputBorder())),
          const SizedBox(height: 12),
          FilledButton(
            onPressed: () async {
              if (!ensureAccount(context, 'Murojaat yuborish uchun tasdiqlangan profil kerak.')) return;
              if (_subject.text.trim().length < 3 || _message.text.trim().length < 10) return;
              await context.read<SessionController>().addRequest(
                    kind: RequestKind.contact,
                    title: _subject.text.trim(),
                    detail: _message.text.trim(),
                  );
              if (mounted) setState(() => _sent = true);
            },
            child: const Text('Xatni saqlash'),
          ),
        ],
      ],
    );
  }
}
