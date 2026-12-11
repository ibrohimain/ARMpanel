import type { Book } from '../domain/types.ts'
import { resourceTypeLabel } from '../data/resourceTypes.ts'

const GALLERY = [
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
]

export function bookImages(book: Book): string[] {
  if (book.images?.length) return book.images.slice(0, 5)
  if (book.coverImage) return [book.coverImage, ...GALLERY.slice(0, 2)]
  const start = Math.abs(book.id.split('').reduce((s, c) => s + c.charCodeAt(0), 0)) % GALLERY.length
  return [0, 1, 2].map((i) => GALLERY[(start + i) % GALLERY.length])
}

export function bookAnnotation(book: Book) {
  return book.annotation || book.summary
}

export function bookContents(book: Book) {
  return (
    book.contents ?? [
      'Kirish',
      'Asosiy tushunchalar',
      'Amaliy misollar',
      'Xulosa va manbalar',
    ]
  )
}

export function bookPlace(book: Book) {
  return book.placeWritten || 'Jizzax · JPI ARM'
}

export function bookPublisher(book: Book) {
  return book.publisher || 'JPI Axborot resurs markazi'
}

export function authorKey(book: Book) {
  return book.authorId || book.authors.trim().toLowerCase().replace(/\s+/g, '-')
}

/** Pullik — sotib olish; tekin/sotuvda emas — bron */
export function isPaidBook(book: Book) {
  return book.access === 'sale'
}

export function bookResourceType(book: Book) {
  return resourceTypeLabel(book.resourceType || inferResourceType(book))
}

export function inferResourceType(book: Book): string {
  if (book.resourceType) return book.resourceType
  if (book.isTranslation) return 'tarjima'
  const field = book.field.toLowerCase()
  if (field.includes('matematika') || field.includes('fizika') || field.includes('kimyo')) return 'darslik'
  if (field.includes('til')) return 'oquv_qollanma'
  return 'oquv_qollanma'
}

export function bookOrigin(book: Book) {
  return book.originCountry || book.placeWritten || 'O‘zbekiston'
}

export function bookPeopleLine(book: Book) {
  if (book.isTranslation) {
    const author = book.originalAuthor || book.authors
    const translator = book.translator || 'Tarjimon belgilanmagan'
    const from = book.originCountry || 'xorij'
    const to = book.translationCountry || 'O‘zbekiston'
    return `Muallif: ${author} (${from}) · Tarjimon: ${translator} (${to})`
  }
  return `Muallif: ${book.authors} · ${bookOrigin(book)}`
}

/** Qidiruv uchun birlashtirilgan matn */
export function bookSearchHay(book: Book) {
  return [
    book.title,
    book.authors,
    book.field,
    book.summary,
    book.publisher,
    book.resourceType,
    bookResourceType(book),
    book.originCountry,
    book.translator,
    book.originalAuthor,
    book.originalLanguage,
    book.placeWritten,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
}
