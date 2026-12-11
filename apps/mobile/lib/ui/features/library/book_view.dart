import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../data/book_meta.dart';
import '../../../data/catalog_data.dart';
import '../../../domain/models/profile.dart';
import '../../core/widgets.dart';
import '../session/session_controller.dart';
import 'access_actions.dart';

class BookView extends StatefulWidget {
  const BookView({required this.id, super.key});

  final String id;

  @override
  State<BookView> createState() => _BookViewState();
}

class _BookViewState extends State<BookView> {
  var img = 0;
  final _comment = TextEditingController();
  final _comments = <String>[];
  var likes = 0;
  var liked = false;
  String? note;

  @override
  void dispose() {
    _comment.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final book = findBook(widget.id);
    if (book == null) {
      return const Center(child: Text('Nashr topilmadi'));
    }
    final images = bookImages(book);
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Fond · ${bookTypeLabel(book)}', style: const TextStyle(color: Color(0xFFC4A35A), fontWeight: FontWeight.w700)),
        SizedBox(
          height: 280,
          child: PageView.builder(
            itemCount: images.length,
            onPageChanged: (v) => setState(() => img = v),
            itemBuilder: (_, i) => ClipRRect(
              borderRadius: BorderRadius.circular(16),
              child: Image.network(images[i], fit: BoxFit.cover),
            ),
          ),
        ),
        const SizedBox(height: 8),
        Text('${img + 1}/${images.length} rasm · ${book.format == 'print' ? 'Bosma' : 'Elektron'}', textAlign: TextAlign.center),
        const SizedBox(height: 12),
        Text(book.title, style: Theme.of(context).textTheme.headlineMedium),
        Text('${book.authors} · ${bookPublisher(book)} · ${book.year}'),
        Text(bookPeopleLine(book)),
        Text(bookPlace(book)),
        const SizedBox(height: 8),
        Text(book.summary),
        const SizedBox(height: 8),
        const Text('Annotatsiya', style: TextStyle(fontWeight: FontWeight.w700)),
        Text(book.sample),
        const SizedBox(height: 8),
        const Text('Mundarija', style: TextStyle(fontWeight: FontWeight.w700)),
        for (final item in book.contents) Text('· $item'),
        const SizedBox(height: 8),
        Text(
          book.isPaid ? money(book.price ?? 0) : 'Tekin · bron',
          style: const TextStyle(fontWeight: FontWeight.w700),
        ),
        const Text('Bron / xarid / yuklash admin ruxsatidan keyin ochiladi.'),
        if (note != null) ...[
          const SizedBox(height: 8),
          Text(note!, style: const TextStyle(color: Color(0xFF1B3F34), fontWeight: FontWeight.w600)),
        ],
        const SizedBox(height: 12),
        FilledButton(
          onPressed: () async {
            final action = book.isPaid ? 'purchase' : 'reserve';
            final ok = await ensureResourceApproved(
              context,
              book: book,
              action: action,
              detail: book.isPaid ? 'Sotib olish so‘rovi' : 'Bron so‘rovi',
            );
            if (!ok || !context.mounted) {
              setState(() => note = 'So‘rov yuborildi yoki tekshiruvda.');
              return;
            }
            if (book.isPaid) {
              context.push('/kutubxona/${book.id}/xarid');
              return;
            }
            await context.read<SessionController>().addRequest(
                  kind: RequestKind.purchase,
                  title: 'Bron: ${book.title}',
                  detail: 'Admin ruxsatidan keyin',
                );
            setState(() => note = 'Bron tasdiqlandi.');
          },
          child: Text(book.isPaid ? 'Sotib olish so‘rash' : 'Bron so‘rash'),
        ),
        const SizedBox(height: 8),
        OutlinedButton(
          onPressed: () async {
            final ok = await ensureResourceApproved(
              context,
              book: book,
              action: 'download',
              detail: 'Namuna yuklash so‘rovi',
            );
            if (!context.mounted) return;
            setState(() => note = ok ? 'Yuklash ruxsati bor.' : 'Yuklash so‘rovi yuborildi.');
          },
          child: const Text('Yuklab olish so‘rash'),
        ),
        const SizedBox(height: 8),
        Wrap(
          spacing: 8,
          children: [
            OutlinedButton(
              onPressed: () => setState(() {
                liked = !liked;
                likes += liked ? 1 : -1;
              }),
              child: Text(liked ? 'Unlike · $likes' : 'Like · $likes'),
            ),
            OutlinedButton(
              onPressed: () {
                Clipboard.setData(ClipboardData(text: 'https://arm.local/kutubxona/${book.id}?taklif=1'));
                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Taklif havolasi nusxa olindi')));
              },
              child: const Text('Ulashish'),
            ),
            OutlinedButton(
              onPressed: () {
                if (!ensureAccount(context, 'Qadash uchun profil kerak.')) return;
                ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Profilga qadaldi')));
              },
              child: const Text('Qadash'),
            ),
            OutlinedButton(
              onPressed: () {
                if (!ensureAccount(context, 'Obuna uchun profil kerak.')) return;
                ScaffoldMessenger.of(context).showSnackBar(SnackBar(content: Text('${book.authors} ga obuna')));
              },
              child: const Text('Muallifga obuna'),
            ),
          ],
        ),
        const SizedBox(height: 12),
        const Text('Izohlar', style: TextStyle(fontWeight: FontWeight.w700)),
        TextField(
          controller: _comment,
          decoration: const InputDecoration(hintText: 'Izoh yozing...', border: OutlineInputBorder()),
        ),
        const SizedBox(height: 8),
        FilledButton(
          onPressed: () {
            if (!ensureAccount(context, 'Izoh uchun profil kerak.')) return;
            if (_comment.text.trim().length < 2) return;
            setState(() {
              _comments.insert(0, _comment.text.trim());
              _comment.clear();
            });
          },
          child: const Text('Izoh yuborish'),
        ),
        for (final c in _comments) ListTile(contentPadding: EdgeInsets.zero, title: Text(c)),
      ],
    );
  }
}

