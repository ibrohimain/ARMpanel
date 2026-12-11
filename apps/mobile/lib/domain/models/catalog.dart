class Book {
  const Book({
    required this.id,
    required this.title,
    required this.authors,
    required this.year,
    required this.field,
    required this.pages,
    required this.free,
    required this.summary,
    required this.sample,
    required this.tone,
    required this.views,
    required this.addedAt,
    this.price,
    this.discount,
    this.publisher,
    this.placeWritten,
    this.images = const [],
    this.contents = const ['Kirish', 'Asosiy tushunchalar', 'Amaliy misollar', 'Xulosa'],
    this.canDownloadSample = false,
    this.format = 'electronic',
    this.resourceType = 'oquv_qollanma',
    this.originCountry = 'O‘zbekiston',
    this.isTranslation = false,
    this.translator,
    this.translationCountry,
    this.originalAuthor,
    this.originalLanguage,
  });

  final String id;
  final String title;
  final String authors;
  final int year;
  final String field;
  final int pages;
  final bool free;
  final int? price;
  final int? discount;
  final String summary;
  final String sample;
  final int tone;
  final int views;
  final String addedAt;
  final String? publisher;
  final String? placeWritten;
  final List<String> images;
  final List<String> contents;
  final bool canDownloadSample;
  final String format;
  final String resourceType;
  final String originCountry;
  final bool isTranslation;
  final String? translator;
  final String? translationCountry;
  final String? originalAuthor;
  final String? originalLanguage;

  bool get isPaid => !free;
}

class Hall {
  const Hall({
    required this.id,
    required this.name,
    required this.floor,
    required this.seats,
    required this.hours,
    required this.note,
  });

  final String id;
  final String name;
  final String floor;
  final int seats;
  final String hours;
  final String note;
}

class ScienceService {
  const ScienceService({
    required this.id,
    required this.title,
    required this.text,
    required this.forWhom,
  });

  final String id;
  final String title;
  final String text;
  final String forWhom;
}

class Article {
  const Article({
    required this.id,
    required this.title,
    required this.date,
    required this.lead,
    required this.body,
    this.time,
    this.editorName,
    this.sources = const [],
    this.image,
    this.views = 0,
  });

  final String id;
  final String title;
  final String date;
  final String lead;
  final String body;
  final String? time;
  final String? editorName;
  final List<String> sources;
  final String? image;
  final int views;
}

class CoveredNews {
  const CoveredNews({
    required this.id,
    required this.title,
    required this.lead,
    required this.date,
    required this.image,
    required this.to,
    this.time,
    this.editorName,
    this.sources = const [],
    this.views = 0,
  });

  final String id;
  final String title;
  final String lead;
  final String date;
  final String image;
  final String to;
  final String? time;
  final String? editorName;
  final List<String> sources;
  final int views;
}
