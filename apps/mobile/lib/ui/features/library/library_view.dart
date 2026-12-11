import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';

import '../../../data/book_meta.dart';
import '../../../data/catalog_data.dart';
import '../../../data/resource_types.dart';
import '../../../domain/models/catalog.dart';
import '../home/home_view.dart';

class LibraryView extends StatefulWidget {
  const LibraryView({this.initialQuery = '', super.key});

  final String initialQuery;

  @override
  State<LibraryView> createState() => _LibraryViewState();
}

class _LibraryViewState extends State<LibraryView> {
  late final TextEditingController _query;
  String _kind = 'all';
  String _format = 'all';
  String _field = 'all';
  String _resource = 'all';
  String _country = 'all';
  String _translation = 'all';

  @override
  void initState() {
    super.initState();
    _query = TextEditingController(text: widget.initialQuery);
  }

  @override
  void dispose() {
    _query.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final fields = ['all', ...{for (final book in books) book.field}];
    final countries = [
      'all',
      ...{
        for (final book in books) book.originCountry,
        for (final book in books)
          if (book.translationCountry != null) book.translationCountry!,
      },
    ];
    final q = _query.text.trim().toLowerCase();
    final visible = books.where((book) {
      final hay = bookSearchHay(book);
      final matchesQuery = q.isEmpty || hay.contains(q);
      final matchesKind = _kind == 'all' || (_kind == 'free' ? book.free : !book.free);
      final matchesFormat = _format == 'all' || _format == book.format;
      final matchesField = _field == 'all' || book.field == _field;
      final matchesType = _resource == 'all' || book.resourceType == _resource;
      final matchesCountry = _country == 'all' ||
          book.originCountry == _country ||
          book.translationCountry == _country;
      final matchesTranslation = _translation == 'all' ||
          (_translation == 'yes' ? book.isTranslation : !book.isTranslation);
      return matchesQuery &&
          matchesKind &&
          matchesFormat &&
          matchesField &&
          matchesType &&
          matchesCountry &&
          matchesTranslation;
    }).toList();

    final grouped = <String, List<Book>>{};
    for (final book in visible) {
      grouped.putIfAbsent(bookTypeLabel(book), () => []).add(book);
    }

    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 16, 16, 24),
      children: [
        Text('Fond', style: Theme.of(context).textTheme.labelLarge?.copyWith(color: const Color(0xFFC4A35A), fontWeight: FontWeight.w700)),
        Text('Elektron kutubxona', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        const SizedBox(height: 4),
        const Text('Resurs turi, format, mamlakat va tarjima bo‘yicha qidiring. Bron/xarid admin ruxsatidan keyin.'),
        const SizedBox(height: 12),
        TextField(
          controller: _query,
          decoration: const InputDecoration(
            labelText: 'Qidiruv (nom, muallif, tarjimon, mamlakat)',
            border: OutlineInputBorder(),
            filled: true,
            fillColor: Color(0xFFFFFAF2),
          ),
          onChanged: (_) => setState(() {}),
        ),
        const SizedBox(height: 10),
        Wrap(
          spacing: 8,
          runSpacing: 6,
          children: [
            _chip('Barchasi', _kind == 'all', () => setState(() => _kind = 'all')),
            _chip('Tekin', _kind == 'free', () => setState(() => _kind = 'free')),
            _chip('Pullik', _kind == 'sale', () => setState(() => _kind = 'sale')),
          ],
        ),
        const SizedBox(height: 6),
        Wrap(
          spacing: 8,
          runSpacing: 6,
          children: [
            _chip('Format: hammasi', _format == 'all', () => setState(() => _format = 'all')),
            _chip('Elektron', _format == 'electronic', () => setState(() => _format = 'electronic')),
            _chip('Bosma', _format == 'print', () => setState(() => _format = 'print')),
          ],
        ),
        const SizedBox(height: 6),
        Wrap(
          spacing: 8,
          runSpacing: 6,
          children: [
            _chip('Tarjima: hammasi', _translation == 'all', () => setState(() => _translation = 'all')),
            _chip('Tarjima', _translation == 'yes', () => setState(() => _translation = 'yes')),
            _chip('Asl', _translation == 'no', () => setState(() => _translation = 'no')),
          ],
        ),
        const SizedBox(height: 10),
        _dropdown(
          label: 'Yo‘nalish',
          value: _field,
          items: fields,
          labelOf: (v) => v == 'all' ? 'Barcha yo‘nalishlar' : v,
          onChanged: (v) => setState(() => _field = v),
        ),
        const SizedBox(height: 8),
        _dropdown(
          label: 'Resurs turi',
          value: _resource,
          items: ['all', ...resourceTypes.map((e) => e.id)],
          labelOf: (v) => v == 'all' ? 'Barcha resurslar' : resourceTypeLabel(v),
          onChanged: (v) => setState(() => _resource = v),
        ),
        const SizedBox(height: 8),
        _dropdown(
          label: 'Mamlakat',
          value: _country,
          items: countries,
          labelOf: (v) => v == 'all' ? 'Barcha mamlakatlar' : v,
          onChanged: (v) => setState(() => _country = v),
        ),
        const SizedBox(height: 12),
        SizedBox(
          height: 40,
          child: ListView.separated(
            scrollDirection: Axis.horizontal,
            itemCount: resourceTypes.length,
            separatorBuilder: (_, __) => const SizedBox(width: 8),
            itemBuilder: (context, index) {
              final item = resourceTypes[index];
              final active = _resource == item.id;
              return ChoiceChip(
                label: Text(item.label),
                selected: active,
                onSelected: (_) => setState(() => _resource = active ? 'all' : item.id),
              );
            },
          ),
        ),
        const SizedBox(height: 10),
        Text(
          '${visible.length} ta resurs topildi${_resource != 'all' ? ' · ${resourceTypeLabel(_resource)}' : ''}',
          style: const TextStyle(fontWeight: FontWeight.w600),
        ),
        const SizedBox(height: 10),
        if (visible.isEmpty)
          const Text('Bu filtr bo‘yicha nashr yo‘q.')
        else
          for (final entry in grouped.entries) ...[
            Row(
              children: [
                Expanded(child: Text(entry.key, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16))),
                Text('${entry.value.length} ta'),
              ],
            ),
            const SizedBox(height: 8),
            GridView.builder(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: entry.value.length,
              gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                crossAxisCount: 3,
                childAspectRatio: 104 / 230,
                crossAxisSpacing: 8,
                mainAxisSpacing: 10,
              ),
              itemBuilder: (context, index) => CoverBookCard(book: entry.value[index]),
            ),
            const SizedBox(height: 16),
          ],
        TextButton(onPressed: () => context.push('/ilmiy'), child: const Text('Ilmiy ko‘mak')),
      ],
    );
  }

  Widget _chip(String label, bool selected, VoidCallback onTap) {
    return ChoiceChip(label: Text(label), selected: selected, onSelected: (_) => onTap());
  }

  Widget _dropdown({
    required String label,
    required String value,
    required List<String> items,
    required String Function(String) labelOf,
    required ValueChanged<String> onChanged,
  }) {
    return InputDecorator(
      decoration: InputDecoration(
        labelText: label,
        border: const OutlineInputBorder(),
        filled: true,
        fillColor: const Color(0xFFFFFAF2),
      ),
      child: DropdownButtonHideUnderline(
        child: DropdownButton<String>(
          isExpanded: true,
          value: value,
          items: [
            for (final item in items) DropdownMenuItem(value: item, child: Text(labelOf(item))),
          ],
          onChanged: (v) => onChanged(v ?? 'all'),
        ),
      ),
    );
  }
}
