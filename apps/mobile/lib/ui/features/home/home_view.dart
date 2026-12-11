import 'dart:async';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';
import 'package:shared_preferences/shared_preferences.dart';

import '../../../data/book_meta.dart';
import '../../../data/catalog_data.dart';
import '../../../domain/models/catalog.dart';
import '../../../domain/models/profile.dart';
import '../library/access_actions.dart';
import '../session/session_controller.dart';

const double _bookCardWidth = 156;
const double _bookCardHeight = 320;

class HomeView extends StatefulWidget {
  const HomeView({super.key});

  @override
  State<HomeView> createState() => _HomeViewState();
}

class _HomeViewState extends State<HomeView> {
  final _query = TextEditingController();
  var _users = baseUserCount;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    _loadUsers();
    _timer = Timer.periodic(const Duration(seconds: 4), (_) => _loadUsers());
  }

  Future<void> _loadUsers() async {
    final prefs = await SharedPreferences.getInstance();
    final value = prefs.getInt('jpi-arm-user-count') ?? baseUserCount;
    if (!mounted) return;
    setState(() => _users = value < baseUserCount ? baseUserCount : value);
  }

  @override
  void dispose() {
    _timer?.cancel();
    _query.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: EdgeInsets.zero,
      children: [
        _Hero(
          query: _query,
          onSearch: (value) {
            final q = value.trim();
            context.go(q.isEmpty ? '/kutubxona' : '/kutubxona?q=${Uri.encodeQueryComponent(q)}');
          },
        ),
        _Section(
          title: 'Kitoblar',
          child: GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: books.take(6).length,
            gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: 2,
              childAspectRatio: _bookCardWidth / _bookCardHeight,
              crossAxisSpacing: 10,
              mainAxisSpacing: 12,
            ),
            itemBuilder: (context, index) => CoverBookCard(book: books[index]),
          ),
        ),
        AutoBookCarousel(title: 'Yangi qo‘shilgan adabiyotlar', books: newestBooks()),
        AutoBookCarousel(title: 'Eng ko‘p ko‘rilgan kitoblar', books: mostViewedBooks(), ranked: true),
        AutoBookCarousel(title: 'Haftaning top 10 kitobi', books: mostViewedBooks(), ranked: true),
        AutoBookCarousel(title: 'Oyning top 10 kitobi', books: mostViewedBooks(10), ranked: true),
        AutoBookCarousel(title: 'Yilning top 100 kitobi', books: mostViewedBooks(12), ranked: true),
        _Section(
          title: 'Biz haqimizda',
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text(centerAbout),
              const SizedBox(height: 8),
              Text(centerAddress),
              Text('Ish soati: $centerHours'),
              const SizedBox(height: 12),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  _StatChip(label: 'Kitoblar', value: '${books.length}'),
                  _StatChip(label: 'Ish soati', value: centerHours),
                  _StatChip(label: 'Filial', value: '$centerBranches'),
                  _StatChip(label: 'Foydalanuvchilar', value: '$_users'),
                ],
              ),
            ],
          ),
        ),
        _Section(
          title: halls.first.name,
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(halls.first.note),
              Text('${halls.first.floor} · ${halls.first.seats} joy · ${halls.first.hours}'),
              const SizedBox(height: 8),
              FilledButton(onPressed: () => context.go('/zallar'), child: const Text('Joy bron qilish')),
            ],
          ),
        ),
        _Section(
          title: 'Yangiliklar',
          child: Column(
            children: [
              for (final item in coveredNews)
                Padding(
                  padding: const EdgeInsets.only(bottom: 12),
                  child: InkWell(
                    onTap: () => context.push(item.to),
                    borderRadius: BorderRadius.circular(14),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        ClipRRect(
                          borderRadius: BorderRadius.circular(14),
                          child: Image.network(item.image, height: 168, width: double.infinity, fit: BoxFit.cover),
                        ),
                        const SizedBox(height: 8),
                        Text(
                          '${item.date}${item.time != null ? ' · ${item.time}' : ''}',
                          style: const TextStyle(fontSize: 12, color: Color(0xFF8A6A28), fontWeight: FontWeight.w700),
                        ),
                        Text(item.title, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 16)),
                        Text(item.lead, style: const TextStyle(fontSize: 13, color: Color(0xFF4D5B53))),
                        if (item.editorName != null)
                          Text('Muharrir: ${item.editorName}', style: const TextStyle(fontSize: 12)),
                      ],
                    ),
                  ),
                ),
            ],
          ),
        ),
        const SizedBox(height: 24),
      ],
    );
  }
}

class _Hero extends StatelessWidget {
  const _Hero({required this.query, required this.onSearch});

