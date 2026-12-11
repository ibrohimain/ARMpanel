import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../data/services/dm_store.dart';
import '../../../domain/models/profile.dart';
import '../session/session_controller.dart';
import 'post_detail_sheet.dart';

class CommunityView extends StatefulWidget {
  const CommunityView({super.key});

  @override
  State<CommunityView> createState() => _CommunityViewState();
}

class _CommunityViewState extends State<CommunityView> with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  List<PublicMember> members = [];
  List<MemberActivity> feed = [];
  List<MemberActivity> messages = [];
  List<({String peerId, DmMessage last})> dmPeers = [];
  Set<String> following = {};

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 3, vsync: this);
    _load();
  }

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final session = context.read<SessionController>();
    final people = await session.social.listMembers();
    final ids = await session.social.following();
    final items = await session.social.feed();
    final msgs = await session.social.messageFeed();
    final peers = session.profile == null ? <({String peerId, DmMessage last})>[] : await listDmPeers(session.profile!.id);
    if (!mounted) return;
    setState(() {
      members = people.where((item) => item.id != session.profile?.id).toList();
      following = ids.toSet();
      feed = items;
      messages = msgs;
      dmPeers = peers;
    });
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    return Column(
      children: [
        Padding(
          padding: const EdgeInsets.fromLTRB(16, 14, 16, 0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text('Jamiyat', style: Theme.of(context).textTheme.labelLarge?.copyWith(color: const Color(0xFFC4A35A), fontWeight: FontWeight.w700)),
              Text('Hamjamiyat', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
              const SizedBox(height: 4),
              const Text('Resurslar, like, izoh, PDF. A’zolarga obuna — kuzatish. Xabarlar ham jamiyatdan.'),
              TabBar(
                controller: _tabs,
                labelColor: const Color(0xFF1B3F34),
                tabs: const [
                  Tab(text: 'Lenta'),
                  Tab(text: 'A’zolar'),
                  Tab(text: 'Xabarlar'),
                ],
              ),
            ],
          ),
        ),
        Expanded(
          child: TabBarView(
            controller: _tabs,
            children: [
              _FeedTab(feed: feed, members: members, onChanged: _load),
              _PeopleTab(
                members: members,
                following: following,
                profile: session.profile,
                onFollow: (member) async {
                  if (session.profile == null) {
                    context.push('/royxat');
                    return;
                  }
                  await session.social.toggleFollow(member, session.profile!.id);
                  await session.refreshUnread();
                  await _load();
                },
              ),
              _MessagesHub(
                communityMessages: messages,
                peers: dmPeers,
                profile: session.profile,
                members: members,
                onChanged: _load,
              ),
            ],
          ),
        ),
      ],
    );
  }
}

class _FeedTab extends StatelessWidget {
  const _FeedTab({required this.feed, required this.members, required this.onChanged});
  final List<MemberActivity> feed;
  final List<PublicMember> members;
  final Future<void> Function() onChanged;

