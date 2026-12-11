import '../domain/models/catalog.dart';
import 'resource_types.dart';

const galleryPool = <String>[
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
];

List<String> bookImages(Book book) {
  if (book.images.isNotEmpty) return book.images.take(5).toList();
  final start = book.id.codeUnits.fold<int>(0, (s, c) => s + c) % galleryPool.length;
  return List.generate(3, (i) => galleryPool[(start + i) % galleryPool.length]);
}

String bookPublisher(Book book) => book.publisher ?? 'JPI Axborot resurs markazi';

String bookPlace(Book book) => book.placeWritten ?? 'Jizzax · JPI ARM';

String bookTypeLabel(Book book) => resourceTypeLabel(book.resourceType);

String bookPeopleLine(Book book) {
  if (book.isTranslation) {
    final author = book.originalAuthor ?? book.authors;
    final translator = book.translator ?? 'Tarjimon belgilanmagan';
    final from = book.originCountry;
    final to = book.translationCountry ?? 'O‘zbekiston';
    return 'Muallif: $author ($from) · Tarjimon: $translator ($to)';
  }
  return 'Muallif: ${book.authors} · ${book.originCountry}';
}

String bookSearchHay(Book book) {
  return [
    book.title,
    book.authors,
    book.field,
    book.summary,
    book.publisher,
    book.resourceType,
    bookTypeLabel(book),
    book.originCountry,
    book.translator,
    book.originalAuthor,
    book.originalLanguage,
    book.placeWritten,
  ].whereType<String>().join(' ').toLowerCase();
}
