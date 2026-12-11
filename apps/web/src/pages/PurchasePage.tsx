import { useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Honeypot } from '../components/Honeypot.tsx'
import { findBook } from '../data/content.ts'
import { money } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'

export function PurchasePage() {
  const { bookId } = useParams()
  const book = findBook(bookId ?? '')
  const { addRequest } = useSession()
  const [done, setDone] = useState(false)
  usePageTitle(book ? `${book.title} — xarid` : 'Xarid')

  if (!book || book.access !== 'sale' || !book.price) {
    return (
      <div className="page">
        <h1>Bu nashr sotuvda emas</h1>
        <Link to="/kutubxona">Fondga qaytish</Link>
      </div>
    )
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    if (String(data.get('company') ?? '')) return
    addRequest({
      kind: 'purchase',
      title: book!.title,
      detail: `${money(book!.price!)} · to‘lov navbati. Izoh: ${String(data.get('note') ?? '').trim() || 'yo‘q'}`,
    })
    setDone(true)
  }

  return (
    <article className="page">
      <p className="kicker">Xarid</p>
      <h1>{book.title}</h1>
      <p className="lead">
        Narx {money(book.price)}. To‘lov tizimi keyingi bosqichda ulanadi. Hozir buyurtma shu qurilmada
        saqlanadi va profil sahifasida ko‘rinadi.
      </p>
      {done ? (
        <p className="status-ok" role="status">
          Buyurtma saqlandi. To‘lov ochilganda shu ro‘yxatdan davom etiladi.
        </p>
      ) : (
        <form className="stack" method="post" action={`/kutubxona/${book.id}/xarid`} onSubmit={onSubmit}>
          <Honeypot />
          <div className="field">
            <label htmlFor="note">Qisqa izoh</label>
            <textarea id="note" name="note" rows={4} maxLength={400} placeholder="Masalan, guruh uchun bitta nusxa" />
          </div>
          <button className="btn btn-gold" type="submit">
            {money(book.price)} lik buyurtmani saqlash
          </button>
        </form>
      )}
      <p>
        <Link to={`/kutubxona/${book.id}`}>Nashr sahifasi</Link>
      </p>
    </article>
  )
}