  @override
  Widget build(BuildContext context) {
    if (feed.isEmpty) {
      return ListView(padding: const EdgeInsets.all(16), children: const [Text('Hali e’lon yo‘q.')]);
    }
    return GridView.builder(
      padding: const EdgeInsets.fromLTRB(12, 12, 12, 20),
      itemCount: feed.length,
      gridDelegate: const /* fixed 2-up feed */ SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 2,
        crossAxisSpacing: 10,
        mainAxisSpacing: 10,
        childAspectRatio: 0.62,
      ),
      itemBuilder: (context, index) {
        final item = feed[index];
        PublicMember? author;
        for (final m in members) {
          if (m.id == item.authorId) author = m;
        }
        return Card(
          clipBehavior: Clip.antiAlias,
          margin: EdgeInsets.zero,
          elevation: 0,
          color: const Color(0xFFFFFAF2),
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16), side: const BorderSide(color: Color(0xFFD9D0C2))),
          child: InkWell(
            onTap: () async {
              await openPostDetail(context, item, author: author);
              await onChanged();
            },
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.stretch,
              children: [
                AspectRatio(
                  aspectRatio: 4 / 3,
                  child: item.coverImage != null
                      ? Image.network(item.coverImage!, fit: BoxFit.cover)
                      : Container(color: const Color(0xFFDCE8DF)),
                ),
                Expanded(
                  child: Padding(
                    padding: const EdgeInsets.fromLTRB(10, 8, 10, 10),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(item.kindLabel, style: const TextStyle(color: Color(0xFFC4A35A), fontWeight: FontWeight.w700, fontSize: 11)),
                        Text(item.title, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 14)),
                        Text(item.annotation ?? item.body, maxLines: 2, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11, color: Color(0xFF4D5B53))),
                        const Spacer(),
                        Row(
                          children: [
                            const Icon(Icons.visibility_outlined, size: 14, color: Color(0xFF4D5B53)),
                            const SizedBox(width: 3),
                            Text('${item.views}', style: const TextStyle(fontSize: 11)),
                            const SizedBox(width: 8),
                            const Icon(Icons.favorite_border, size: 14, color: Color(0xFF4D5B53)),
                            const SizedBox(width: 3),
                            Text('${item.likes}', style: const TextStyle(fontSize: 11)),
                            const Spacer(),
                            if (item.pdfUrl != null) const Icon(Icons.picture_as_pdf_outlined, size: 16, color: Color(0xFF8D6418)),
                          ],
                        ),
                      ],
                    ),
                  ),
                ),
              ],
            ),
          ),
        );
      },
    );
  }
}

class _PeopleTab extends StatelessWidget {
  const _PeopleTab({
    required this.members,
    required this.following,
    required this.profile,
    required this.onFollow,
  });

