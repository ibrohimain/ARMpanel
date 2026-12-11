import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';
import '../data/models.dart';

class NewsAdminPage extends StatefulWidget {
  const NewsAdminPage({super.key});

  @override
  State<NewsAdminPage> createState() => _NewsAdminPageState();
}

class _NewsAdminPageState extends State<NewsAdminPage> {
  AdminNews? draft;

  void _edit(AdminNews item) => setState(() => draft = AdminNews.fromJson(item.toJson()));

  void _create() {
    setState(() {
      draft = AdminNews(
        id: 'news-${DateTime.now().microsecondsSinceEpoch}',
        title: '',
        lead: '',
        body: '',
        date: DateTime.now().toIso8601String().substring(0, 10),
        status: 'pending',
        catalog: 'Tizim',
        author: 'ARM',
        publisher: 'JPI ARM',
        year: DateTime.now().year,
        images: const [],
        reviewed: false,
      );
    });
  }

  void _save(IntegratedAdminStore store, {String? status}) {
    final item = draft;
    if (item == null || item.title.trim().isEmpty) return;
    final hasImage = (item.coverImage != null && item.coverImage!.isNotEmpty) || item.images.isNotEmpty;
    final nextStatus = status ?? item.status;
    if ((nextStatus == 'published' || nextStatus == 'pending') && !hasImage) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Kamida 1 ta rasm kerak.')));
      return;
    }
    if (nextStatus == 'published' && !item.reviewed) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Avval tekshiruvdan o‘tkazing.')));
      return;
    }
    item.status = nextStatus;
    if (nextStatus == 'published') item.reviewed = true;
    item.coverImage = item.coverImage?.isNotEmpty == true ? item.coverImage : (item.images.isEmpty ? null : item.images.first);
    store.upsertNews(item);
    setState(() => draft = null);
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    final width = MediaQuery.sizeOf(context).width;
    final cols = width >= 1100
        ? 6
        : width >= 800
            ? 4
            : 2;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(child: Text('Yangiliklar', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700))),
            FilledButton(onPressed: _create, child: const Text('Qo‘shish')),
          ],
        ),
        const Text('Rasm + tekshiruv. Kartalar 2–6 ustun.'),
        if (draft != null) ...[
          const SizedBox(height: 12),
          Card(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Column(
                children: [
                  TextField(decoration: const InputDecoration(labelText: 'Sarlavha'), controller: TextEditingController(text: draft!.title), onChanged: (v) => draft!.title = v),
                  TextField(decoration: const InputDecoration(labelText: 'Muallif'), controller: TextEditingController(text: draft!.author ?? ''), onChanged: (v) => draft!.author = v),
                  TextField(decoration: const InputDecoration(labelText: 'Lead'), controller: TextEditingController(text: draft!.lead), onChanged: (v) => draft!.lead = v),
                  TextField(decoration: const InputDecoration(labelText: 'Matn'), controller: TextEditingController(text: draft!.body), onChanged: (v) => draft!.body = v, maxLines: 4),
                  TextField(
                    decoration: const InputDecoration(labelText: 'Rasm URL / data'),
                    controller: TextEditingController(text: draft!.coverImage ?? ''),
                    onChanged: (v) => draft!.coverImage = v,
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Rasm yuklangan deb belgilash'),
                    value: draft!.images.isNotEmpty || (draft!.coverImage?.isNotEmpty ?? false),
                    onChanged: (v) => setState(() {
                      if (v) {
                        draft!.images = draft!.images.isEmpty ? ['news-image'] : draft!.images;
                        draft!.coverImage = draft!.coverImage?.isNotEmpty == true ? draft!.coverImage : 'news-image';
                      } else {
                        draft!.images = [];
                        draft!.coverImage = '';
                      }
                    }),
                  ),
                  SwitchListTile(
                    contentPadding: EdgeInsets.zero,
                    title: const Text('Tekshiruvdan o‘tdi'),
                    value: draft!.reviewed,
                    onChanged: (v) => setState(() => draft!.reviewed = v),
                  ),
                  DropdownButtonFormField<String>(
                    initialValue: draft!.status,
                    decoration: const InputDecoration(labelText: 'Holat'),
                    items: const [
                      DropdownMenuItem(value: 'draft', child: Text('Qoralama')),
                      DropdownMenuItem(value: 'pending', child: Text('Tekshiruvda')),
                      DropdownMenuItem(value: 'published', child: Text('Nashr')),
                      DropdownMenuItem(value: 'archived', child: Text('Arxiv')),
                    ],
                    onChanged: (v) => setState(() => draft!.status = v ?? 'pending'),
                  ),
                  Row(
                    children: [
                      FilledButton(onPressed: () => _save(store, status: 'pending'), child: const Text('Tekshiruv')),
                      const SizedBox(width: 8),
                      FilledButton(onPressed: () => _save(store, status: 'published'), child: const Text('Nashr')),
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
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: store.state.news.length,
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: cols,
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 0.78,
          ),
          itemBuilder: (context, index) {
            final item = store.state.news[index];
            return Card(
              clipBehavior: Clip.antiAlias,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Expanded(
                    flex: 3,
                    child: item.coverImage != null && item.coverImage!.startsWith('http')
                        ? Image.network(item.coverImage!, width: double.infinity, fit: BoxFit.cover)
                        : Container(
                            width: double.infinity,
                            color: const Color(0xFFDCE8DF),
                            alignment: Alignment.center,
                            child: Text(item.coverImage?.isNotEmpty == true ? 'Rasm ✓' : 'Rasm yo‘q'),
                          ),
                  ),
                  Expanded(
                    flex: 4,
                    child: Padding(
                      padding: const EdgeInsets.all(8),
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(item.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700)),
                          Text('${item.catalog} · ${item.status}${item.reviewed ? " · ✓" : ""}', maxLines: 1, overflow: TextOverflow.ellipsis),
                          const Spacer(),
                          Row(
                            children: [
                              IconButton(onPressed: () => _edit(item), icon: const Icon(Icons.edit, size: 18)),
                              IconButton(
                                onPressed: () {
                                  item.reviewed = true;
                                  item.status = (item.coverImage?.isNotEmpty == true || item.images.isNotEmpty) ? 'published' : item.status;
                                  store.upsertNews(item);
                                },
                                icon: const Icon(Icons.verified, size: 18),
                              ),
                              IconButton(onPressed: () => store.removeNews(item.id), icon: const Icon(Icons.delete_outline, size: 18)),
                            ],
                          ),
                        ],
                      ),
                    ),
                  ),
                ],
              ),
            );
          },
        ),
      ],
    );
  }
}
