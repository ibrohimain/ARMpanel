import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../session/session_controller.dart';

class CreatePostView extends StatefulWidget {
  const CreatePostView({super.key});

  @override
  State<CreatePostView> createState() => _CreatePostViewState();
}

class _CreatePostViewState extends State<CreatePostView> {
  final _title = TextEditingController();
  final _body = TextEditingController();
  final _annotation = TextEditingController();
  final _image = TextEditingController();
  final _pdf = TextEditingController();
  String kind = 'announce';
  var saving = false;

  @override
  void dispose() {
    _title.dispose();
    _body.dispose();
    _annotation.dispose();
    _image.dispose();
    _pdf.dispose();
    super.dispose();
  }

  Future<void> _submit() async {
    final session = context.read<SessionController>();
    final profile = session.profile;
    if (profile == null) {
      context.push('/royxat');
      return;
    }
    if (_title.text.trim().isEmpty || _body.text.trim().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Sarlavha va matn majburiy.')));
      return;
    }
    setState(() => saving = true);
    await session.social.createUserPost(
      authorId: profile.id,
      title: _title.text,
      body: _body.text,
      kind: kind,
      coverImage: _image.text.trim().isEmpty ? null : _image.text.trim(),
      annotation: _annotation.text.trim().isEmpty ? null : _annotation.text.trim(),
      pdfUrl: _pdf.text.trim().isEmpty ? null : _pdf.text.trim(),
    );
    if (!mounted) return;
    setState(() => saving = false);
    ScaffoldMessenger.of(context).showSnackBar(
      const SnackBar(content: Text('Post tekshiruvga yuborildi')),
    );
    context.pop();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('Yangi post'),
        backgroundColor: const Color(0xFF1B3F34),
        foregroundColor: const Color(0xFFFFFAF2),
        leading: IconButton(
          tooltip: 'Ortga',
          icon: const Icon(Icons.arrow_back),
          onPressed: () => context.canPop() ? context.pop() : context.go('/profil'),
        ),
      ),
      body: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          const Text('Yangilik, e’lon, xabar yoki rasmli post. Admin tekshiruvidan keyin jamiyatda chiqadi.'),
          const SizedBox(height: 12),
          DropdownButtonFormField<String>(
            initialValue: kind,
            decoration: const InputDecoration(labelText: 'Tur', border: OutlineInputBorder()),
            items: const [
              DropdownMenuItem(value: 'news', child: Text('Yangilik')),
              DropdownMenuItem(value: 'announce', child: Text('E’lon')),
              DropdownMenuItem(value: 'message', child: Text('Xabar')),
              DropdownMenuItem(value: 'book', child: Text('Resurs / kitob')),
            ],
            onChanged: (v) => setState(() => kind = v ?? 'announce'),
          ),
          const SizedBox(height: 10),
          TextField(controller: _title, decoration: const InputDecoration(labelText: 'Sarlavha', border: OutlineInputBorder())),
          const SizedBox(height: 10),
          TextField(controller: _annotation, decoration: const InputDecoration(labelText: 'Qisqa annotatsiya', border: OutlineInputBorder())),
          const SizedBox(height: 10),
          TextField(controller: _body, maxLines: 5, decoration: const InputDecoration(labelText: 'Matn', border: OutlineInputBorder())),
          const SizedBox(height: 10),
          TextField(
            controller: _image,
            decoration: const InputDecoration(
              labelText: 'Rasm URL',
              hintText: 'https://...',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 10),
          TextField(
            controller: _pdf,
            decoration: const InputDecoration(
              labelText: 'PDF URL (ixtiyoriy)',
              hintText: 'Yuklab olish uchun',
              border: OutlineInputBorder(),
            ),
          ),
          const SizedBox(height: 16),
          FilledButton(
            onPressed: saving ? null : _submit,
            child: Text(saving ? 'Yuborilmoqda...' : 'Tekshiruvga yuborish'),
          ),
        ],
      ),
    );
  }
}
