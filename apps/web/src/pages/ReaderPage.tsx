import { Link, useParams } from 'react-router-dom'
import { findBook } from '../data/content.ts'
import { usePageTitle } from '../lib/title.ts'

export function ReaderPage() {
  const { bookId } = useParams()
  const book = findBook(bookId ?? '')
  usePageTitle(book ? `${book.title} — o‘qish` : 'O‘qish')

  if (!book || book.access !== 'free') {
    return (
      <div className="page">
        <h1>O‘qish xonasi bu nashr uchun ochiq emas</h1>
        <Link to="/kutubxona">Fondga qaytish</Link>
      </div>
    )
  }

  return (
    <article className="page reader">
      <p className="kicker">O‘qish xonasi</p>
      <h1>{book.title}</h1>
      <p className="meta">
        <span>{book.authors}</span>
        <span>Kirish parchasi</span>
      </p>
      <div className="sheet">
        <p>{book.sample}</p>
        <p>
          To‘liq matn, bet tartibi va yuklab olish keyingi bosqichda fondga ulanadi. Hozir bu xona
          tasdiqlangan profil ekaningizni ko‘rsatadi.
        </p>
      </div>
      <Link className="btn btn-pine" to={`/kutubxona/${book.id}`}>
        Nashr sahifasi
      </Link>
    </article>
  )
}
