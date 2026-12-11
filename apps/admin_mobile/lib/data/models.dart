class AdminUser {
  AdminUser({
    required this.id,
    required this.cardNumber,
    required this.firstName,
    required this.lastName,
    required this.patronymic,
    required this.phone,
    required this.email,
    required this.telegram,
    required this.roleLabel,
    required this.occupation,
    required this.region,
    required this.district,
    required this.createdAt,
    this.blocked = false,
    this.lastSeen = '',
  });

  final String id;
  final String cardNumber;
  final String firstName;
  final String lastName;
  final String patronymic;
  final String phone;
  final String email;
  final String telegram;
  final String roleLabel;
  final String occupation;
  final String region;
  final String district;
  final String createdAt;
  bool blocked;
  String lastSeen;

  String get fullName => '$lastName $firstName $patronymic'.trim();

  Map<String, dynamic> toJson() => {
        'id': id,
        'cardNumber': cardNumber,
        'firstName': firstName,
        'lastName': lastName,
        'patronymic': patronymic,
        'phone': phone,
        'email': email,
        'telegram': telegram,
        'roleLabel': roleLabel,
        'occupation': occupation,
        'region': region,
        'district': district,
        'createdAt': createdAt,
        'blocked': blocked,
        'lastSeen': lastSeen,
      };

  factory AdminUser.fromJson(Map<String, dynamic> json) => AdminUser(
        id: json['id'] as String? ?? '',
        cardNumber: json['cardNumber'] as String? ?? '',
        firstName: json['firstName'] as String? ?? '',
        lastName: json['lastName'] as String? ?? '',
        patronymic: json['patronymic'] as String? ?? '',
        phone: json['phone'] as String? ?? '',
        email: json['email'] as String? ?? '',
        telegram: json['telegram'] as String? ?? '',
        roleLabel: json['roleLabel'] as String? ?? 'Kitobxon',
        occupation: json['occupation'] as String? ?? 'guest',
        region: json['region'] as String? ?? '',
        district: json['district'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        blocked: json['blocked'] == true,
        lastSeen: json['lastSeen'] as String? ?? '',
      );
}

class ChatThread {
  ChatThread({
    required this.id,
    required this.userId,
    required this.subject,
    required this.kind,
    required this.status,
    required this.updatedAt,
  });

  final String id;
  final String userId;
  final String subject;
  final String kind;
  String status;
  String updatedAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'subject': subject,
        'kind': kind,
        'status': status,
        'updatedAt': updatedAt,
      };

  factory ChatThread.fromJson(Map<String, dynamic> json) => ChatThread(
        id: json['id'] as String,
        userId: json['userId'] as String,
        subject: json['subject'] as String? ?? '',
        kind: json['kind'] as String? ?? 'support',
        status: json['status'] as String? ?? 'open',
        updatedAt: json['updatedAt'] as String? ?? '',
      );
}

class ChatMessage {
  ChatMessage({
    required this.id,
    required this.threadId,
    required this.from,
    required this.text,
    required this.createdAt,
  });

