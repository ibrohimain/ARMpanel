import 'package:flutter/material.dart';
import 'package:provider/provider.dart';

import '../data/admin_store.dart';
import '../data/models.dart';

class PostsPage extends StatefulWidget {
  const PostsPage({super.key});

  @override
  State<PostsPage> createState() => _PostsPageState();
}

class _PostsPageState extends State<PostsPage> {
  String? selectedId;

  void _publish(IntegratedAdminStore store, UserPost post) {
    if (post.source == 'user' && (!post.pdfReady || !post.contractSigned)) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('User postida PDF va shartnoma majburiy.')),
      );
      return;
    }
    if (post.authorName.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Muallif ismini qo‘lda kiriting.')),
      );
      return;
    }
    if (!post.contractSigned) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('FA admin shartnomasi / rozilik kerak.')),
      );
      return;
    }
    post.status = 'published';
    store.updatePost(post);
  }

  @override
  Widget build(BuildContext context) {
    final store = context.watch<IntegratedAdminStore>();
    selectedId ??= store.state.posts.isEmpty ? null : store.state.posts.first.id;
    UserPost? selected;
    for (final post in store.state.posts) {
      if (post.id == selectedId) selected = post;
    }
    selected ??= store.state.posts.isEmpty ? null : store.state.posts.first;

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Postlar / e’lonlar', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const Text('Muallif qo‘lda. User postlari PDF + shartnoma bilan tekshiriladi.'),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () {
            final post = UserPost(
              id: 'post-${DateTime.now().microsecondsSinceEpoch}',
              authorId: '',
              authorName: '',
              title: 'Yangi e’lon',
              body: '',
              annotation: '',
              kind: 'announce',
              createdAt: DateTime.now().toIso8601String(),
              status: 'pending',
              source: 'admin',
              publisher: 'JPI ARM',
              year: DateTime.now().year,
            );
            store.updatePost(post);
            setState(() => selectedId = post.id);
          },
          child: const Text('Yangi post'),
        ),
        const SizedBox(height: 12),
        for (final post in store.state.posts)
          ListTile(
            selected: selected?.id == post.id,
            title: Text(post.title),
            subtitle: Text('${post.authorName.isEmpty ? "Muallif yo‘q" : post.authorName} · ${post.kind} · ${post.status}${post.source == "user" ? " · user" : ""}'),
            onTap: () => setState(() => selectedId = post.id),
          ),
        if (selected != null) ...[
          const Divider(),
          TextField(
            decoration: const InputDecoration(labelText: 'Sarlavha', border: OutlineInputBorder()),
            controller: TextEditingController(text: selected.title),
            onChanged: (v) => selected!.title = v,
          ),
          const SizedBox(height: 8),
          TextField(
            decoration: const InputDecoration(labelText: 'Muallif (qo‘lda)', border: OutlineInputBorder()),
            controller: TextEditingController(text: selected.authorName),
            onChanged: (v) => selected!.authorName = v,
          ),
          const SizedBox(height: 8),
          TextField(
            decoration: const InputDecoration(labelText: 'Annotatsiya', border: OutlineInputBorder()),
            controller: TextEditingController(text: selected.annotation ?? ''),
            onChanged: (v) => selected!.annotation = v,
          ),
          const SizedBox(height: 8),
          TextField(
            decoration: const InputDecoration(labelText: 'Matn', border: OutlineInputBorder()),
            controller: TextEditingController(text: selected.body),
            onChanged: (v) => selected!.body = v,
            maxLines: 3,
          ),
          const SizedBox(height: 8),
          DropdownButtonFormField<String>(
            initialValue: selected.kind,
            decoration: const InputDecoration(labelText: 'Tur', border: OutlineInputBorder()),
            items: const [
              DropdownMenuItem(value: 'news', child: Text('Yangilik')),
              DropdownMenuItem(value: 'announce', child: Text('E’lon')),
              DropdownMenuItem(value: 'book', child: Text('Kitob')),
              DropdownMenuItem(value: 'message', child: Text('Xabar')),
            ],
            onChanged: (v) {
              selected!.kind = v ?? 'announce';
              store.updatePost(selected);
            },
          ),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('PDF / fayllar to‘liq'),
            value: selected.pdfReady,
            onChanged: (v) {
              selected!.pdfReady = v;
              store.updatePost(selected);
            },
          ),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('FA admin shartnomasi / QR + FaceID'),
            value: selected.contractSigned,
            onChanged: (v) {
              selected!.contractSigned = v;
              selected.contractQr = v ? 'qr-${selected.id}' : null;
              store.updatePost(selected);
            },
          ),
          SwitchListTile(
            contentPadding: EdgeInsets.zero,
            title: const Text('Sahifa rasmlari (1–4)'),
            value: selected.pageImages.isNotEmpty,
            onChanged: (v) {
              selected!.pageImages = v ? ['page-1'] : <String>[];
              store.updatePost(selected);
            },
          ),
          Wrap(
            spacing: 8,
            children: [
              FilledButton(onPressed: () => _publish(store, selected!), child: const Text('Nashr')),
              OutlinedButton(
                onPressed: () {
                  selected!.status = 'pending';
                  store.updatePost(selected);
                },
                child: const Text('Tekshiruv'),
              ),
              OutlinedButton(
                onPressed: () {
                  selected!.status = 'rejected';
                  store.updatePost(selected);
                },
                child: const Text('Rad'),
              ),
              IconButton(onPressed: () => store.removePost(selected!.id), icon: const Icon(Icons.delete_outline)),
            ],
          ),
        ],
        if (store.state.posts.isEmpty) const Text('Hozircha post yo‘q.'),
      ],
    );
  }
}
