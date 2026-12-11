import 'dart:convert';

import 'package:flutter/material.dart';
import 'package:go_router/go_router.dart';
import 'package:provider/provider.dart';

import '../../../domain/models/profile.dart';
import '../session/session_controller.dart';
import '../social/post_detail_sheet.dart';

class ProfileView extends StatefulWidget {
  const ProfileView({super.key});

  @override
  State<ProfileView> createState() => _ProfileViewState();
}

class _ProfileViewState extends State<ProfileView> with SingleTickerProviderStateMixin {
  late final TabController _tabs;
  List<PublicMember> followingPeople = [];
  List<MemberActivity> myPosts = [];
  var followers = 0;
  var following = 0;

  @override
  void initState() {
    super.initState();
    _tabs = TabController(length: 3, vsync: this);
    _loadSocial();
  }

  @override
  void dispose() {
    _tabs.dispose();
    super.dispose();
  }

  Future<void> _loadSocial() async {
    final session = context.read<SessionController>();
    final profile = session.profile;
    if (profile == null) return;
    final ids = await session.social.following();
    final members = await session.social.listMembers();
    final posts = await session.social.activitiesForAuthor(profile.id, includePending: true);
    if (!mounted) return;
    setState(() {
      followingPeople = members.where((item) => ids.contains(item.id)).toList();
      followers = session.social.followerCount(profile.id, selfId: profile.id);
      following = ids.length;
      myPosts = posts;
    });
  }

  @override
  Widget build(BuildContext context) {
    final session = context.watch<SessionController>();
    final profile = session.profile;
    if (profile == null) {
      return ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Text('Hali profil yo‘q', style: Theme.of(context).textTheme.headlineMedium),
          const Text('Sahifalarni ko‘rish ochiq. Kitob, zal va jamiyat uchun profil yarating.'),
          const SizedBox(height: 12),
          FilledButton(onPressed: () => context.push('/royxat'), child: const Text('Profil yaratish')),
        ],
      );
    }

    final published = myPosts.where((p) => p.status == 'published').toList();
    final messages = myPosts.where((p) => p.kind == 'message').toList();
    final news = myPosts.where((p) => p.kind == 'news' || p.kind == 'announce').toList();

    return NestedScrollView(
      headerSliverBuilder: (context, _) => [
        SliverToBoxAdapter(
          child: Padding(
            padding: const EdgeInsets.fromLTRB(16, 12, 16, 0),
            child: Column(
              children: [
                Row(
                  children: [
                    Expanded(child: Text('Profil', style: Theme.of(context).textTheme.headlineSmall?.copyWith(fontWeight: FontWeight.w700))),
                    IconButton(
                      tooltip: 'Shaxsiy sozlamalar',
                      onPressed: () => context.push('/profil/sozlamalar'),
                      icon: const Icon(Icons.menu),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                Row(
                  children: [
                    ClipOval(
                      child: Image.memory(
                        base64Decode(profile.faceImage),
                        width: 86,
                        height: 86,
                        fit: BoxFit.cover,
                      ),
                    ),
                    const SizedBox(width: 18),
                    Expanded(
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceAround,
                        children: [
                          _Stat(value: '${published.length}', label: 'Post'),
                          _Stat(value: '$followers', label: 'Obunachi'),
                          _Stat(value: '$following', label: 'Obuna'),
                        ],
                      ),
                    ),
                  ],
                ),
                const SizedBox(height: 12),
                Align(
                  alignment: Alignment.centerLeft,
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Text(profile.fullName, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 16)),
                      Text(profile.roleLabel, style: const TextStyle(color: Color(0xFF4D5B53), fontSize: 13)),
                      if (profile.bio != null && profile.bio!.isNotEmpty)
                        Text(profile.bio!, style: const TextStyle(fontSize: 13)),
                      Text(profile.cardNumber, style: const TextStyle(fontSize: 12, color: Color(0xFF4D5B53))),
                    ],
                  ),
                ),
                const SizedBox(height: 12),
                Row(
                  children: [
                    Expanded(
                      child: OutlinedButton(
                        onPressed: () => context.push('/royxat?tahrir=1'),
                        child: const Text('Tahrirlash'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    Expanded(
                      child: FilledButton(
                        onPressed: () async {
                          await context.push('/profil/yangi-post');
                          await _loadSocial();
                        },
                        child: const Text('Yangi post'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    IconButton.filledTonal(
                      onPressed: () => context.push('/profil/sozlamalar'),
                      icon: const Icon(Icons.settings_outlined),
                    ),
                  ],
                ),
                const SizedBox(height: 8),
                if (followingPeople.isNotEmpty)
                  SizedBox(
                    height: 78,
                    child: ListView.separated(
                      scrollDirection: Axis.horizontal,
                      itemCount: followingPeople.length,
                      separatorBuilder: (_, __) => const SizedBox(width: 10),
                      itemBuilder: (context, index) {
                        final person = followingPeople[index];
                        return InkWell(
                          onTap: () => context.push('/foydalanuvchi/${person.id}'),
                          child: SizedBox(
                            width: 64,
                            child: Column(
                              children: [
                                CircleAvatar(
                                  radius: 22,
                                  backgroundColor: const Color(0xFF1B3F34),
                                  foregroundColor: Colors.white,
                                  child: Text(person.firstName.isNotEmpty ? person.firstName[0] : '?'),
                                ),
                                const SizedBox(height: 4),
                                Text(person.firstName, maxLines: 1, overflow: TextOverflow.ellipsis, style: const TextStyle(fontSize: 11)),
                              ],
                            ),
                          ),
                        );
                      },
                    ),
                  ),
                TabBar(
                  controller: _tabs,
                  labelColor: const Color(0xFF1B3F34),
                  tabs: const [
                    Tab(icon: Icon(Icons.grid_on_outlined), text: 'Postlar'),
                    Tab(icon: Icon(Icons.campaign_outlined), text: 'Xabarlar'),
                    Tab(icon: Icon(Icons.newspaper_outlined), text: 'Yangilik'),
                  ],
                ),
              ],
            ),
          ),
        ),
      ],
      body: TabBarView(
        controller: _tabs,
        children: [
          _PostGrid(posts: myPosts, onOpen: (p) async {
            await openPostDetail(context, p);
            await _loadSocial();
          }),
          _PostGrid(posts: messages, onOpen: (p) async {
            await openPostDetail(context, p);
            await _loadSocial();
          }),
          _PostGrid(posts: news, onOpen: (p) async {
            await openPostDetail(context, p);
            await _loadSocial();
          }),
        ],
      ),
    );
  }
}

class _Stat extends StatelessWidget {
  const _Stat({required this.value, required this.label});
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Text(value, style: const TextStyle(fontWeight: FontWeight.w800, fontSize: 18)),
        Text(label, style: const TextStyle(fontSize: 12, color: Color(0xFF4D5B53))),
      ],
    );
  }
}

