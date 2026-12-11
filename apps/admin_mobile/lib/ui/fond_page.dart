import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';
import '../data/models.dart';
import '../data/resource_types.dart';

const _pageSize = 20;

class FondPage extends StatefulWidget {
  const FondPage({super.key});

  @override
  State<FondPage> createState() => _FondPageState();
}

class _FondPageState extends State<FondPage> {
  AdminBook? draft;
  int page = 0;

  void _edit(AdminBook book) => setState(() => draft = AdminBook.fromJson(book.toJson()));

  void _create() {
    setState(() {
      draft = AdminBook(
        id: 'book-${DateTime.now().microsecondsSinceEpoch}',
        title: '',
        authors: '',
        year: DateTime.now().year,
        field: 'Umumiy',
        pages: 100,
        access: 'free',
        format: 'electronic',
        summary: '',
        sample: 'Namuna',
        tone: '#1b3f34',
        views: 0,
        addedAt: DateTime.now().toIso8601String().substring(0, 10),
        published: true,
        publisher: '',
        resourceType: 'darslik',
        originCountry: 'O‘zbekiston',
        pageImages: const ['page-placeholder'],
        contractSigned: false,
        authorContractSigned: false,
      );
    });
  }

  void _save(IntegratedAdminStore store) {
    final book = draft;
    if (book == null || book.title.trim().isEmpty || book.authors.trim().isEmpty) return;
    if (!book.contractSigned || !book.authorContractSigned) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Muallif va tizim shartnomasi majburiy.')));
      return;
    }
    if (book.pageImages.isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Kamida 1 ta sahifa rasmi kerak (1–4).')));
      return;
    }
    store.upsertBook(book);
    setState(() => draft = null);
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    final pageCount = (store.state.books.length / _pageSize).ceil().clamp(1, 999);
    if (page >= pageCount) page = pageCount - 1;
    final start = page * _pageSize;
    final visible = store.state.books.skip(start).take(_pageSize).toList();

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(child: Text('Fond', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700))),
            FilledButton(onPressed: _create, child: const Text('Qo‘shish')),
          ],
        ),
        Text('Har $_pageSize ta kitob · sahifa ${page + 1}/$pageCount · shartnoma majburiy.'),
        if (draft != null) ...[
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  TextField(decoration: const InputDecoration(labelText: 'Sarlavha'), controller: TextEditingController(text: draft!.title), onChanged: (v) => draft!.title = v),
                  TextField(decoration: const InputDecoration(labelText: 'Muallif (qo‘lda)'), controller: TextEditingController(text: draft!.authors), onChanged: (v) => draft!.authors = v),
                  TextField(decoration: const InputDecoration(labelText: 'Nashriyot'), controller: TextEditingController(text: draft!.publisher ?? ''), onChanged: (v) => draft!.publisher = v),
                  TextField(decoration: const InputDecoration(labelText: 'Yo‘nalish'), controller: TextEditingController(text: draft!.field), onChanged: (v) => draft!.field = v),
                  TextField(decoration: const InputDecoration(labelText: 'Yil'), keyboardType: TextInputType.number, controller: TextEditingController(text: '${draft!.year}'), onChanged: (v) => draft!.year = int.tryParse(v) ?? draft!.year),
                  TextField(decoration: const InputDecoration(labelText: 'Tavsif'), controller: TextEditingController(text: draft!.summary), onChanged: (v) => draft!.summary = v, maxLines: 2),
                  DropdownButtonFormField<String>(
                    initialValue: draft!.format,
                    decoration: const InputDecoration(labelText: 'Format'),
                    items: const [
                      DropdownMenuItem(value: 'electronic', child: Text('Elektron')),
                      DropdownMenuItem(value: 'print', child: Text('Bosma')),
                    ],
                    onChanged: (v) => setState(() => draft!.format = v ?? 'electronic'),
                  ),
                  DropdownButtonFormField<String>(
                    initialValue: draft!.access,
                    decoration: const InputDecoration(labelText: 'Kirish'),
                    items: const [
                      DropdownMenuItem(value: 'free', child: Text('Tekin')),
                      DropdownMenuItem(value: 'sale', child: Text('Pullik')),
                    ],
                    onChanged: (v) => setState(() => draft!.access = v ?? 'free'),
                  ),
                  DropdownButtonFormField<String>(
                    initialValue: draft!.resourceType,
                    decoration: const InputDecoration(labelText: 'Resurs turi'),
                    items: [
                      for (final item in resourceTypes) DropdownMenuItem(value: item.id, child: Text(item.label)),
                    ],
                    onChanged: (v) => setState(() => draft!.resourceType = v ?? 'darslik'),
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Sahifa rasmlari tayyor (1–4)'),
                    value: draft!.pageImages.isNotEmpty,
                    onChanged: (v) => setState(() => draft!.pageImages = v ? ['page-1'] : <String>[]),
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Muallif shartnomasi (QR / FaceID)'),
                    value: draft!.authorContractSigned,
                    onChanged: (v) => setState(() => draft!.authorContractSigned = v),
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Tizim (FA admin) shartnomasi'),
                    value: draft!.contractSigned,
                    onChanged: (v) => setState(() {
                      draft!.contractSigned = v;
                      draft!.contractQr = v ? 'signed-${draft!.id}' : null;
                    }),
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('User panelda ochiq'),
                    value: draft!.published,
                    onChanged: (v) => setState(() => draft!.published = v),
                  ),
                  Row(
                    children: [
                      FilledButton(onPressed: () => _save(store), child: const Text('Saqlash')),
                      const SizedBox(width: 8),
                      OutlinedButton(onPressed: () => setState(() => draft = null), child: const Text('Bekor')),
                    ],
                  ),
                ],
              ),
            ),
          ),
        ],
        const SizedBox(height: 12),
        Wrap(
          spacing: 6,
          children: [
            for (var i = 0; i < pageCount; i++)
              ChoiceChip(
                label: Text('${i + 1}'),
                selected: i == page,
                onSelected: (_) => setState(() => page = i),
              ),
          ],
        ),
        const SizedBox(height: 8),
        for (final book in visible)
          Card(
            child: ListTile(
              title: Text(book.title),
              subtitle: Text('${book.authors} · ${resourceTypeLabel(book.resourceType)} · ${book.format} · ${book.access} · ${book.published ? "ochiq" : "yashirin"}'),
              trailing: Wrap(
                children: [
                  IconButton(onPressed: () => _edit(book), icon: const Icon(Icons.edit)),
                  IconButton(onPressed: () => store.removeBook(book.id), icon: const Icon(Icons.delete_outline)),
                ],
              ),
            ),
          ),
      ],
    );
  }
}
