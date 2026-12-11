import { useEffect, useState } from 'react'
import {
  actionLabel,
  decideAccess,
  loadAccessRequests,
  type AccessRequest,
} from '../../lib/accessRequests.ts'

export function AccessAdminPage() {
  const [items, setItems] = useState<AccessRequest[]>(() => loadAccessRequests())

  useEffect(() => {
    const refresh = () => setItems(loadAccessRequests())
    window.addEventListener('arm-access-requests', refresh)
    return () => window.removeEventListener('arm-access-requests', refresh)
  }, [])

  const pending = items.filter((item) => item.status === 'pending')
  const decided = items.filter((item) => item.status !== 'pending')

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Ruxsatlar</p>
          <h1>Bron / xarid / yuklash so‘rovlari</h1>
        </div>
        <p className="admin-sub">
          Har bir so‘rov tekshiruvdan o‘tadi. Webda 6–8 ta, ixcham kartalar.
        </p>
      </header>

      <section className="admin-panel">
        <h2>Kutilmoqda · {pending.length}</h2>
        {pending.length === 0 ? (
          <p className="empty">Yangi so‘rov yo‘q.</p>
        ) : (
          <div className="req-grid">
            {pending.map((item) => (
              <article key={item.id} className="req-card">
                <strong>
                  {item.bookTitle}
                </strong>
                <p>{actionLabel(item.action)}</p>
                <p>
                  {item.userName} · {item.cardNumber}
                </p>
                <p>
                  {item.phone}
                </p>
                <p>{item.detail}</p>
                <div className="admin-table-actions">
                  <button type="button" className="btn btn-pine" onClick={() => decideAccess(item.id, 'approved')}>
                    Ruxsat
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => decideAccess(item.id, 'rejected')}>
                    Rad
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="admin-panel">
        <h2>Tarix</h2>
        <div className="req-grid">
          {decided.slice(0, 24).map((item) => (
            <article key={item.id} className="req-card">
              <strong>{item.bookTitle}</strong>
              <p>
                {actionLabel(item.action)} · {item.status}
              </p>
              <p>
                {item.userName} · {item.cardNumber}
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}