class ReaderView extends StatelessWidget {
  const ReaderView({required this.id, super.key});

  final String id;

  @override
  Widget build(BuildContext context) {
    final book = findBook(id);
    if (book == null || book.isPaid) return const Center(child: Text('Namuna xona faqat ruxsat etilgan nashrlar uchun'));
    return ListView(
      padding: const EdgeInsets.all(20),
      children: [
        Text('Namuna (2–10 bet)', style: Theme.of(context).textTheme.titleLarge),
        Text(book.title, style: Theme.of(context).textTheme.headlineMedium),
        const SizedBox(height: 12),
        Text(book.sample, style: const TextStyle(fontSize: 18, height: 1.5)),
        const SizedBox(height: 12),
        const Text('To‘liq matn yuklanmaydi. Qonunga muvofiq faqat namuna ochiladi.'),
      ],
    );
  }
}

class PurchaseView extends StatefulWidget {
  const PurchaseView({required this.id, super.key});

  final String id;

  @override
  State<PurchaseView> createState() => _PurchaseViewState();
}

class _PurchaseViewState extends State<PurchaseView> {
  final _note = TextEditingController();
  var _done = false;
  var _blocked = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _gate());
  }

  Future<void> _gate() async {
    final book = findBook(widget.id);
    if (book == null) return;
    final ok = await ensureResourceApproved(
      context,
      book: book,
      action: 'purchase',
      detail: 'Sotib olish so‘rovi',
    );
    if (!mounted) return;
    if (!ok) setState(() => _blocked = true);
  }

  @override
  void dispose() {
    _note.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final book = findBook(widget.id);
    if (book == null || !book.isPaid || book.price == null) {
      return const Center(child: Text('Bu nashr sotuvda emas'));
    }
    if (_blocked) {
      return const Center(child: Text('Admin ruxsatini kuting. So‘rov yuborilgan.'));
    }
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text(book.title, style: Theme.of(context).textTheme.headlineMedium),
        Text('Narx ${money(book.price!)}. To‘lov admin ruxsatidan keyin.'),
        const SizedBox(height: 12),
        if (_done)
          const Text('Buyurtma saqlandi. To‘lov tasdiqlangach nashr beriladi.')
        else ...[
          TextField(
            controller: _note,
            maxLength: 400,
            decoration: const InputDecoration(labelText: 'Qisqa izoh', border: OutlineInputBorder()),
          ),
          FilledButton(
            onPressed: () async {
              final session = context.read<SessionController>();
              final ok = await ensureResourceApproved(
                context,
                book: book,
                action: 'purchase',
                detail: _note.text.trim(),
              );
              if (!ok || !mounted) return;
              await session.addRequest(
                kind: RequestKind.purchase,
                title: book.title,
                detail: '${money(book.price!)} · ${_note.text.trim()}',
              );
              if (mounted) setState(() => _done = true);
            },
            child: Text('${money(book.price!)} to‘lovli buyurtma'),
          ),
        ],
      ],
    );
  }
}
