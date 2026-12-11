import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';
import '../data/models.dart';

class UserChatPage extends StatefulWidget {
  const UserChatPage({required this.userId, super.key});

  final String userId;

  @override
  State<UserChatPage> createState() => _UserChatPageState();
}

class _UserChatPageState extends State<UserChatPage> {
  final _chat = TextEditingController();
  bool _ensured = false;

  @override
  void dispose() {
    _chat.dispose();
    super.dispose();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_ensured) return;
    final store = context.read<IntegratedAdminStore>();
    AdminUser? user;
    for (final item in store.state.users) {
      if (item.id == widget.userId) user = item;
    }
    if (user == null) return;
    store.ensureUserThread(user.id, 'Chat · ${user.fullName}');
    _ensured = true;
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    AdminUser? user;
    for (final item in store.state.users) {
      if (item.id == widget.userId) user = item;
    }
    if (user == null) {
      return Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Text('Foydalanuvchi topilmadi'),
            TextButton(onPressed: () => context.go('/foydalanuvchilar'), child: const Text('Orqaga')),
          ],
        ),
      );
    }

    ChatThread? thread;
    for (final item in store.state.threads) {
      if (item.userId == user.id) thread = item;
    }
    final messages = thread == null ? <ChatMessage>[] : store.state.messages.where((m) => m.threadId == thread!.id).toList();

    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(8, 8, 8, 0),
          child: Row(
            children: [
              IconButton(onPressed: () => context.go('/foydalanuvchilar/${user!.id}'), icon: const Icon(Icons.arrow_back)),
              Expanded(
                child: Text('${user.fullName} — chat', style: const TextStyle(fontWeight: FontWeight.w700)),
              ),
              if (thread != null)
                TextButton(
                  onPressed: () => store.setThreadStatus(thread!.id, 'closed'),
                  child: const Text('Yopish'),
                ),
            ],
          ),
        ),
        Expanded(
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              if (messages.isEmpty) const Text('Hali xabar yo‘q. Yozing.'),
              for (final m in messages)
                Align(
                  alignment: m.from == 'admin' ? Alignment.centerRight : Alignment.centerLeft,
                  child: Container(
                    margin: const EdgeInsets.only(bottom: 6),
                    padding: const EdgeInsets.all(10),
                    decoration: BoxDecoration(
                      color: m.from == 'admin' ? const Color(0xFFDCE8DF) : const Color(0xFFEFE2C4),
                      borderRadius: BorderRadius.circular(10),
                    ),
                    child: Text('${m.from == 'admin' ? 'Admin' : 'User'}: ${m.text}'),
                  ),
                ),
            ],
          ),
        ),
        Padding(
          padding: const EdgeInsets.all(12),
          child: Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _chat,
                  decoration: const InputDecoration(hintText: 'Javob...', border: OutlineInputBorder()),
                ),
              ),
              const SizedBox(width: 8),
              FilledButton(
                onPressed: () {
                  final th = thread ?? store.ensureUserThread(user!.id, 'Chat · ${user.fullName}');
                  store.sendMessage(th.id, _chat.text);
                  _chat.clear();
                },
                child: const Text('Yuborish'),
              ),
            ],
          ),
        ),
      ],
    );
  }
}