  final TextEditingController query;
  final ValueChanged<String> onSearch;

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 360,
      child: Stack(
        fit: StackFit.expand,
        children: [
          Image.network(
            'https://images.unsplash.com/photo-1507842217343-583bb7270b66?auto=format&fit=crop&w=1600&q=80',
            fit: BoxFit.cover,
          ),
          const DecoratedBox(
            decoration: BoxDecoration(
              gradient: LinearGradient(
                begin: Alignment.centerLeft,
                end: Alignment.centerRight,
                colors: [Color(0xCC0C1814), Color(0x660C1814)],
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.fromLTRB(16, 28, 16, 16),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Axborot resurs markazi',
                  style: Theme.of(context).textTheme.headlineSmall?.copyWith(color: const Color(0xFFFFFAF2)),
                ),
                const SizedBox(height: 8),
                Text(
                  'Bilim ochiq. Kitob profilingiz bilan.',
                  style: Theme.of(context).textTheme.titleMedium?.copyWith(color: const Color(0xFFFFFAF2)),
                ),
                const SizedBox(height: 8),
                const Text(
                  'Fondni ko‘ring. O‘qish va xarid uchun profil ochiladi.',
                  style: TextStyle(color: Color(0xE6F6F1E6)),
                ),
                const Spacer(),
                TextField(
                  controller: query,
                  style: const TextStyle(color: Color(0xFF17211C)),
                  decoration: InputDecoration(
                    filled: true,
                    fillColor: const Color(0xFFFFFAF2),
                    hintText: 'Nashr qidirish',
                    border: OutlineInputBorder(borderRadius: BorderRadius.circular(999), borderSide: BorderSide.none),
                  ),
                  onSubmitted: onSearch,
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

class _Section extends StatelessWidget {
  const _Section({required this.title, required this.child});

  final String title;
  final Widget child;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(16, 18, 16, 0),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(title, style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
          const SizedBox(height: 10),
          child,
        ],
      ),
    );
  }
}

class AutoBookCarousel extends StatefulWidget {
  const AutoBookCarousel({required this.title, required this.books, this.ranked = false, super.key});

  final String title;
  final List<Book> books;
  final bool ranked;

  @override
  State<AutoBookCarousel> createState() => _AutoBookCarouselState();
}

class _AutoBookCarouselState extends State<AutoBookCarousel> {
  late final ScrollController _controller;
  Timer? _timer;
  var _paused = false;

  @override
  void initState() {
    super.initState();
    _controller = ScrollController();
    _timer = Timer.periodic(const Duration(milliseconds: 3200), (_) => _tick());
  }

  void _tick() {
    if (_paused || !mounted || !_controller.hasClients || widget.books.length < 2) return;
    final max = _controller.position.maxScrollExtent;
    final next = _controller.offset + (_bookCardWidth + 10);
    _controller.animateTo(
      next > max + 4 ? 0 : next,
      duration: const Duration(milliseconds: 520),
      curve: Curves.easeOutCubic,
    );
  }

  @override
  void dispose() {
    _timer?.cancel();
    _controller.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return _Section(
      title: widget.title,
      child: SizedBox(
        height: _bookCardHeight,
        child: NotificationListener<ScrollNotification>(
          onNotification: (notification) {
            if (notification is ScrollStartNotification) _paused = true;
            if (notification is ScrollEndNotification) _paused = false;
            return false;
          },
          child: ListView.separated(
            controller: _controller,
            scrollDirection: Axis.horizontal,
            physics: const BouncingScrollPhysics(),
            itemCount: widget.books.length,
            separatorBuilder: (_, __) => const SizedBox(width: 10),
            itemBuilder: (context, index) => SizedBox(
              width: _bookCardWidth,
              child: CoverBookCard(book: widget.books[index], rank: widget.ranked ? index + 1 : null),
            ),
          ),
        ),
      ),
    );
  }
}

class CoverBookCard extends StatelessWidget {
  const CoverBookCard({required this.book, this.rank, super.key});

  final Book book;
  final int? rank;

  void _openSheet(BuildContext context) {
    showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: const Color(0xFFF3ECDF),
      shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(20))),
      builder: (ctx) {
        final height = MediaQuery.sizeOf(ctx).height * 0.79;
        return SizedBox(
          height: height,
          child: BookSheet(book: book),
        );
      },
    );
  }

