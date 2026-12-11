import { Link } from 'react-router-dom'
import type { Book } from '../domain/types.ts'
import { money } from '../lib/format.ts'

export function BookCard({ book }: { book: Book }) {
  return (
    <article className="book">
      <div
        className="book-spine"
        style={
          book.coverImage
            ? { backgroundImage: `url(${book.coverImage})`, backgroundSize: 'cover', backgroundPosition: 'center' }
            : { background: book.tone }
        }
        aria-hidden="true"
      >
        {!book.coverImage ? book.title.slice(0, 1) : null}
      </div>
      <div className="book-body">
        <p className="eyebrow">{book.field}</p>
        <h3>
          <Link to={`/kutubxona/${book.id}`}>{book.title}</Link>
        </h3>
        <p>{book.summary}</p>
        <p className="meta">
          <span>{book.authors}</span>
          {book.publisher ? <span>{book.publisher}</span> : null}
          <span>{book.year}</span>
          <span className={book.access === 'free' ? 'pill pill-free' : 'pill pill-sale'}>
            {book.access === 'free' ? 'Tekin' : 'Sotuvda'}
          </span>
          {book.access === 'sale' && book.price ? <span>{money(book.price)}</span> : null}
        </p>
      </div>
    </article>
  )
}