  final List<PublicMember> members;
  final Set<String> following;
  final Profile? profile;
  final Future<void> Function(PublicMember member) onFollow;

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    return GridView.builder(
      padding: const EdgeInsets.all(12),
      itemCount: members.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 3,
        mainAxisSpacing: 10,
        crossAxisSpacing: 10,
        childAspectRatio: 0.72,
      ),
      itemBuilder: (context, index) {
        final member = members[index];
        final isFollow = following.contains(member.id);
        return Material(
          color: const Color(0xFFFFFAF2),
          borderRadius: BorderRadius.circular(14),
          child: InkWell(
            borderRadius: BorderRadius.circular(14),
            onTap: () => context.push('/foydalanuvchi/${member.id}'),
            child: Padding(
              padding: const EdgeInsets.all(8),
              child: Column(
                children: [
                  CircleAvatar(
                    radius: 26,
                    backgroundColor: const Color(0xFF1B3F34),
                    foregroundColor: Colors.white,
                    child: Text(member.firstName.isNotEmpty ? member.firstName[0] : '?', style: const TextStyle(fontWeight: FontWeight.w700)),
                  ),
                  const SizedBox(height: 6),
                  Text(member.fullName, maxLines: 2, overflow: TextOverflow.ellipsis, textAlign: TextAlign.center, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 11, height: 1.15)),
                  Text(member.roleLabel, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 10, color: Color(0xFF4D5B53))),
                  Text(
                    '${session.social.followerCount(member.id, selfId: profile?.id)}',
                    style: const TextStyle(fontSize: 10, color: Color(0xFF4D5B53)),
                  ),
                  const Spacer(),
                  SizedBox(
                    width: double.infinity,
                    height: 28,
                    child: FilledButton(
                      style: FilledButton.styleFrom(
                        padding: EdgeInsets.zero,
                        textStyle: const TextStyle(fontSize: 11, fontWeight: FontWeight.w600),
                        backgroundColor: isFollow ? const Color(0xFFDCE8DF) : const Color(0xFF8D6418),
                        foregroundColor: isFollow ? const Color(0xFF1B3F34) : const Color(0xFFFFFAF2),
                      ),
                      onPressed: profile == null ? () => context.push('/royxat') : () => onFollow(member),
                      child: Text(isFollow ? 'Kuzatyapsiz' : 'Obuna'),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}

class _MessagesHub extends StatelessWidget {
  const _MessagesHub({
    required this.communityMessages,
    required this.peers,
    required this.profile,
    required this.members,
    required this.onChanged,
  });

  final List<MemberActivity> communityMessages;
  final List<({String peerId, DmMessage last})> peers;
  final Profile? profile;
  final List<PublicMember> members;
  final Future<void> Function() onChanged;

  @override
  Widget build(BuildContext context) {
    return ListView(
      padding: const EdgeInsets.fromLTRB(12, 12, 12, 20),
      children: [
        Text('Jamiyat xabarlari', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
        const Text('A’zolar chiqargan xabarlar — like va izoh ochiq.'),
        const SizedBox(height: 8),
        if (communityMessages.isEmpty) const Text('Hali xabar yo‘q.'),
        for (final item in communityMessages)
          Card(
            margin: const EdgeInsets.only(bottom: 8),
            color: const Color(0xFFFFFAF2),
            child: ListTile(
              leading: item.coverImage == null
                  ? const CircleAvatar(child: Icon(Icons.campaign_outlined))
                  : ClipRRect(
                      borderRadius: BorderRadius.circular(8),
                      child: Image.network(item.coverImage!, width: 48, height: 48, fit: BoxFit.cover),
                    ),
              title: Text(item.title, maxLines: 1, overflow: TextOverflow.ellipsis),
              subtitle: Text('${item.views} ko‘rish · ${item.likes} like · ${item.comments.length} izoh'),
              onTap: () async {
                PublicMember? author;
                for (final m in members) {
                  if (m.id == item.authorId) author = m;
                }
                await openPostDetail(context, item, author: author);
                await onChanged();
              },
            ),
          ),
        const SizedBox(height: 12),
        Text('Shaxsiy suhbatlar', style: Theme.of(context).textTheme.titleMedium?.copyWith(fontWeight: FontWeight.w700)),
        if (profile == null)
          FilledButton(onPressed: () => context.push('/royxat'), child: const Text('Profil ochish'))
        else if (peers.isEmpty)
          const Text('Hali suhbat yo‘q. A’zolarga obuna bo‘lib yozing.')
        else
          for (final item in peers)
            Builder(
              builder: (context) {
                PublicMember? peer;
                for (final m in members) {
                  if (m.id == item.peerId) peer = m;
                }
                final title = item.peerId == 'arm-library' ? 'ARM Kutubxona' : (peer?.fullName ?? item.peerId);
                return ListTile(
                  contentPadding: EdgeInsets.zero,
                  leading: CircleAvatar(
                    backgroundColor: const Color(0xFF1B3F34),
                    foregroundColor: Colors.white,
                    child: Text(title.isNotEmpty ? title[0] : '?'),
                  ),
                  title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
                  subtitle: Text(item.last.text, maxLines: 1, overflow: TextOverflow.ellipsis),
                  onTap: () => context.push('/xabar/${item.peerId}'),
                );
              },
            ),
      ],
    );
  }
}

class PublicMemberView extends StatefulWidget {
  const PublicMemberView({required this.id, super.key});
  final String id;

  @override
  State<PublicMemberView> createState() => _PublicMemberViewState();
}

class _PublicMemberViewState extends State<PublicMemberView> {
  PublicMember? member;
  var following = false;
  var followers = 0;
  var followingCount = 0;
  List<MemberActivity> feed = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final session = context.read<SessionController>();
    final found = await session.social.findMember(widget.id);
    final isFollow = found == null ? false : await session.social.isFollowing(found.id);
    final count = found == null ? 0 : await session.social.followingCount(found.id, selfId: session.profile?.id);
    final posts = await session.social.activitiesForAuthor(widget.id);
    if (!mounted) return;
    setState(() {
      member = found;
      following = isFollow;
      followers = found == null ? 0 : session.social.followerCount(found.id, selfId: session.profile?.id);
      followingCount = count;
      feed = posts.where((p) => p.status == 'published').toList();
    });
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    final person = member;
    if (person == null) return const Center(child: Text('Foydalanuvchi topilmadi'));
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            CircleAvatar(
              radius: 36,
              backgroundColor: const Color(0xFF1B3F34),
              foregroundColor: Colors.white,
              child: Text(person.firstName.isNotEmpty ? person.firstName[0] : '?', style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700)),
            ),
            const SizedBox(width: 16),
            Expanded(
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(person.fullName, style: Theme.of(context).textTheme.titleLarge?.copyWith(fontWeight: FontWeight.w700)),
                  Text(person.roleLabel),
                  Text('$followers obunachi · $followingCount obuna · ${feed.length} post', style: const TextStyle(fontSize: 12)),
                ],
              ),
            ),
          ],
        ),
        const SizedBox(height: 10),
        Text(person.bio ?? '', style: const TextStyle(color: Color(0xFF4D5B53))),
        const SizedBox(height: 12),
        if (session.profile != null && session.profile!.id != person.id)
          Row(
            children: [
              Expanded(
                child: FilledButton(
                  onPressed: () async {
                    await session.social.toggleFollow(person, session.profile!.id);
                    await session.refreshUnread();
                    await _load();
                  },
                  child: Text(following ? 'Kuzatyapsiz' : 'Obuna bo‘lish'),
                ),
              ),
              const SizedBox(width: 8),
              if (following)
                Expanded(
                  child: OutlinedButton(onPressed: () => context.push('/xabar/${person.id}'), child: const Text('Xabar')),
                ),
            ],
          ),
        const SizedBox(height: 16),
        Text('Postlar', style: Theme.of(context).textTheme.titleMedium),
        const SizedBox(height: 8),
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: feed.length,
          gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: 3,
            mainAxisSpacing: 3,
            crossAxisSpacing: 3,
          ),
          itemBuilder: (context, index) {
            final item = feed[index];
            return InkWell(
              onTap: () async {
                await openPostDetail(context, item, author: person);
                await _load();
              },
              child: item.coverImage != null
                  ? Image.network(item.coverImage!, fit: BoxFit.cover)
                  : Container(
                      color: const Color(0xFFDCE8DF),
                      alignment: Alignment.center,
                      child: Text(item.kindLabel, style: const TextStyle(fontSize: 10)),
                    ),
            );
          },
        ),
        if (feed.isEmpty) const Text('Hozircha e’lon yo‘q.'),
      ],
    );
  }
}

