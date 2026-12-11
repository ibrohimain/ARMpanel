enum Occupation { study, work, guest }

enum InstitutionKind { maktab, kollej, institut, universitet }

enum RequestKind { hall, science, contact, purchase }

class Profile {
  const Profile({
    required this.id,
    required this.cardNumber,
    required this.firstName,
    required this.lastName,
    required this.patronymic,
    required this.countryId,
    required this.countryName,
    required this.region,
    required this.district,
    required this.dialCode,
    required this.phone,
    required this.email,
    required this.telegram,
    required this.occupation,
    required this.faceVerified,
    required this.livenessVerified,
    required this.faceImage,
    required this.createdAt,
    this.institutionKind,
    this.institutionName,
    this.classOrGroup,
    this.workplace,
    this.position,
    this.guestNote,
    this.roleLabel = 'Kitobxon',
    this.bio,
  });

  final String id;
  final String cardNumber;
  final String firstName;
  final String lastName;
  final String patronymic;
  final String countryId;
  final String countryName;
  final String region;
  final String district;
  final String dialCode;
  final String phone;
  final String email;
  final String telegram;
  final Occupation occupation;
  final InstitutionKind? institutionKind;
  final String? institutionName;
  final String? classOrGroup;
  final String? workplace;
  final String? position;
  final String? guestNote;
  final bool faceVerified;
  final bool livenessVerified;
  final String faceImage;
  final String createdAt;
  final String roleLabel;
  final String? bio;

  String get fullName => '$lastName $firstName $patronymic'.trim();

  Map<String, dynamic> toJson() => {
        'id': id,
        'cardNumber': cardNumber,
        'firstName': firstName,
        'lastName': lastName,
        'patronymic': patronymic,
        'countryId': countryId,
        'countryName': countryName,
        'region': region,
        'district': district,
        'dialCode': dialCode,
        'phone': phone,
        'email': email,
        'telegram': telegram,
        'occupation': occupation.name,
        'institutionKind': institutionKind?.name,
        'institutionName': institutionName,
        'classOrGroup': classOrGroup,
        'workplace': workplace,
        'position': position,
        'guestNote': guestNote,
        'faceVerified': faceVerified,
        'livenessVerified': livenessVerified,
        'faceImage': faceImage,
        'createdAt': createdAt,
        'roleLabel': roleLabel,
        'bio': bio,
      };

  factory Profile.fromJson(Map<String, dynamic> json) {
    final year = DateTime.now().year;
    return Profile(
      id: json['id'] as String,
      cardNumber: (json['cardNumber'] as String?) ??
          'ARM-$year-${(100000 + (json['id'].hashCode.abs() % 900000))}',
      firstName: json['firstName'] as String,
      lastName: json['lastName'] as String,
      patronymic: json['patronymic'] as String,
      countryId: json['countryId'] as String,
      countryName: json['countryName'] as String,
      region: json['region'] as String,
      district: json['district'] as String,
      dialCode: json['dialCode'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String,
      telegram: json['telegram'] as String,
      occupation: Occupation.values.byName(json['occupation'] as String),
      institutionKind: json['institutionKind'] == null
          ? null
          : InstitutionKind.values.byName(json['institutionKind'] as String),
      institutionName: json['institutionName'] as String?,
      classOrGroup: json['classOrGroup'] as String?,
      workplace: json['workplace'] as String?,
      position: json['position'] as String?,
      guestNote: json['guestNote'] as String?,
      faceVerified: json['faceVerified'] == true,
      livenessVerified: json['livenessVerified'] == true,
      faceImage: json['faceImage'] as String? ?? '',
      createdAt: json['createdAt'] as String,
      roleLabel: json['roleLabel'] as String? ?? 'Kitobxon',
      bio: json['bio'] as String?,
    );
  }

  Profile copyWith({
    String? firstName,
    String? lastName,
    String? patronymic,
    String? countryId,
    String? countryName,
    String? region,
    String? district,
    String? dialCode,
    String? phone,
    String? email,
    String? telegram,
    Occupation? occupation,
    InstitutionKind? institutionKind,
    String? institutionName,
    String? classOrGroup,
    String? workplace,
    String? position,
    String? guestNote,
    String? faceImage,
  }) {
    return Profile(
      id: id,
      cardNumber: cardNumber,
      firstName: firstName ?? this.firstName,
      lastName: lastName ?? this.lastName,
      patronymic: patronymic ?? this.patronymic,
      countryId: countryId ?? this.countryId,
      countryName: countryName ?? this.countryName,
      region: region ?? this.region,
      district: district ?? this.district,
      dialCode: dialCode ?? this.dialCode,
      phone: phone ?? this.phone,
      email: email ?? this.email,
      telegram: telegram ?? this.telegram,
      occupation: occupation ?? this.occupation,
      institutionKind: institutionKind ?? this.institutionKind,
      institutionName: institutionName ?? this.institutionName,
      classOrGroup: classOrGroup ?? this.classOrGroup,
      workplace: workplace ?? this.workplace,
      position: position ?? this.position,
      guestNote: guestNote ?? this.guestNote,
      faceVerified: faceVerified,
      livenessVerified: livenessVerified,
      faceImage: faceImage ?? this.faceImage,
      createdAt: createdAt,
      roleLabel: roleLabel,
      bio: bio,
    );
  }
}

class LocalRequest {
  const LocalRequest({
    required this.id,
    required this.kind,
    required this.title,
    required this.detail,
    required this.createdAt,
  });

