import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../data/catalog_data.dart';

class NewsView extends StatelessWidget {
  const NewsView({super.key});

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Yangiliklar', style: Theme.of(context).textTheme.headlineMedium),
        const Text('E’lonlar: sana, soat, muharrir va tushuntirish bilan.'),
        const SizedBox(height: 12),
        for (final item in coveredNews)
          Card(
            color: const Color(0xFFFFFAF2),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: () => context.push(item.to),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Image.network(item.image, height: 180, width: double.infinity, fit: BoxFit.cover),
                  Padding(
                    padding: const EdgeInsets.all(12),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          '${item.date}${item.time != null ? ' · ${item.time}' : ''}',
                          style: const TextStyle(color: Color(0xFF8A6A28), fontWeight: FontWeight.w700, fontSize: 12),
                        ),
                        Text(item.title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 17)),
                        Text(item.lead),
                        if (item.editorName != null) Text('Muharrir: ${item.editorName}', style: const TextStyle(fontSize: 12)),
                        Text('Ko‘rishlar: ${item.views}', style: const TextStyle(fontSize: 12, color: Color(0xFF4D5B53))),
                      ],
                    ),
                  ),
                ],
              ),
            ),
          ),
        for (final article in articles)
          ListTile(
            title: Text(article.title),
            subtitle: Text('${article.date}\n${article.lead}'),
            isThreeLine: true,
            onTap: () => context.push('/yangiliklar/${article.id}'),
          ),
      ],
    );
  }
}

class ArticleView extends StatelessWidget {
  const ArticleView({required this.id, super.key});

  final String id;

  @override
  Widget build(BuildContext context) {
    final covered = coveredNews.where((e) => e.to.endsWith('/$id') || e.id.contains(id)).toList();
    final article = findArticle(id);
    final item = covered.isNotEmpty ? covered.first : null;
    if (article == null && item == null) return const Center(child: Text('E’lon topilmadi'));

    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        if (item != null) ...[
          Image.network(item.image, height: 220, width: double.infinity, fit: BoxFit.cover),
          const SizedBox(height: 8),
          Text('${item.date}${item.time != null ? ' · ${item.time}' : ''}'),
          Text(item.title, style: Theme.of(context).textTheme.headlineMedium),
          Text(item.lead, style: const TextStyle(fontSize: 18)),
          if (item.editorName != null) Text('Muharrir: ${item.editorName}'),
          if (item.sources.isNotEmpty) Text('Manbalar: ${item.sources.join(', ')}'),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            children: [
              OutlinedButton(onPressed: () {}, child: Text('Like · ${item.views ~/ 10}')),
              OutlinedButton(onPressed: () {}, child: Text('Ko‘rishlar · ${item.views}')),
              OutlinedButton(onPressed: () {}, child: const Text('Ulashish')),
            ],
          ),
          const SizedBox(height: 12),
          const Text('Izohlar', style: TextStyle(fontWeight: FontWeight.w700)),
          const TextField(decoration: InputDecoration(hintText: 'Izoh yozing...', border: OutlineInputBorder())),
        ] else if (article != null) ...[
          Text(article.date),
          Text(article.title, style: Theme.of(context).textTheme.headlineMedium),
          const SizedBox(height: 8),
          Text(article.lead, style: const TextStyle(fontSize: 18)),
          const SizedBox(height: 8),
          Text(article.body),
        ],
      ],
    );
  }
}
