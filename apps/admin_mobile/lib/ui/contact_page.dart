import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';
import '../data/models.dart';

class ContactAdminPage extends StatefulWidget {
  const ContactAdminPage({super.key});

  @override
  State<ContactAdminPage> createState() => _ContactAdminPageState();
}

class _ContactAdminPageState extends State<ContactAdminPage> {
  final _reply = TextEditingController();
  final _note = TextEditingController();
  String? selectedId;

  @override
  void dispose() {
    _reply.dispose();
    _note.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    final requests = store.state.requests;
    selectedId ??= requests.isEmpty ? null : requests.first.id;
    AdminRequest? ticket;
    for (final item in requests) {
      if (item.id == selectedId) ticket = item;
    }
    ticket ??= requests.isEmpty ? null : requests.first;

    ChatThread? thread;
    if (ticket != null) {
      for (final item in store.state.threads) {
        if (item.userId == ticket.userId) thread = item;
      }
    }
    final messages = thread == null ? <ChatMessage>[] : store.state.messages.where((m) => m.threadId == thread!.id).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('So‘rovlar va hamkorlik', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const Text('To‘liq ma’lumot + chat orqali birga bajarish.'),
        const SizedBox(height: 12),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: requests.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 2,
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 1.15,
          ),
          itemBuilder: (context, index) {
            final item = requests[index];
            final selected = item.id == ticket?.id;
            return Card(
              color: selected ? const Color(0xFFDCE8DF) : null,
              child: InkWell(
                onTap: () => setState(() {
                  selectedId = item.id;
                  _note.text = item.adminNote ?? '';
                }),
                child: Padding(
                  padding: const EdgeInsets.all(10),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(item.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700)),
                      Text('${item.kind} · ${item.status}'),
                      Text(item.userName, maxLines: 1, overflow: TextOverflow.ellipsis),
                    ],
                  ),
                ),
              ),
            );
          },
        ),
        if (ticket != null) ...[
          const SizedBox(height: 12),
          Text(ticket.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700)),
          Text(ticket.detail),
          const SizedBox(height: 8),
          Text('Foydalanuvchi: ${ticket.userName}'),
          Text('Karta: ${ticket.cardNumber ?? "—"}'),
          Text('Telefon: ${ticket.phone ?? "—"}'),
          Text('Email: ${ticket.email ?? "—"}'),
          Text('Hudud: ${ticket.region ?? "—"}'),
          Text('Holat: ${ticket.status}'),
          const SizedBox(height: 8),
          TextField(
            controller: _note,
            decoration: const InputDecoration(labelText: 'Admin izohi / reja', border: OutlineInputBorder()),
            maxLines: 2,
          ),
          const SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              FilledButton(
                onPressed: () {
                  ticket!.status = 'in_progress';
                  ticket.adminNote = _note.text.trim();
                  ticket.collabOpen = true;
                  store.updateRequest(ticket);
                },
                child: const Text('Jarayonda'),
              ),
              OutlinedButton(
                onPressed: () {
                  ticket!.status = 'done';
                  ticket.adminNote = _note.text.trim();
                  store.updateRequest(ticket);
                },
                child: const Text('Bajarildi'),
              ),
              FilledButton.tonal(
                onPressed: () {
                  store.ensureUserThread(ticket!.userId, 'So‘rov · ${ticket.title}');
                  ticket.collabOpen = true;
                  ticket.status = 'in_progress';
                  store.updateRequest(ticket);
                  context.go('/foydalanuvchilar/${ticket.userId}/chat');
                },
                child: const Text('Hamkorlik chat'),
              ),
            ],
          ),
          const SizedBox(height: 16),
          Text('Hamkorlik xabarlari', style: Theme.of(context).textTheme.titleMedium),
          if (messages.isEmpty) const Text('Hali xabar yo‘q.'),
          for (final m in messages.take(12))
            Align(
              alignment: m.from == 'admin' ? Alignment.centerRight : Alignment.centerLeft,
              child: Container(
                margin: const EdgeInsets.only(bottom: 6),
                padding: const EdgeInsets.all(10),
                decoration: BoxDecoration(
                  color: m.from == 'admin' ? const Color(0xFFDCE8DF) : const Color(0xFFEFE2C4),
                  borderRadius: BorderRadius.circular(10),
                ),
                child: Text(m.text),
              ),
            ),
          Row(
            children: [
              Expanded(
                child: TextField(
                  controller: _reply,
                  decoration: const InputDecoration(hintText: 'Javob...', border: OutlineInputBorder()),
                ),
              ),
              const SizedBox(width: 8),
              FilledButton(
                onPressed: () {
                  final th = store.ensureUserThread(ticket!.userId, 'So‘rov · ${ticket.title}');
                  store.sendMessage(th.id, _reply.text);
                  _reply.clear();
                },
                child: const Text('Yuborish'),
              ),
            ],
          ),
        ],
      ],
    );
  }
}