  final String id;
  final RequestKind kind;
  final String title;
  final String detail;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'kind': kind.name,
        'title': title,
        'detail': detail,
        'createdAt': createdAt,
      };

  factory LocalRequest.fromJson(Map<String, dynamic> json) {
    return LocalRequest(
      id: json['id'] as String,
      kind: RequestKind.values.byName(json['kind'] as String),
      title: json['title'] as String,
      detail: json['detail'] as String,
      createdAt: json['createdAt'] as String,
    );
  }
}

class AppNotification {
  const AppNotification({
    required this.id,
    required this.title,
    required this.body,
    required this.createdAt,
    required this.read,
    required this.source,
    this.href,
  });

  final String id;
  final String title;
  final String body;
  final String createdAt;
  final bool read;
  final String source;
  final String? href;

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'body': body,
        'createdAt': createdAt,
        'read': read,
        'source': source,
        'href': href,
      };

  factory AppNotification.fromJson(Map<String, dynamic> json) {
    return AppNotification(
      id: json['id'] as String,
      title: json['title'] as String,
      body: json['body'] as String,
      createdAt: json['createdAt'] as String,
      read: json['read'] == true,
      source: json['source'] as String? ?? 'system',
      href: json['href'] as String?,
    );
  }

  AppNotification copyWith({bool? read}) => AppNotification(
        id: id,
        title: title,
        body: body,
        createdAt: createdAt,
        read: read ?? this.read,
        source: source,
        href: href,
      );
}

class PublicMember {
  const PublicMember({
    required this.id,
    required this.cardNumber,
    required this.firstName,
    required this.lastName,
    required this.patronymic,
    required this.countryName,
    required this.region,
    required this.district,
    required this.dialCode,
    required this.phone,
    required this.email,
    required this.telegram,
    required this.occupation,
    required this.createdAt,
    required this.roleLabel,
    this.institutionKind,
    this.institutionName,
    this.classOrGroup,
    this.workplace,
    this.position,
    this.guestNote,
    this.faceImage,
    this.bio,
    this.isWriter = false,
  });

  final String id;
  final String cardNumber;
  final String firstName;
  final String lastName;
  final String patronymic;
  final String countryName;
  final String region;
  final String district;
  final String dialCode;
  final String phone;
  final String email;
  final String telegram;
  final Occupation occupation;
  final InstitutionKind? institutionKind;
  final String? institutionName;
  final String? classOrGroup;
  final String? workplace;
  final String? position;
  final String? guestNote;
  final String? faceImage;
  final String createdAt;
  final String roleLabel;
  final String? bio;
  final bool isWriter;

  String get fullName => '$lastName $firstName $patronymic'.trim();

