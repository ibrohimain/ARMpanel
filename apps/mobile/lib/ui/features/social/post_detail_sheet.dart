import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../data/services/dm_store.dart';
import '../../../domain/models/profile.dart';
import '../session/session_controller.dart';

Future<void> openPostDetail(BuildContext context, MemberActivity post, {PublicMember? author}) async {
  final session = context.read<SessionController>();
  MemberActivity display = post;
  try {
    final updated = await session.social.recordView(post.id);
    if (updated.id.isNotEmpty && updated.title.isNotEmpty) {
      display = updated;
    } else {
      display = MemberActivity(
        id: post.id,
        authorId: post.authorId,
        title: post.title,
        body: post.body,
        createdAt: post.createdAt,
        kind: post.kind,
        coverImage: post.coverImage,
        annotation: post.annotation,
        bookId: post.bookId,
        pdfUrl: post.pdfUrl,
        status: post.status,
        views: post.views + 1,
        likedBy: post.likedBy,
        comments: post.comments,
      );
    }
  } catch (_) {
    display = post;
  }
  if (!context.mounted) return;
  await showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    useSafeArea: true,
    backgroundColor: const Color(0xFFFFFAF2),
    shape: const RoundedRectangleBorder(borderRadius: BorderRadius.vertical(top: Radius.circular(22))),
    builder: (context) => _PostDetailSheet(initial: display, author: author),
  );
}

class _PostDetailSheet extends StatefulWidget {
  const _PostDetailSheet({required this.initial, this.author});
  final MemberActivity initial;
  final PublicMember? author;

  @override
  State<_PostDetailSheet> createState() => _PostDetailSheetState();
}

class _PostDetailSheetState extends State<_PostDetailSheet> {
  late MemberActivity post;
  final _comment = TextEditingController();

  static final _compactBtn = FilledButton.styleFrom(
    minimumSize: const Size(0, 40),
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
  );

  static final _compactOutline = OutlinedButton.styleFrom(
    minimumSize: const Size(0, 40),
    padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
    tapTargetSize: MaterialTapTargetSize.shrinkWrap,
  );

  @override
  void initState() {
    super.initState();
    post = widget.initial;
  }

  @override
  void dispose() {
    _comment.dispose();
    super.dispose();
  }