class _PostGrid extends StatelessWidget {
  const _PostGrid({required this.posts, required this.onOpen});
  final List<MemberActivity> posts;
  final Future<void> Function(MemberActivity post) onOpen;

  @override
  Widget build(BuildContext context) {
    if (posts.isEmpty) {
      return const Center(child: Text('Hali kontent yo‘q. Yangi post qo‘shing.'));
    }
    return GridView.builder(
      padding: const EdgeInsets.all(2),
      itemCount: posts.length,
      gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: 3,
        mainAxisSpacing: 2,
        crossAxisSpacing: 2,
      ),
      itemBuilder: (context, index) {
        final item = posts[index];
        return InkWell(
          onTap: () => onOpen(item),
          child: Stack(
            fit: StackFit.expand,
            children: [
              item.coverImage != null
                  ? Image.network(item.coverImage!, fit: BoxFit.cover)
                  : Container(
                      color: const Color(0xFFDCE8DF),
                      alignment: Alignment.center,
                      padding: const EdgeInsets.all(6),
                      child: Text(item.title, maxLines: 3, textAlign: TextAlign.center, style: const TextStyle(fontSize: 11)),
                    ),
              if (item.status != 'published')
                Positioned(
                  left: 4,
                  top: 4,
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
                    decoration: BoxDecoration(color: Colors.black54, borderRadius: BorderRadius.circular(6)),
                    child: Text(item.status, style: const TextStyle(color: Colors.white, fontSize: 9)),
                  ),
                ),
              if (item.pdfUrl != null)
                const Positioned(right: 4, top: 4, child: Icon(Icons.picture_as_pdf, color: Colors.white, size: 16)),
            ],
          ),
        );
      },
    );
  }
}
