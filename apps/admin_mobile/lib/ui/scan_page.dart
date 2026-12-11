import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import 'package:provider/provider.dart';

import '../data/activity_store.dart';
import '../data/admin_store.dart';
import '../data/inventory_store.dart';
import '../data/models.dart';

class ScanPage extends StatefulWidget {
  const ScanPage({super.key});

  @override
  State<ScanPage> createState() => _ScanPageState();
}

class _ScanPageState extends State<ScanPage> {
  final _manual = TextEditingController();
  final _chat = TextEditingController();
  String? lastCode;
  AdminUser? found;
  InventoryResource? resource;
  bool locked = false;
  String? issueId;
  String dueAt = DateTime.now().add(const Duration(days: 14)).toIso8601String().substring(0, 10);

  @override
  void dispose() {
    _manual.dispose();
    _chat.dispose();
    super.dispose();
  }

  void _resolve(String raw, IntegratedAdminStore store) {
    final code = raw.trim();
    if (code.isEmpty || locked) return;
    final inv = findResource(code);
    final byTitle = inv == null ? searchResources(code) : <InventoryResource>[];
    final resolvedInv = inv ?? (byTitle.length == 1 ? byTitle.first : null);
    final user = resolvedInv == null ? store.findUser(code) : null;
    setState(() {
      locked = true;
      lastCode = code;
      resource = resolvedInv;
      found = user;
    });
    if (resolvedInv != null) {
      recordResourceScan(resolvedInv, 'Superadmin');
    }
    if (user != null) {
      store.pushCardEvent(
        user: user,
        kind: 'scan',
        title: 'Admin skaner',
        detail: 'Kartani superadmin skanerida o‘qidi',
      );
    }
    Future<void>.delayed(const Duration(milliseconds: 900), () {
      if (mounted) setState(() => locked = false);
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    final open = found == null ? null : openVisitFor(found!.id);
    final points = found == null ? 0 : scoreForUser(found!.id);
    final inside = currentlyInside();
    final shelf = loadInventory().resources.where((r) => r.status == 'in_place').toList();
    final held = found == null
        ? <InventoryResource>[]
        : loadInventory().resources.where((r) => r.holderUserId == found!.id && r.status == 'issued').toList();
    final alerts = loadInventoryAlerts().take(5).toList();
    InventoryLocation? location;
    if (resource != null) {
      for (final loc in loadInventory().locations) {
        if (loc.id == resource!.locationId) location = loc;
      }
    }

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('QR / karta skaner', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const Text('Tashrif, tarix, kitob berish, muddat, xabar, inventar joylashuv.'),
        const SizedBox(height: 8),
        Text('Hozir zalda: ${inside.length} · bugun: ${todayVisits().length}'),
        const SizedBox(height: 12),
        if (!kIsWeb)
          SizedBox(
            height: 220,
            child: ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: MobileScanner(
                onDetect: (capture) {
                  final value = capture.barcodes.isEmpty ? null : capture.barcodes.first.rawValue;
                  if (value != null) _resolve(value, store);
                },
              ),
            ),
          )
        else
          const Card(
            child: Padding(
              padding: EdgeInsets.all(16),
              child: Text('Webda kamera cheklangan — karta / inventar № ni qo‘lda kiriting.'),
            ),
          ),
        const SizedBox(height: 12),
        TextField(
          controller: _manual,
          decoration: InputDecoration(
            labelText: 'Karta / kitob nomi / inventar QR №',
            border: const OutlineInputBorder(),
            suffixIcon: IconButton(
              onPressed: () => _resolve(_manual.text, store),
              icon: const Icon(Icons.search),
            ),
          ),
          onSubmitted: (v) => _resolve(v, store),
        ),
        if (alerts.isNotEmpty) ...[
          const SizedBox(height: 12),
          const Text('Inventar xabarlari', style: TextStyle(fontWeight: FontWeight.w700)),
          for (final a in alerts) ListTile(contentPadding: EdgeInsets.zero, dense: true, title: Text(a.title), subtitle: Text(a.detail)),
        ],
        if (lastCode != null) ...[
          const SizedBox(height: 16),
          if (resource != null) ...[
            Text('Inventar resurs', style: Theme.of(context).textTheme.titleMedium),
            Image.network(resourceQrImageUrl(resource!.id), width: 120, height: 120),
            Text(resource!.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700)),
            Text('${resource!.authors} · ${resource!.inventoryNo} · ${resource!.status}'),
            Container(
              margin: const EdgeInsets.symmetric(vertical: 8),
              padding: const EdgeInsets.all(12),
              decoration: BoxDecoration(color: const Color(0xFFE7F0EA), borderRadius: BorderRadius.circular(12)),
              child: Text('Joylashuv: ${describeLocation(location)}', style: const TextStyle(fontWeight: FontWeight.w600)),
            ),
            if (resource!.holderName != null)
              Text('Kimda: ${resource!.holderName} · ${resource!.holderCard} · muddat ${resource!.dueAt?.substring(0, 10) ?? "—"}')
            else
              const Text('Hozir berilmagan.'),
            if (resource!.status == 'issued')
              FilledButton(
                onPressed: () {
                  returnResource(resource!.id, 'Superadmin');
                  setState(() => resource = findResource(resource!.id));
                },
                child: const Text('Qaytarib olish'),
              ),
          ] else if (found == null)
            Text('Topilmadi: $lastCode', style: const TextStyle(color: Colors.red))
          else ...[
            Text(found!.fullName, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700)),
            Text('${found!.cardNumber} · ${found!.roleLabel} · $points ball'),
            Text('${found!.phone} · ${found!.email}'),
            Text(found!.blocked ? 'Bloklangan' : 'Faol'),
            Text(open == null ? 'Hozir kutubxonada emas' : 'Hozir kutubxonada'),
            const SizedBox(height: 8),
            Wrap(
              spacing: 8,
              runSpacing: 8,
              children: [
                if (open == null)
                  FilledButton(
                    onPressed: () {
                      checkInVisitor(userId: found!.id, cardNumber: found!.cardNumber, userName: found!.fullName);
                      store.pushCardEvent(user: found!, kind: 'visit', title: 'Kutubxonaga keldi', detail: 'Kirish qayd etildi');
                      setState(() {});
                    },
                    child: const Text('Kelganini qayd etish'),
                  )
                else
                  OutlinedButton(
                    onPressed: () {
                      checkOutVisitor(found!.id);
                      store.pushCardEvent(user: found!, kind: 'visit', title: 'Kutubxonadan chiqdi', detail: 'Ketish qayd etildi');
                      setState(() {});
                    },
                    child: const Text('Ketganini qayd etish'),
                  ),
                OutlinedButton(
                  onPressed: () {
                    found!.blocked = !found!.blocked;
                    store.updateUser(found!);
                    setState(() {});
                  },
                  child: Text(found!.blocked ? 'Blokdan chiqarish' : 'Bloklash'),
                ),
                OutlinedButton(
                  onPressed: () => context.go('/foydalanuvchilar/${found!.id}/chat'),
                  child: const Text('Chat'),
                ),
              ],
            ),
            const SizedBox(height: 12),
            Text('Yangi kitob berish', style: Theme.of(context).textTheme.titleMedium),
            DropdownButtonFormField<String>(
              initialValue: issueId,
              decoration: const InputDecoration(labelText: 'Resurs', border: OutlineInputBorder()),
              items: [
                for (final book in shelf)
                  DropdownMenuItem(value: book.id, child: Text('${book.title} · ${book.inventoryNo}')),
              ],
              onChanged: (v) => setState(() => issueId = v),
            ),
            const SizedBox(height: 8),
            TextField(
              decoration: const InputDecoration(labelText: 'Muddat (YYYY-MM-DD)', border: OutlineInputBorder()),
              controller: TextEditingController(text: dueAt),
              onChanged: (v) => dueAt = v,
            ),
            const SizedBox(height: 8),
            FilledButton(
              onPressed: issueId == null
                  ? null
                  : () {
                      issueResource(
                        resourceId: issueId!,
                        userId: found!.id,
                        userName: found!.fullName,
                        cardNumber: found!.cardNumber,
                        phone: found!.phone,
                        dueAt: DateTime.tryParse(dueAt)?.toIso8601String() ?? DateTime.now().toIso8601String(),
                        byStaff: 'Superadmin',
                      );
                      store.pushCardEvent(
                        user: found!,
                        kind: 'checkout',
                        title: 'Kitob berildi',
                        detail: '$issueId · muddat $dueAt',
                      );
                      setState(() => issueId = null);
                    },
              child: const Text('Berish'),
            ),
            if (held.isNotEmpty) ...[
              const SizedBox(height: 8),
              for (final book in held)
                ListTile(
                  contentPadding: EdgeInsets.zero,
                  title: Text(book.title),
                  subtitle: Text('Muddat: ${book.dueAt?.substring(0, 10) ?? "—"}'),
                  trailing: TextButton(
                    onPressed: () {
                      returnResource(book.id, 'Superadmin');
                      store.pushCardEvent(user: found!, kind: 'return', title: 'Kitob qaytarildi', detail: book.title);
                      setState(() {});
                    },
                    child: const Text('Qaytar'),
                  ),
                ),
            ],
            const SizedBox(height: 8),
            Text('Xabar', style: Theme.of(context).textTheme.titleMedium),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _chat,
                    decoration: const InputDecoration(hintText: 'Muddat eslatmasi...', border: OutlineInputBorder()),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(
                  onPressed: () {
                    final th = store.ensureUserThread(found!.id, 'Skaner · ${found!.fullName}');
                    store.sendMessage(th.id, _chat.text);
                    _chat.clear();
                  },
                  child: const Text('Yuborish'),
                ),
              ],
            ),
            const SizedBox(height: 8),
            Text('So‘nggi harakatlar', style: Theme.of(context).textTheme.titleMedium),
            for (final h in store.historyFor(found!).take(8))
              ListTile(contentPadding: EdgeInsets.zero, dense: true, title: Text(h.title), subtitle: Text(h.detail)),
          ],
        ],
      ],
    );
  }
}