  Future<void> _reload() async {
    final next = await context.read<SessionController>().social.getActivity(post.id);
    if (next != null && next.title.isNotEmpty && mounted) {
      setState(() => post = next);
    }
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    final liked = session.profile != null && post.likedBy.contains(session.profile!.id);
    final bottom = MediaQuery.viewInsetsOf(context).bottom;
    final maxH = MediaQuery.sizeOf(context).height * 0.88;

    return SizedBox(
      height: maxH,
      child: Padding(
        padding: EdgeInsets.fromLTRB(16, 10, 16, 12 + bottom),
        child: Column(
          children: [
            Container(
              width: 40,
              height: 4,
              decoration: BoxDecoration(color: const Color(0xFFD9D0C2), borderRadius: BorderRadius.circular(99)),
            ),
            const SizedBox(height: 4),
            Row(
              children: [
                IconButton(
                  tooltip: 'Ortga',
                  visualDensity: VisualDensity.compact,
                  onPressed: () => Navigator.pop(context),
                  icon: const Icon(Icons.arrow_back),
                ),
                Expanded(
                  child: Text(
                    'Lenta · ${post.kindLabel}',
                    style: const TextStyle(color: Color(0xFFC4A35A), fontWeight: FontWeight.w700),
                  ),
                ),
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Ortga'),
                ),
              ],
            ),
            Expanded(
              child: ListView(
                children: [
                  const SizedBox(height: 8),
                  if (post.coverImage != null && post.coverImage!.isNotEmpty)
                    ClipRRect(
                      borderRadius: BorderRadius.circular(16),
                      child: AspectRatio(
                        aspectRatio: 16 / 10,
                        child: Image.network(
                          post.coverImage!,
                          fit: BoxFit.cover,
                          errorBuilder: (_, __, ___) => Container(color: const Color(0xFFDCE8DF)),
                        ),
                      ),
                    ),
                  const SizedBox(height: 12),
                  Text(post.title, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700)),
                  if (post.annotation != null && post.annotation!.isNotEmpty) ...[
                    const SizedBox(height: 4),
                    Text(post.annotation!, style: const TextStyle(fontStyle: FontStyle.italic, color: Color(0xFF4D5B53))),
                  ],
                  const SizedBox(height: 10),
                  Text(post.body, style: const TextStyle(height: 1.45)),
                  const SizedBox(height: 14),
                  Row(
                    children: [
                      CircleAvatar(
                        radius: 16,
                        backgroundColor: const Color(0xFF1B3F34),
                        foregroundColor: Colors.white,
                        child: Text(widget.author?.firstName.isNotEmpty == true ? widget.author!.firstName[0] : '?'),
                      ),
                      const SizedBox(width: 10),
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(widget.author?.fullName ?? 'Muallif', style: const TextStyle(fontWeight: FontWeight.w700)),
                            Text(
                              '${post.views} ko‘rish · ${post.likes} like · ${post.comments.length} izoh',
                              style: const TextStyle(fontSize: 12, color: Color(0xFF4D5B53)),
                            ),
                          ],
                        ),
                      ),
                      if (widget.author != null)
                        TextButton(
                          onPressed: () {
                            Navigator.pop(context);
                            context.push('/foydalanuvchi/${widget.author!.id}');
                          },
                          child: const Text('Profil'),
                        ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  Wrap(
                    spacing: 8,
                    runSpacing: 8,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      IconButton(
                        visualDensity: VisualDensity.compact,
                        onPressed: session.profile == null
                            ? () {
                                Navigator.pop(context);
                                context.push('/royxat');
                              }
                            : () async {
                                await session.social.toggleLike(post.id, session.profile!.id);
                                await _reload();
                              },
                        icon: Icon(liked ? Icons.favorite : Icons.favorite_border, color: liked ? const Color(0xFFB23A2D) : null),
                      ),
                      Text('${post.likes}'),
                      const SizedBox(width: 4),
                      const Icon(Icons.chat_bubble_outline, size: 18),
                      Text('${post.comments.length}'),
                      if (post.pdfUrl != null)
                        FilledButton.tonal(
                          style: _compactBtn,
                          onPressed: () async {
                            if (session.profile == null) {
                              Navigator.pop(context);
                              context.push('/royxat');
                              return;
                            }
                            await deliverPdfToChat(userId: session.profile!.id, title: post.title, pdfUrl: post.pdfUrl!);
                            if (!context.mounted) return;
                            Navigator.pop(context);
                            ScaffoldMessenger.of(context).showSnackBar(
                              const SnackBar(content: Text('PDF chatga yuborildi')),
                            );
                            context.push('/xabar/arm-library');
                          },
                          child: const Text('PDF yuklash'),
                        ),
                      if (post.bookId != null)
                        OutlinedButton(
                          style: _compactOutline,
                          onPressed: () {
                            Navigator.pop(context);
                            context.push('/kutubxona/${post.bookId}');
                          },
                          child: const Text('Kitob'),
                        ),
                    ],
                  ),
                  const Divider(height: 24),
                  Text('Izohlar', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
                  const SizedBox(height: 6),
                  if (post.comments.isEmpty) const Text('Hali izoh yo‘q. Birinchi bo‘lib yozing.'),
                  for (final c in post.comments.reversed)
                    Padding(
                      padding: const EdgeInsets.only(bottom: 10),
                      child: Row(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          CircleAvatar(
                            radius: 14,
                            backgroundColor: const Color(0xFFDCE8DF),
                            child: Text(c.userName.isNotEmpty ? c.userName[0] : '?', style: const TextStyle(fontSize: 12)),
                          ),
                          const SizedBox(width: 8),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(c.userName, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 13)),
                                Text(c.text),
                              ],
                            ),
                          ),
                        ],
                      ),
                    ),
                ],
              ),
            ),
            const SizedBox(height: 8),
            Row(
              children: [
                Expanded(
                  child: TextField(
                    controller: _comment,
                    decoration: const InputDecoration(
                      hintText: 'Izoh yozing...',
                      border: OutlineInputBorder(),
                      isDense: true,
                      contentPadding: EdgeInsets.symmetric(horizontal: 12, vertical: 10),
                    ),
                  ),
                ),
                const SizedBox(width: 8),
                FilledButton(
                  style: _compactBtn,
                  onPressed: () async {
                    if (session.profile == null) {
                      Navigator.pop(context);
                      context.push('/royxat');
                      return;
                    }
                    if (_comment.text.trim().isEmpty) return;
                    await session.social.addComment(
                      postId: post.id,
                      userId: session.profile!.id,
                      userName: session.profile!.fullName,
                      text: _comment.text,
                    );
                    _comment.clear();
                    await _reload();
                  },
                  child: const Text('Yuborish'),
                ),
              ],
            ),
          ],
        ),
      ),
    );
  }
}