  factory PublicMember.fromProfile(Profile profile) {
    return PublicMember(
      id: profile.id,
      cardNumber: profile.cardNumber,
      firstName: profile.firstName,
      lastName: profile.lastName,
      patronymic: profile.patronymic,
      countryName: profile.countryName,
      region: profile.region,
      district: profile.district,
      dialCode: profile.dialCode,
      phone: profile.phone,
      email: profile.email,
      telegram: profile.telegram,
      occupation: profile.occupation,
      institutionKind: profile.institutionKind,
      institutionName: profile.institutionName,
      classOrGroup: profile.classOrGroup,
      workplace: profile.workplace,
      position: profile.position,
      guestNote: profile.guestNote,
      faceImage: profile.faceImage,
      createdAt: profile.createdAt,
      roleLabel: profile.roleLabel,
      bio: profile.bio,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'cardNumber': cardNumber,
        'firstName': firstName,
        'lastName': lastName,
        'patronymic': patronymic,
        'countryName': countryName,
        'region': region,
        'district': district,
        'dialCode': dialCode,
        'phone': phone,
        'email': email,
        'telegram': telegram,
        'occupation': occupation.name,
        'institutionKind': institutionKind?.name,
        'institutionName': institutionName,
        'classOrGroup': classOrGroup,
        'workplace': workplace,
        'position': position,
        'guestNote': guestNote,
        'faceImage': faceImage,
        'createdAt': createdAt,
        'roleLabel': roleLabel,
        'bio': bio,
        'isWriter': isWriter,
      };

  factory PublicMember.fromJson(Map<String, dynamic> json) {
    return PublicMember(
      id: json['id'] as String,
      cardNumber: json['cardNumber'] as String,
      firstName: json['firstName'] as String,
      lastName: json['lastName'] as String,
      patronymic: json['patronymic'] as String,
      countryName: json['countryName'] as String,
      region: json['region'] as String,
      district: json['district'] as String,
      dialCode: json['dialCode'] as String,
      phone: json['phone'] as String,
      email: json['email'] as String,
      telegram: json['telegram'] as String,
      occupation: Occupation.values.byName(json['occupation'] as String),
      institutionKind: json['institutionKind'] == null
          ? null
          : InstitutionKind.values.byName(json['institutionKind'] as String),
      institutionName: json['institutionName'] as String?,
      classOrGroup: json['classOrGroup'] as String?,
      workplace: json['workplace'] as String?,
      position: json['position'] as String?,
      guestNote: json['guestNote'] as String?,
      faceImage: json['faceImage'] as String?,
      createdAt: json['createdAt'] as String,
      roleLabel: json['roleLabel'] as String? ?? 'Kitobxon',
      bio: json['bio'] as String?,
      isWriter: json['isWriter'] == true,
    );
  }
}

class PostComment {
  const PostComment({
    required this.id,
    required this.userId,
    required this.userName,
    required this.text,
    required this.createdAt,
  });

  final String id;
  final String userId;
  final String userName;
  final String text;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'userName': userName,
        'text': text,
        'createdAt': createdAt,
      };

  factory PostComment.fromJson(Map<String, dynamic> json) => PostComment(
        id: json['id'] as String? ?? '',
        userId: json['userId'] as String? ?? '',
        userName: json['userName'] as String? ?? '',
        text: json['text'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

class MemberActivity {
  MemberActivity({
    required this.id,
    required this.authorId,
    required this.title,
    required this.body,
    required this.createdAt,
    this.kind = 'announce',
    this.coverImage,
    this.annotation,
    this.bookId,
    this.pdfUrl,
    this.status = 'published',
    this.views = 0,
    this.likedBy = const [],
    this.comments = const [],
  });

  final String id;
  final String authorId;
  String title;
  String body;
  final String createdAt;
  String kind;
  String? coverImage;
  String? annotation;
  String? bookId;
  String? pdfUrl;
  String status;
  int views;
  List<String> likedBy;
  List<PostComment> comments;

  String get kindLabel {
    switch (kind) {
      case 'news':
        return 'Yangilik';
      case 'book':
        return 'Kitob';
      case 'message':
        return 'Xabar';
      default:
        return 'E’lon';
    }
  }

  int get likes => likedBy.length;

  Map<String, dynamic> toJson() => {
        'id': id,
        'authorId': authorId,
        'title': title,
        'body': body,
        'createdAt': createdAt,
        'kind': kind,
        'coverImage': coverImage,
        'annotation': annotation,
        'bookId': bookId,
        'pdfUrl': pdfUrl,
        'status': status,
        'views': views,
        'likedBy': likedBy,
        'comments': comments.map((e) => e.toJson()).toList(),
      };

  factory MemberActivity.fromJson(Map<String, dynamic> json) => MemberActivity(
        id: json['id'] as String? ?? '',
        authorId: json['authorId'] as String? ?? '',
        title: json['title'] as String? ?? '',
        body: json['body'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        kind: json['kind'] as String? ?? 'announce',
        coverImage: json['coverImage'] as String?,
        annotation: json['annotation'] as String? ?? json['extraInfo'] as String?,
        bookId: json['bookId'] as String?,
        pdfUrl: json['pdfUrl'] as String?,
        status: json['status'] as String? ?? 'published',
        views: json['views'] as int? ?? 0,
        likedBy: (json['likedBy'] as List? ?? []).whereType<String>().toList(),
        comments: (json['comments'] as List? ?? [])
            .whereType<Map>()
            .map((e) => PostComment.fromJson(Map<String, dynamic>.from(e)))
            .toList(),
      );
}