class DmView extends StatefulWidget {
  const DmView({required this.id, super.key});
  final String id;

  @override
  State<DmView> createState() => _DmViewState();
}

class _DmViewState extends State<DmView> {
  PublicMember? peer;
  List<DmMessage> messages = [];
  var following = false;
  final _text = TextEditingController();
  bool get isSystem => widget.id == 'arm-library';

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _text.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    final session = context.read<SessionController>();
    final found = isSystem ? null : await session.social.findMember(widget.id);
    final isFollow = found == null || session.profile == null ? isSystem : await session.social.isFollowing(found.id);
    final thread = session.profile == null
        ? <DmMessage>[]
        : await loadThread(session.profile!.id, widget.id);
    if (session.profile != null) {
      await markThreadRead(session.profile!.id, widget.id);
    }
    if (!mounted) return;
    setState(() {
      peer = found;
      following = isFollow;
      messages = thread;
    });
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    if (session.profile == null) {
      return Center(child: FilledButton(onPressed: () => context.push('/royxat'), child: const Text('Profil ochish')));
    }
    final title = isSystem ? 'ARM Kutubxona' : (peer?.fullName ?? 'Foydalanuvchi');
    return Column(
      children: [
        ListTile(
          title: Text(title, style: const TextStyle(fontWeight: FontWeight.w700)),
          subtitle: Text(isSystem ? 'PDF va tizim xabarlari' : (following ? 'Obuna · yozishingiz mumkin' : 'Avval obuna bo‘ling')),
          trailing: peer == null ? null : TextButton(onPressed: () => context.push('/foydalanuvchi/${peer!.id}'), child: const Text('Profil')),
        ),
        if (!following && !isSystem)
          Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: FilledButton(
              onPressed: peer == null
                  ? null
                  : () async {
                      await session.social.toggleFollow(peer!, session.profile!.id);
                      await _load();
                    },
              child: const Text('Obuna bo‘lish'),
            ),
          ),
        Expanded(
          child: ListView.builder(
            padding: const EdgeInsets.all(16),
            itemCount: messages.length,
            itemBuilder: (context, index) {
              final item = messages[index];
              final mine = item.fromId == session.profile!.id;
              return Align(
                alignment: mine ? Alignment.centerRight : Alignment.centerLeft,
                child: Container(
                  margin: const EdgeInsets.only(bottom: 8),
                  padding: const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                  decoration: BoxDecoration(
                    color: mine ? const Color(0xFFDCE8DF) : const Color(0xFFFFFAF2),
                    borderRadius: BorderRadius.circular(12),
                    border: Border.all(color: const Color(0xFFD9D0C2)),
                  ),
                  child: Text(item.text),
                ),
              );
            },
          ),
        ),
        if (following && !isSystem)
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.fromLTRB(12, 0, 12, 12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _text,
                      decoration: const InputDecoration(hintText: 'Xabar yozing...', border: OutlineInputBorder()),
                    ),
                  ),
                  const SizedBox(width: 8),
                  FilledButton(
                    onPressed: () async {
                      final sent = await sendDm(
                        fromId: session.profile!.id,
                        toId: widget.id,
                        text: _text.text,
                        fromName: session.profile!.fullName,
                      );
                      if (sent == null) return;
                      _text.clear();
                      await _load();
                    },
                    child: const Text('Yuborish'),
                  ),
                ],
              ),
            ),
          ),
      ],
    );
  }
}