  final String id;
  final String threadId;
  final String from;
  final String text;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'threadId': threadId,
        'from': from,
        'text': text,
        'createdAt': createdAt,
      };

  factory ChatMessage.fromJson(Map<String, dynamic> json) => ChatMessage(
        id: json['id'] as String,
        threadId: json['threadId'] as String,
        from: json['from'] as String? ?? 'user',
        text: json['text'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

class UserPost {
  UserPost({
    required this.id,
    required this.authorId,
    required this.authorName,
    required this.title,
    required this.body,
    required this.createdAt,
    required this.status,
    this.publisher,
    this.year,
    this.coverImage,
    this.extraInfo,
    this.annotation,
    this.kind = 'announce',
    this.bookId,
    this.source = 'admin',
    this.pdfReady = false,
    this.contractSigned = false,
    this.contractQr,
    this.pageImages = const [],
  });

  final String id;
  String authorId;
  String authorName;
  String title;
  String body;
  final String createdAt;
  String status;
  String? publisher;
  int? year;
  String? coverImage;
  String? extraInfo;
  String? annotation;
  String kind;
  String? bookId;
  String source;
  bool pdfReady;
  bool contractSigned;
  String? contractQr;
  List<String> pageImages;

  Map<String, dynamic> toJson() => {
        'id': id,
        'authorId': authorId,
        'authorName': authorName,
        'title': title,
        'body': body,
        'createdAt': createdAt,
        'status': status,
        'publisher': publisher,
        'year': year,
        'coverImage': coverImage,
        'extraInfo': extraInfo,
        'annotation': annotation,
        'kind': kind,
        'bookId': bookId,
        'source': source,
        'pdfReady': pdfReady,
        'contractSigned': contractSigned,
        'contractQr': contractQr,
        'pageImages': pageImages,
      };

  factory UserPost.fromJson(Map<String, dynamic> json) => UserPost(
        id: json['id'] as String,
        authorId: json['authorId'] as String? ?? '',
        authorName: json['authorName'] as String? ?? '',
        title: json['title'] as String? ?? '',
        body: json['body'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        status: json['status'] as String? ?? 'pending',
        publisher: json['publisher'] as String?,
        year: json['year'] as int?,
        coverImage: json['coverImage'] as String?,
        extraInfo: json['extraInfo'] as String?,
        annotation: json['annotation'] as String?,
        kind: json['kind'] as String? ?? 'announce',
        bookId: json['bookId'] as String?,
        source: json['source'] as String? ?? 'admin',
        pdfReady: json['pdfReady'] == true,
        contractSigned: json['contractSigned'] == true,
        contractQr: json['contractQr'] as String?,
        pageImages: (json['pageImages'] as List? ?? []).whereType<String>().toList(),
      );
}

class AdminBook {
  AdminBook({
    required this.id,
    required this.title,
    required this.authors,
    required this.year,
    required this.field,
    required this.pages,
    required this.access,
    required this.summary,
    required this.sample,
    required this.tone,
    required this.views,
    required this.addedAt,
    required this.published,
    this.format = 'electronic',
    this.price,
    this.fileName,
    this.publisher,
    this.coverImage,
    this.extraInfo,
    this.resourceType = 'darslik',
    this.originCountry = 'O‘zbekiston',
    this.isTranslation = false,
    this.translator,
    this.translationCountry,
    this.originalAuthor,
    this.originalLanguage,
    this.pageImages = const [],
    this.contractSigned = false,
    this.authorContractSigned = false,
    this.contractQr,
  });

  final String id;
  String title;
  String authors;
  int year;
  String field;
  int pages;
  String access;
  String format;
  int? price;
  String summary;
  String sample;
  String tone;
  int views;
  String addedAt;
  String? fileName;
  bool published;
  String? publisher;
  String? coverImage;
  String? extraInfo;
  String resourceType;
  String originCountry;
  bool isTranslation;
  String? translator;
  String? translationCountry;
  String? originalAuthor;
  String? originalLanguage;
  List<String> pageImages;
  bool contractSigned;
  bool authorContractSigned;
  String? contractQr;

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'authors': authors,
        'year': year,
        'field': field,
        'pages': pages,
        'access': access,
        'format': format,
        'price': price,
        'summary': summary,
        'sample': sample,
        'tone': tone,
        'views': views,
        'addedAt': addedAt,
        'fileName': fileName,
        'published': published,
        'publisher': publisher,
        'coverImage': coverImage,
        'extraInfo': extraInfo,
        'resourceType': resourceType,
        'originCountry': originCountry,
        'isTranslation': isTranslation,
        'translator': translator,
        'translationCountry': translationCountry,
        'originalAuthor': originalAuthor,
        'originalLanguage': originalLanguage,
        'pageImages': pageImages,
        'contractSigned': contractSigned,
        'authorContractSigned': authorContractSigned,
        'contractQr': contractQr,
      };

  factory AdminBook.fromJson(Map<String, dynamic> json) => AdminBook(
        id: json['id'] as String,
        title: json['title'] as String? ?? '',
        authors: json['authors'] as String? ?? '',
        year: json['year'] as int? ?? DateTime.now().year,
        field: json['field'] as String? ?? 'Umumiy',
        pages: json['pages'] as int? ?? 1,
        access: json['access'] as String? ?? 'free',
        format: json['format'] as String? ?? 'electronic',
        price: json['price'] as int?,
        summary: json['summary'] as String? ?? '',
        sample: json['sample'] as String? ?? '',
        tone: json['tone'] as String? ?? '#1b3f34',
        views: json['views'] as int? ?? 0,
        addedAt: json['addedAt'] as String? ?? '',
        fileName: json['fileName'] as String?,
        published: json['published'] != false,
        publisher: json['publisher'] as String?,
        coverImage: json['coverImage'] as String?,
        extraInfo: json['extraInfo'] as String?,
        resourceType: json['resourceType'] as String? ?? 'darslik',
        originCountry: json['originCountry'] as String? ?? 'O‘zbekiston',
        isTranslation: json['isTranslation'] == true,
        translator: json['translator'] as String?,
        translationCountry: json['translationCountry'] as String?,
        originalAuthor: json['originalAuthor'] as String?,
        originalLanguage: json['originalLanguage'] as String?,
        pageImages: (json['pageImages'] as List? ?? []).whereType<String>().toList(),
        contractSigned: json['contractSigned'] == true,
        authorContractSigned: json['authorContractSigned'] == true,
        contractQr: json['contractQr'] as String?,
      );
}

class AdminHall {
  AdminHall({
    required this.id,
    required this.name,
    required this.floor,
    required this.seats,
    required this.occupied,
    required this.hours,
    required this.note,
    required this.announcement,
    required this.open,
  });

  final String id;
  String name;
  String floor;
  int seats;
  int occupied;
  String hours;
  String note;
  String announcement;
  bool open;

  Map<String, dynamic> toJson() => {
        'id': id,
        'name': name,
        'floor': floor,
        'seats': seats,
        'occupied': occupied,
        'hours': hours,
        'note': note,
        'announcement': announcement,
        'open': open,
      };

  factory AdminHall.fromJson(Map<String, dynamic> json) => AdminHall(
        id: json['id'] as String,
        name: json['name'] as String? ?? '',
        floor: json['floor'] as String? ?? '',
        seats: json['seats'] as int? ?? 0,
        occupied: json['occupied'] as int? ?? 0,
        hours: json['hours'] as String? ?? '',
        note: json['note'] as String? ?? '',
        announcement: json['announcement'] as String? ?? '',
        open: json['open'] != false,
      );
}

class AdminNews {
  AdminNews({
    required this.id,
    required this.title,
    required this.lead,
    required this.body,
    required this.date,
    required this.status,
    required this.catalog,
    this.author,
    this.publisher,
    this.year,
    this.coverImage,
    this.extraInfo,
    this.images = const [],
    this.reviewed = false,
    this.reviewNote,
  });

  final String id;
  String title;
  String lead;
  String body;
  String date;
  String status;
  String catalog;
  String? author;
  String? publisher;
  int? year;
  String? coverImage;
  String? extraInfo;
  List<String> images;
  bool reviewed;
  String? reviewNote;

  Map<String, dynamic> toJson() => {
        'id': id,
        'title': title,
        'lead': lead,
        'body': body,
        'date': date,
        'status': status,
        'catalog': catalog,
        'author': author,
        'publisher': publisher,
        'year': year,
        'coverImage': coverImage,
        'extraInfo': extraInfo,
        'images': images,
        'reviewed': reviewed,
        'reviewNote': reviewNote,
      };

  factory AdminNews.fromJson(Map<String, dynamic> json) => AdminNews(
        id: json['id'] as String,
        title: json['title'] as String? ?? '',
        lead: json['lead'] as String? ?? '',
        body: json['body'] as String? ?? '',
        date: json['date'] as String? ?? '',
        status: json['status'] as String? ?? 'draft',
        catalog: json['catalog'] as String? ?? 'Tizim',
        author: json['author'] as String?,
        publisher: json['publisher'] as String?,
        year: json['year'] as int?,
        coverImage: json['coverImage'] as String?,
        extraInfo: json['extraInfo'] as String?,
        images: (json['images'] as List? ?? []).whereType<String>().toList(),
        reviewed: json['reviewed'] == true,
        reviewNote: json['reviewNote'] as String?,
      );
}

class AdminRequest {
  AdminRequest({
    required this.id,
    required this.userId,
    required this.userName,
    required this.kind,
    required this.title,
    required this.detail,
    required this.createdAt,
    required this.status,
    this.phone,
    this.email,
    this.cardNumber,
    this.region,
    this.adminNote,
    this.collabOpen = false,
  });

  final String id;
  final String userId;
  final String userName;
  final String kind;
  final String title;
  final String detail;
  final String createdAt;
  String status;
  String? phone;
  String? email;
  String? cardNumber;
  String? region;
  String? adminNote;
  bool collabOpen;

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'userName': userName,
        'kind': kind,
        'title': title,
        'detail': detail,
        'createdAt': createdAt,
        'status': status,
        'phone': phone,
        'email': email,
        'cardNumber': cardNumber,
        'region': region,
        'adminNote': adminNote,
        'collabOpen': collabOpen,
      };

  factory AdminRequest.fromJson(Map<String, dynamic> json) => AdminRequest(
        id: json['id'] as String,
        userId: json['userId'] as String? ?? '',
        userName: json['userName'] as String? ?? '',
        kind: json['kind'] as String? ?? 'other',
        title: json['title'] as String? ?? '',
        detail: json['detail'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
        status: json['status'] as String? ?? 'new',
        phone: json['phone'] as String?,
        email: json['email'] as String?,
        cardNumber: json['cardNumber'] as String?,
        region: json['region'] as String?,
        adminNote: json['adminNote'] as String?,
        collabOpen: json['collabOpen'] == true,
      );
}

class CardHistoryItem {
  CardHistoryItem({
    required this.id,
    required this.userId,
    required this.cardNumber,
    required this.kind,
    required this.title,
    required this.detail,
    required this.createdAt,
  });

  final String id;
  final String userId;
  final String cardNumber;
  final String kind;
  final String title;
  final String detail;
  final String createdAt;

  Map<String, dynamic> toJson() => {
        'id': id,
        'userId': userId,
        'cardNumber': cardNumber,
        'kind': kind,
        'title': title,
        'detail': detail,
        'createdAt': createdAt,
      };

  factory CardHistoryItem.fromJson(Map<String, dynamic> json) => CardHistoryItem(
        id: json['id'] as String? ?? '',
        userId: json['userId'] as String? ?? '',
        cardNumber: json['cardNumber'] as String? ?? '',
        kind: json['kind'] as String? ?? 'other',
        title: json['title'] as String? ?? '',
        detail: json['detail'] as String? ?? '',
        createdAt: json['createdAt'] as String? ?? '',
      );
}

class AdminState {
  AdminState({
    required this.users,
    required this.threads,
    required this.messages,
    required this.posts,
    required this.books,
    required this.halls,
    required this.news,
    required this.requests,
  });

  List<AdminUser> users;
  List<ChatThread> threads;
  List<ChatMessage> messages;
  List<UserPost> posts;
  List<AdminBook> books;
  List<AdminHall> halls;
  List<AdminNews> news;
  List<AdminRequest> requests;

  Map<String, dynamic> toJson() => {
        'users': users.map((e) => e.toJson()).toList(),
        'threads': threads.map((e) => e.toJson()).toList(),
        'messages': messages.map((e) => e.toJson()).toList(),
        'posts': posts.map((e) => e.toJson()).toList(),
        'books': books.map((e) => e.toJson()).toList(),
        'halls': halls.map((e) => e.toJson()).toList(),
        'news': news.map((e) => e.toJson()).toList(),
        'requests': requests.map((e) => e.toJson()).toList(),
      };

  factory AdminState.fromJson(Map<String, dynamic> json) => AdminState(
        users: _mapList(json['users'], AdminUser.fromJson),
        threads: _mapList(json['threads'], ChatThread.fromJson),
        messages: _mapList(json['messages'], ChatMessage.fromJson),
        posts: _mapList(json['posts'], UserPost.fromJson),
        books: _mapList(json['books'], AdminBook.fromJson),
        halls: _mapList(json['halls'], AdminHall.fromJson),
        news: _mapList(json['news'], AdminNews.fromJson),
        requests: _mapList(json['requests'], AdminRequest.fromJson),
      );
}

List<T> _mapList<T>(dynamic raw, T Function(Map<String, dynamic>) map) {
  if (raw is! List) return [];
  return raw.whereType<Map>().map((item) => map(Map<String, dynamic>.from(item))).toList();
}
