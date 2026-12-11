import 'package:flutter/material.dart';

import '../data/inventory_store.dart';

class InventoryPage extends StatefulWidget {
  const InventoryPage({super.key});

  @override
  State<InventoryPage> createState() => _InventoryPageState();
}

class _InventoryPageState extends State<InventoryPage> with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  final _query = TextEditingController();
  InventoryState state = loadInventory();
  InventoryResource? hit;
  InventoryLocation? locDraft;
  InventoryResource? resDraft;
  List<String> authors = [''];

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabs.dispose();
    _query.dispose();
    super.dispose();
  }

  void _reload() => setState(() => state = loadInventory());

  void _find() {
    final byQr = findResource(_query.text);
    if (byQr != null) {
      recordResourceScan(byQr, 'Superadmin');
      setState(() {
        hit = byQr;
        state = loadInventory();
      });
      return;
    }
    final list = searchResources(_query.text);
    setState(() => hit = list.isEmpty ? null : list.first);
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Inventar', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
              const Text('Sarlavha, muallif(lar), holat, joylashuv, izoh + QR.'),
            ],
          ),
        ),
        TabBar(
          controller: _tabs,
          tabs: const [
            Tab(text: 'Qidiruv'),
            Tab(text: 'Resurslar'),
            Tab(text: 'Joylar'),
          ],
        ),
        Expanded(
          child: TabBarView(
            controller: _tabs,
            children: [
              _findTab(),
              _resourcesTab(),
              _locationsTab(),
            ],
          ),
        ),
      ],
    );
  }

  Widget _findTab() {
    InventoryLocation? location;
    if (hit != null) {
      for (final loc in state.locations) {
        if (loc.id == hit!.locationId) location = loc;
      }
    }
    final alerts = loadInventoryAlerts().take(6).toList();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        TextField(
          controller: _query,
          decoration: InputDecoration(
            labelText: 'Nom / inventar № / ARM-RES:...',
            border: const OutlineInputBorder(),
            suffixIcon: IconButton(onPressed: _find, icon: const Icon(Icons.search)),
          ),
          onSubmitted: (_) => _find(),
        ),
        const SizedBox(height: 12),
        if (hit == null)
          const Text('Resurs topilmagan — nom yoki QR № yozing.')
        else ...[
          Image.network(resourceQrImageUrl(hit!.id), width: 140, height: 140),
          Text(hit!.title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18)),
          Text('${hit!.authors} · ${hit!.inventoryNo} · ${hit!.status}'),
          const SizedBox(height: 8),
          Container(
            padding: const EdgeInsets.all(12),
            decoration: BoxDecoration(color: const Color(0xFFE7F0EA), borderRadius: BorderRadius.circular(12)),
            child: Text('Joylashuv: ${describeLocation(location)}', style: const TextStyle(fontWeight: FontWeight.w600)),
          ),
          if (hit!.holderName != null)
            Text('Kimda: ${hit!.holderName} · ${hit!.holderCard} · muddat ${hit!.dueAt?.substring(0, 10) ?? "—"}')
          else
            const Text('Hozir berilmagan — polkada.'),
          Text('QR: ${hit!.qrCode}'),
        ],
        const SizedBox(height: 16),
        const Text('Inventar xabarlari', style: TextStyle(fontWeight: FontWeight.w700)),
        for (final a in alerts)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(a.title),
            subtitle: Text(a.detail),
          ),
      ],
    );
  }

  Widget _resourcesTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        FilledButton(
          onPressed: () {
            setState(() {
              authors = [''];
              resDraft = InventoryResource(
                id: 'res-${DateTime.now().microsecondsSinceEpoch}',
                qrCode: '',
                title: '',
                authors: '',
                inventoryNo: 'INV-${DateTime.now().year}-${DateTime.now().millisecond}',
                locationId: state.locations.isEmpty ? '' : state.locations.first.id,
                status: 'in_place',
                kind: 'book',
                note: '',
                createdAt: DateTime.now().toIso8601String(),
                updatedAt: DateTime.now().toIso8601String(),
              );
              resDraft!.qrCode = resourceQrPayload(resDraft!.id);
            });
          },
          child: const Text('Resurs + QR'),
        ),
        if (resDraft != null) ...[
          const SizedBox(height: 8),
          TextField(decoration: const InputDecoration(labelText: 'Sarlavha'), onChanged: (v) => resDraft!.title = v),
          for (var i = 0; i < authors.length; i++)
            TextField(
              decoration: InputDecoration(labelText: '${i + 1}-muallif (ism familiya)'),
              onChanged: (v) => authors[i] = v,
            ),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton(
              onPressed: () => setState(() => authors = [...authors, '']),
              child: const Text('+ Muallif qo‘shish'),
            ),
          ),
          DropdownButtonFormField<String>(
            initialValue: resDraft!.locationId.isEmpty ? null : resDraft!.locationId,
            decoration: const InputDecoration(labelText: 'Joylashuv'),
            items: [
              for (final loc in state.locations)
                DropdownMenuItem(value: loc.id, child: Text('${locationKindLabel(loc.kind)} · ${loc.name}')),
            ],
            onChanged: (v) => setState(() => resDraft!.locationId = v ?? ''),
          ),
          DropdownButtonFormField<String>(
            initialValue: resDraft!.status,
            decoration: const InputDecoration(labelText: 'Holat'),
            items: const [
              DropdownMenuItem(value: 'in_place', child: Text('Joyida')),
              DropdownMenuItem(value: 'issued', child: Text('Berilgan')),
              DropdownMenuItem(value: 'missing', child: Text('Yo‘qolgan')),
              DropdownMenuItem(value: 'repair', child: Text('Ta’mir')),
            ],
            onChanged: (v) => setState(() => resDraft!.status = v ?? 'in_place'),
          ),
          TextField(decoration: const InputDecoration(labelText: 'Izoh'), onChanged: (v) => resDraft!.note = v),
          Row(
            children: [
              FilledButton(
                onPressed: () {
                  final names = authors.map((e) => e.trim()).where((e) => e.isNotEmpty).join('; ');
                  if (resDraft!.title.trim().isEmpty || names.isEmpty || resDraft!.locationId.isEmpty) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(content: Text('Sarlavha, muallif va joylashuv majburiy.')),
                    );
                    return;
                  }
                  resDraft!.authors = names;
                  upsertResource(resDraft!);
                  resDraft = null;
                  authors = [''];
                  _reload();
                },
                child: const Text('Saqlash'),
              ),
              const SizedBox(width: 8),
              OutlinedButton(onPressed: () => setState(() { resDraft = null; authors = ['']; }), child: const Text('Bekor')),
            ],
          ),
          if (resDraft != null) Image.network(resourceQrImageUrl(resDraft!.id), width: 120, height: 120),
        ],
        const SizedBox(height: 12),
        for (final item in state.resources)
          Card(
            child: ListTile(
              leading: Image.network(resourceQrImageUrl(item.id), width: 48, height: 48),
              title: Text(item.title),
              subtitle: Text(
                '${item.authors}\n${item.inventoryNo} · ${item.status}\n${describeLocation(state.locations.cast<InventoryLocation?>().firstWhere((l) => l?.id == item.locationId, orElse: () => null))}',
              ),
              isThreeLine: true,
              trailing: IconButton(
                onPressed: () {
                  removeResource(item.id);
                  _reload();
                },
                icon: const Icon(Icons.delete_outline),
              ),
            ),
          ),
      ],
    );
  }

  Widget _locationsTab() {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        FilledButton(
          onPressed: () {
            setState(() {
              locDraft = InventoryLocation(
                id: 'loc-${DateTime.now().microsecondsSinceEpoch}',
                name: '',
                kind: 'shelf',
                zone: 'Asosiy zal',
                floor: '1-qavat',
              );
            });
          },
          child: const Text('Joy qo‘shish'),
        ),
        if (locDraft != null) ...[
          TextField(decoration: const InputDecoration(labelText: 'Nomi'), onChanged: (v) => locDraft!.name = v),
          DropdownButtonFormField<String>(
            initialValue: locDraft!.kind,
            decoration: const InputDecoration(labelText: 'Turi'),
            items: const [
              DropdownMenuItem(value: 'shelf', child: Text('Polka')),
              DropdownMenuItem(value: 'table', child: Text('Stol')),
              DropdownMenuItem(value: 'rack', child: Text('Javon')),
              DropdownMenuItem(value: 'coat', child: Text('Kiyim ilish')),
              DropdownMenuItem(value: 'warehouse', child: Text('Ombor')),
              DropdownMenuItem(value: 'external', child: Text('Tashqi')),
            ],
            onChanged: (v) => setState(() => locDraft!.kind = v ?? 'shelf'),
          ),
          TextField(decoration: const InputDecoration(labelText: 'Zona'), onChanged: (v) => locDraft!.zone = v),
          TextField(decoration: const InputDecoration(labelText: 'Qavat'), onChanged: (v) => locDraft!.floor = v),
          TextField(decoration: const InputDecoration(labelText: 'Izoh'), onChanged: (v) => locDraft!.note = v),
          Row(
            children: [
              FilledButton(
                onPressed: () {
                  if (locDraft!.name.trim().isEmpty) return;
                  upsertLocation(locDraft!);
                  locDraft = null;
                  _reload();
                },
                child: const Text('Saqlash'),
              ),
              const SizedBox(width: 8),
              OutlinedButton(onPressed: () => setState(() => locDraft = null), child: const Text('Bekor')),
            ],
          ),
        ],
        for (final loc in state.locations)
          Card(
            child: ListTile(
              title: Text(loc.name),
              subtitle: Text('${locationKindLabel(loc.kind)} · ${loc.zone} · ${loc.floor}'),
            ),
          ),
      ],
    );
  }
}
