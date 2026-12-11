import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { CartItem } from '../domain/types.ts'
import { awardPoints } from '../lib/activity.ts'
import { clearCart, loadCart, removeFromCart } from '../lib/commerce.ts'
import { pushCardHistory } from '../lib/cardHistory.ts'
import { pushRevenue } from '../lib/boss.ts'
import { hasApprovedAccess, requestAccessAction } from '../lib/accessRequests.ts'
import { money, fullName } from '../lib/format.ts'
import { pushNotification } from '../lib/notifications.ts'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'

export function CartPage() {
  usePageTitle('Savat')
  const { profile, addRequest, requestAccess } = useSession()
  const [items, setItems] = useState<CartItem[]>(() => loadCart())

  useEffect(() => {
    const refresh = () => setItems(loadCart())
    window.addEventListener('arm-cart', refresh)
    return () => window.removeEventListener('arm-cart', refresh)
  }, [])

  const total = items.reduce((sum, item) => sum + item.price, 0)

  function checkout() {
    if (!requestAccess('Buyurtma uchun profil kerak.') || !profile) return
    if (items.length === 0) return
    const blocked = items.filter((item) => !hasApprovedAccess(profile.id, item.bookId, 'purchase'))
    if (blocked.length > 0) {
      for (const item of blocked) {
        requestAccessAction({
          bookId: item.bookId,
          bookTitle: item.title,
          action: 'purchase',
          userId: profile.id,
          userName: fullName(profile),
          cardNumber: profile.cardNumber,
          phone: `${profile.dialCode} ${profile.phone}`,
          email: profile.email,
          detail: 'Savatdan sotib olish so‘rovi',
        })
      }
      window.alert('Savatdagi ba’zi nashrlar uchun admin ruxsati kerak. So‘rovlar yuborildi.')
      return
    }
    addRequest({
      kind: 'purchase',
      title: `Savat buyurtmasi (${items.length})`,
      detail: items.map((item) => item.title).join(', '),
    })
    for (const item of items) {
      pushCardHistory({
        userId: profile.id,
        cardNumber: profile.cardNumber,
        kind: 'purchase',
        title: item.title,
        detail: item.price ? money(item.price) : 'Tekin',
      })
      awardPoints({
        userId: profile.id,
        cardNumber: profile.cardNumber,
        kind: 'purchase',
        title: `Xarid: ${item.title}`,
      })
      if (item.price > 0) {
        pushRevenue({ label: item.title, amount: item.price, source: 'purchase' })
      }
    }
    clearCart()
    setItems([])
    pushNotification({ source: 'action', title: 'Buyurtma yuborildi', body: `${items.length} ta nashr`, href: '/profil' })
  }

  return (
    <div className="page">
      <header className="section-head">
        <div>
          <p className="kicker">Xarid</p>
          <h1>Savat</h1>
        </div>
        <Link to="/kutubxona">Fondga</Link>
      </header>
      {items.length === 0 ? (
        <p className="empty">Savat bo‘sh. Kutubxonadan nashr qo‘shing.</p>
      ) : (
        <>
          <ul className="request-list">
            {items.map((item) => (
              <li key={item.bookId}>
                <strong>{item.title}</strong>
                <p>
                  {item.format === 'print' ? 'Bosma' : 'Elektron'} · {item.price ? money(item.price) : 'Tekin'}
                </p>
                <button type="button" className="btn btn-ghost" onClick={() => setItems(removeFromCart(item.bookId))}>
                  Olib tashlash
                </button>
              </li>
            ))}
          </ul>
          <p className="meta">
            <strong>Jami: {money(total)}</strong>
          </p>
          <button type="button" className="btn btn-gold" onClick={checkout}>
            Buyurtma qilish
          </button>
        </>
      )}
    </div>
  )
}
