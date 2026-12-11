import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { findBook } from '../data/content.ts'
import {
  addComment,
  authorFollowers,
  commentsFor,
  followAuthor,
  hasLiked,
  likeCount,
  pinBook,
  shareLink,
  toggleLike,
} from '../lib/bookSocial.ts'
import {
  hasApprovedAccess,
  pendingAccess,
  requestAccessAction,
} from '../lib/accessRequests.ts'
import {
  authorKey,
  bookAnnotation,
  bookContents,
  bookImages,
  bookPeopleLine,
  bookPlace,
  bookPublisher,
  bookResourceType,
  isPaidBook,
} from '../lib/bookMeta.ts'
import { pickupSlots, reserveBook } from '../lib/commerce.ts'
import { money, fullName } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'

export function BookPage() {
  const { bookId } = useParams()
  const book = findBook(bookId ?? '')
  usePageTitle(book?.title ?? 'Nashr')
  const navigate = useNavigate()
  const { profile, requestAccess } = useSession()
  const [slot, setSlot] = useState(pickupSlots[0])
  const [note, setNote] = useState('')
  const [imgIndex, setImgIndex] = useState(0)
  const [comment, setComment] = useState('')
  const [, bump] = useState(0)

  useEffect(() => {
    const refresh = () => bump((v) => v + 1)
    window.addEventListener('arm-book-social', refresh)
    return () => window.removeEventListener('arm-book-social', refresh)
  }, [])

  if (!book) {
    return (
      <div className="page">
        <h1>Nashr topilmadi</h1>
        <Link to="/kutubxona">Fondga qaytish</Link>
      </div>
    )
  }

  const images = bookImages(book)
  const paid = isPaidBook(book)
  const aKey = authorKey(book)
  const likes = likeCount(book.id)
  const comments = commentsFor(book.id)

  function ensureApproved(action: 'purchase' | 'reserve' | 'download') {
    if (!profile || !requestAccess('Amallar uchun profil kerak.')) return false
    if (hasApprovedAccess(profile.id, book!.id, action)) return true
    if (pendingAccess(profile.id, book!.id, action)) {
      setNote('So‘rovingiz admin tekshiruvida. Ruxsat berilgach davom etasiz.')
      return false
    }
    requestAccessAction({
      bookId: book!.id,
      bookTitle: book!.title,
      action,
      userId: profile.id,
      userName: fullName(profile),
      cardNumber: profile.cardNumber,
      phone: `${profile.dialCode} ${profile.phone}`,
      email: profile.email,
      detail: `${action} · ${slot}`,
    })
    setNote('So‘rov adminlarga yuborildi. Ma’lumotlaringiz o‘rganilib ruxsat beriladi.')
    return false
  }

  function onBuy() {
    if (!ensureApproved('purchase')) return
    navigate(`/kutubxona/${book!.id}/xarid`)
  }

  function onReserve() {
    if (!profile || !ensureApproved('reserve')) return
    reserveBook({ book: book!, userId: profile.id, cardNumber: profile.cardNumber, pickupSlot: slot })
    setNote(`Bron qilindi. Kutubxonada o‘qish yoki belgilangan muddatga olish: ${slot}`)
  }

  function onShare() {
    const link = shareLink(book!.id)
    void navigator.clipboard?.writeText(link)
    setNote('Taklif havolasi nusxa olindi.')
  }

  return (
    <article className="page page-wide book-detail">
      <p className="kicker">{book.field}</p>
      <div className="detail-layout">
        <div className="book-gallery">
          <img src={images[imgIndex]} alt="" width={640} height={800} className="book-gallery-main" />
          <div className="book-gallery-thumbs">
            {images.map((src, index) => (
              <button
                key={src + index}
                type="button"
                className={index === imgIndex ? 'is-active' : ''}
                onClick={() => setImgIndex(index)}
              >
                <img src={src} alt="" width={80} height={100} />
              </button>
            ))}
          </div>
          <p className="meta">Rasmlarni varaqlang · to‘liq elektron kitob yuklanmaydi</p>
        </div>
        <div>
          <h1>{book.title}</h1>
          <p className="meta">
            <span>{bookResourceType(book)}</span>
            <span>{bookPublisher(book)}</span>
            <span>{book.year}</span>
            <span>{bookPlace(book)}</span>
            <span>{book.pages} bet</span>
            <span>{(book.format ?? 'electronic') === 'print' ? 'Bosma' : 'Elektron'}</span>
          </p>
          <p className="lead">{bookPeopleLine(book)}</p>
          <p>{book.summary}</p>
          <h2>Annotatsiya</h2>
          <p>{bookAnnotation(book)}</p>
          <h2>Mundarija</h2>
          <ol className="book-contents">
            {bookContents(book).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ol>
          <p className="meta">
            <span className={paid ? 'pill pill-sale' : 'pill pill-free'}>{paid ? 'Pullik' : 'Tekin / bron'}</span>
            {paid && book.price ? <strong>{money(book.price)}</strong> : null}
          </p>
          {note ? (
            <p className="status-ok" role="status">
              {note}
            </p>
          ) : null}

          {paid ? (
            <div className="form-actions">
              <button type="button" className="btn btn-gold" onClick={onBuy}>
                Sotib olish so‘rash / to‘lov
              </button>
            </div>
          ) : (
            <div className="reserve-box">
              <h3>Kitob bron qilish</h3>
              <p>A’zo sifatida kutubxonada o‘qing yoki belgilangan muddatga uyga olib keting. To‘liq PDF yuklanmaydi.</p>
              <label className="field">
                <span>Olish / o‘qish vaqti</span>
                <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                  {pickupSlots.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <button type="button" className="btn btn-pine" onClick={onReserve}>
                Bron so‘rash / ruxsatdan keyin
              </button>
            </div>
          )}

          {book.canDownloadSample && book.samplePdfUrl ? (
            <p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  if (!ensureApproved('download')) return
                  window.open(book.samplePdfUrl, '_blank', 'noreferrer')
                }}
              >
                Namuna yuklash so‘rash ({book.samplePdfPages ?? 2}–10 bet)
              </button>
            </p>
          ) : (
            <p className="meta">Namuna PDF faqat muallif ruxsati bo‘lganda yuklanadi.</p>
          )}

          <div className="book-social">
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                if (!profile || !requestAccess('Like uchun profil kerak.')) return
                toggleLike(book.id, profile.id)
              }}
            >
              {profile && hasLiked(book.id, profile.id) ? 'Unlike' : 'Like'} · {likes}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                if (!profile || !requestAccess('Qadash uchun profil kerak.')) return
                pinBook(book.id, profile.id)
                setNote('Kitob profilingizga qadaldi.')
              }}
            >
              Profilga qadash
            </button>
            <button type="button" className="btn btn-ghost" onClick={onShare}>
              Taklif havolasi
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                if (!profile || !requestAccess('Obuna uchun profil kerak.')) return
                followAuthor(aKey, profile.id)
              }}
            >
              Muallifga obuna · {authorFollowers(aKey)}
            </button>
          </div>

          <h2>Izohlar</h2>
          <form
            className="stack"
            onSubmit={(e) => {
              e.preventDefault()
              if (!profile || !requestAccess('Izoh uchun profil kerak.')) return
              addComment({ bookId: book.id, userId: profile.id, userName: fullName(profile), text: comment })
              setComment('')
            }}
          >
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={3} placeholder="Izoh yozing..." />
            <button type="submit" className="btn btn-pine">
              Yuborish
            </button>
          </form>
          <ul className="admin-list">
            {comments.map((item) => (
              <li key={item.id}>
                <strong>{item.userName}</strong>
                <p>{item.text}</p>
              </li>
            ))}
          </ul>
          <p>
            <Link to="/kutubxona">Fondga qaytish</Link>
          </p>
        </div>
      </div>
    </article>
  )
}