  Future<void> _primary(BuildContext context) async {
    final action = book.isPaid ? 'purchase' : 'reserve';
    final ok = await ensureResourceApproved(
      context,
      book: book,
      action: action,
      detail: book.isPaid ? 'Sotib olish so‘rovi' : 'Bron so‘rovi',
    );
    if (!ok || !context.mounted) return;
    if (book.isPaid) {
      context.push('/kutubxona/${book.id}/xarid');
      return;
    }
    await context.read<SessionController>().addRequest(
          kind: RequestKind.purchase,
          title: 'Bron: ${book.title}',
          detail: 'Admin ruxsatidan keyin · kutubxonada o‘qish yoki olish',
        );
    if (context.mounted) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Bron tasdiqlandi')));
    }
  }

  @override
  Widget build(BuildContext context) {
    final cover = bookImages(book).first;
    return Material(
      color: const Color(0xFFFFFAF2),
      borderRadius: BorderRadius.circular(14),
      child: InkWell(
        onTap: () => _openSheet(context),
        onLongPress: () => context.push('/kutubxona/${book.id}'),
        borderRadius: BorderRadius.circular(14),
        child: Padding(
          padding: const EdgeInsets.all(8),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            children: [
              Expanded(
                flex: 5,
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(10),
                  child: Stack(
                    fit: StackFit.expand,
                    children: [
                      Image.network(cover, fit: BoxFit.cover),
                      if (rank != null)
                        Positioned(
                          left: 6,
                          top: 6,
                          child: CircleAvatar(
                            radius: 11,
                            backgroundColor: const Color(0xFFFFFAF2),
                            child: Text('$rank', style: const TextStyle(fontSize: 11, fontWeight: FontWeight.w700)),
                          ),
                        ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 6),
              Text(book.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
              Text(book.authors, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: Color(0xFF4D5B53))),
              Text(book.summary, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, height: 1.25)),
              const SizedBox(height: 6),
              SizedBox(
                height: 36,
                child: FilledButton(
                  style: FilledButton.styleFrom(
                    backgroundColor: book.isPaid ? const Color(0xFFC4A35A) : const Color(0xFF1B3F34),
                    padding: const EdgeInsets.symmetric(horizontal: 8),
                    textStyle: const TextStyle(fontSize: 12, fontWeight: FontWeight.w700),
                  ),
                  onPressed: () => _primary(context),
                  child: Text(book.isPaid ? 'Sotib olish so‘rash' : 'Bron so‘rash'),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class BookSheet extends StatefulWidget {
  const BookSheet({required this.book, super.key});
  final Book book;

  @override
  State<BookSheet> createState() => _BookSheetState();
}

class _BookSheetState extends State<BookSheet> {
  var index = 0;

  @override
  Widget build(BuildContext context) {
    final images = bookImages(widget.book);
    return ListView(
      padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
      children: [
        Center(
          child: Container(width: 48, height: 4, decoration: BoxDecoration(color: Colors.black26, borderRadius: BorderRadius.circular(99))),
        ),
        const SizedBox(height: 12),
        SizedBox(
          height: 220,
          child: PageView.builder(
            itemCount: images.length,
            onPageChanged: (v) => setState(() => index = v),
            itemBuilder: (_, i) => ClipRRect(
              borderRadius: BorderRadius.circular(14),
              child: Image.network(images[i], fit: BoxFit.cover),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text('${index + 1}/${images.length} · rasmlarni suring', textAlign: TextAlign.center, style: const TextStyle(fontSize: 12)),
        const SizedBox(height: 10),
        Text(bookTypeLabel(widget.book), style: const TextStyle(color: Color(0xFFC4A35A), fontWeight: FontWeight.w700)),
        Text(widget.book.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700)),
        Text('${widget.book.authors} · ${bookPublisher(widget.book)} · ${widget.book.year}'),
        Text(bookPeopleLine(widget.book)),
        Text('${bookPlace(widget.book)} · ${widget.book.format == 'print' ? 'Bosma' : 'Elektron'}'),
        const SizedBox(height: 8),
        Text(widget.book.summary),
        const SizedBox(height: 8),
        const Text('Mundarija', style: TextStyle(fontWeight: FontWeight.w700)),
        for (final item in widget.book.contents) Text('· $item'),
        const SizedBox(height: 8),
        const Text('Bron/xarid admin ruxsatidan keyin. To‘liq PDF yuklanmaydi.'),
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () {
            Navigator.pop(context);
            context.push('/kutubxona/${widget.book.id}');
          },
          child: const Text('To‘liq sahifa'),
        ),
      ],
    );
  }
}

class _StatChip extends StatelessWidget {
  const _StatChip({required this.label, required this.value});

  final String label;
  final String value;

  @override
  Widget build(BuildContext context) {
    return Container(
      width: 140,
      padding: const EdgeInsets.all(10),
      decoration: BoxDecoration(color: const Color(0xFF1B3F34), borderRadius: BorderRadius.circular(12)),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(value, style: const TextStyle(color: Color(0xFFFFFAF2), fontSize: 16, fontWeight: FontWeight.w700)),
          Text(label, style: const TextStyle(color: Color(0xCCF6F1E6), fontSize: 12)),
        ],
      ),
    );
  }
}