class CardView extends StatefulWidget {
  const CardView({required this.id, super.key});
  final String id;

  @override
  State<CardView> createState() => _CardViewState();
}

class _CardViewState extends State<CardView> {
  PublicMember? member;

  @override
  void initState() {
    super.initState();
    context.read<SessionController>().social.findMember(widget.id).then((value) {
      if (mounted) setState(() => member = value);
    });
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    final person = member;
    if (person == null) return const Center(child: Text('Karta topilmadi'));
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Text('Elektron karta', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
        Text(person.cardNumber, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18)),
        const SizedBox(height: 12),
        Center(child: Image.network(session.social.cardQrUrl(person.id), width: 200, height: 200)),
        const SizedBox(height: 12),
        Text(person.fullName, style: const TextStyle(fontWeight: FontWeight.w700, fontSize: 18)),
        Text('${person.countryName}, ${person.region}, ${person.district}'),
        Text('${person.dialCode} ${person.phone}'),
        Text(person.email),
        Text(person.telegram),
        Text(person.roleLabel),
        const SizedBox(height: 12),
        FilledButton(onPressed: () => context.push('/foydalanuvchi/${person.id}'), child: const Text('Ochiq profil')),
      ],
    );
  }
}

class NotificationsView extends StatefulWidget {
  const NotificationsView({super.key});

  @override
  State<NotificationsView> createState() => _NotificationsViewState();
}

class _NotificationsViewState extends State<NotificationsView> {
  List<AppNotification> items = [];

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    final session = context.read<SessionController>();
    final list = await session.social.notifications();
    if (!mounted) return;
    setState(() => items = list);
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    return ListView(
      padding: const EdgeInsets.all(16),
      children: [
        Row(
          children: [
            Expanded(
              child: Text('Bildirishnomalar', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700)),
            ),
            TextButton(
              onPressed: () async {
                final next = await session.social.markAllRead();
                await session.refreshUnread();
                if (!mounted) return;
                setState(() => items = next);
              },
              child: const Text('Barchasini o‘qildi'),
            ),
          ],
        ),
        if (items.isEmpty) const Text('Hozircha bildirishnoma yo‘q.'),
        for (final item in items)
          ListTile(
            contentPadding: EdgeInsets.zero,
            title: Text(item.title, style: TextStyle(fontWeight: item.read ? FontWeight.w500 : FontWeight.w700)),
            subtitle: Text(item.body),
            onTap: item.href == null ? null : () => context.push(item.href!),
          ),
      ],
    );
  }
}
