import { Link, useNavigate } from 'react-router-dom'
import type { MouseEvent } from 'react'
import type { Book } from '../domain/types.ts'
import { hasApprovedAccess, pendingAccess, requestAccessAction } from '../lib/accessRequests.ts'
import { bookImages, bookResourceType, isPaidBook } from '../lib/bookMeta.ts'
import { fullName, money } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import { pickupSlots, reserveBook } from '../lib/commerce.ts'

export function CoverBook({ book, rank }: { book: Book; rank?: number }) {
  const navigate = useNavigate()
  const { profile, requestAccess } = useSession()
  const cover = bookImages(book)[0]
  const paid = isPaidBook(book)

  function onPrimary(event: MouseEvent) {
    event.preventDefault()
    event.stopPropagation()
    if (!profile || !requestAccess('Amallar uchun profil kerak.')) return
    const action = paid ? 'purchase' : 'reserve'
    if (hasApprovedAccess(profile.id, book.id, action)) {
      if (paid) {
        navigate(`/kutubxona/${book.id}/xarid`)
        return
      }
      reserveBook({
        book,
        userId: profile.id,
        cardNumber: profile.cardNumber,
        pickupSlot: pickupSlots[0],
      })
      navigate('/profil')
      return
    }
    if (pendingAccess(profile.id, book.id, action)) {
      window.alert('So‘rovingiz admin tekshiruvida. Ruxsat berilgach davom etasiz.')
      return
    }
    requestAccessAction({
      bookId: book.id,
      bookTitle: book.title,
      action,
      userId: profile.id,
      userName: fullName(profile),
      cardNumber: profile.cardNumber,
      phone: `${profile.dialCode} ${profile.phone}`,
      email: profile.email,
      detail: paid ? 'Sotib olish so‘rovi' : 'Bron so‘rovi',
    })
    window.alert('So‘rov adminlarga yuborildi. Ma’lumotlaringiz tekshirilgach ruxsat beriladi.')
  }

  return (
    <article className="cover-book cover-book-rich">
      <Link to={`/kutubxona/${book.id}`} className="cover-book-link">
        <div
          className="cover-face"
          style={{ backgroundImage: `url(${cover})`, backgroundSize: 'cover', backgroundPosition: 'center' }}
        >
          {rank ? <span className="cover-rank">{rank}</span> : null}
          {book.discount ? <span className="cover-sale">-{book.discount}%</span> : null}
          <span className="cover-field">{bookResourceType(book)}</span>
        </div>
        <h3>{book.title}</h3>
        <p className="cover-meta">{book.authors}</p>
        <p className="cover-summary">{book.summary}</p>
        <p className="cover-price">
          {paid ? (book.price ? money(book.price) : 'Pullik') : 'Tekin · bron'} ·{' '}
          {(book.format ?? 'electronic') === 'print' ? 'Bosma' : 'Elektron'}
        </p>
      </Link>
      <button type="button" className={paid ? 'btn btn-gold cover-cta' : 'btn btn-pine cover-cta'} onClick={onPrimary}>
        {paid ? 'Sotib olish so‘rash' : 'Bron so‘rash'}
      </button>
    </article>
  )
}
