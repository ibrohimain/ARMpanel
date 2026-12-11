import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { loadAccessRequests } from '../../lib/accessRequests.ts'
import { pendingSeatBookings } from '../../lib/seats.ts'
import { fullUserName, isSameDay } from '../adminStore.ts'
import { useAdmin } from '../AdminContext.tsx'

export function DashboardPage() {
  const { state } = useAdmin()
  const [access, setAccess] = useState(() => loadAccessRequests())
  const [seatPending, setSeatPending] = useState(() => pendingSeatBookings())

  useEffect(() => {
    const refresh = () => {
      setAccess(loadAccessRequests())
      setSeatPending(pendingSeatBookings())
    }
    window.addEventListener('arm-access-requests', refresh)
    window.addEventListener('arm-seats', refresh)
    return () => {
      window.removeEventListener('arm-access-requests', refresh)
      window.removeEventListener('arm-seats', refresh)
    }
  }, [])

  const todayAccess = access.filter((item) => isSameDay(item.createdAt) && item.status === 'pending')
  const todayRequests = state.requests.filter((item) => isSameDay(item.createdAt))
  const openThreads = state.threads.filter((item) => item.status !== 'closed')
  const pendingPosts = state.posts.filter((item) => item.status === 'pending')
  const freeSeats = state.halls.reduce((sum, hall) => sum + Math.max(0, hall.seats - hall.occupied), 0)
  const userMessages = state.messages.filter((item) => item.from === 'user').slice(-8).reverse()

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Bosh sahifa</p>
          <h1>Tizim ko‘rinishi</h1>
        </div>
        <p className="admin-sub">Bugungi bron/xarid so‘rovlari va foydalanuvchi xabarlari.</p>
      </header>

      <div className="admin-stats">
        <article>
          <strong>{state.users.length}</strong>
          <span>Foydalanuvchilar</span>
        </article>
        <article>
          <strong>{todayAccess.length + todayRequests.length}</strong>
          <span>Bugungi so‘rovlar</span>
        </article>
        <article>
          <strong>{openThreads.length}</strong>
          <span>Ochiq suhbatlar</span>
        </article>
        <article>
          <strong>{pendingPosts.length}</strong>
          <span>Tekshiruvdagi postlar</span>
        </article>
        <article>
          <strong>{state.books.filter((b) => b.published).length}</strong>
          <span>Fond</span>
        </article>
        <article>
          <strong>{freeSeats}</strong>
          <span>Bo‘sh o‘rinlar</span>
        </article>
      </div>

      <div className="admin-grid-2">
        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Bugungi so‘rovlar</h2>
            <Link to="/boshqaruv/ruxsatlar">Ruxsatlar</Link>
          </div>
          {todayAccess.length === 0 && todayRequests.length === 0 && seatPending.length === 0 ? (
            <p className="empty">Bugun yangi so‘rov yo‘q.</p>
          ) : (
            <div className="req-grid">
              {todayAccess.map((item) => (
                <article key={item.id} className="req-card">
                  <strong>{item.bookTitle}</strong>
                  <p>
                    {item.action} · {item.userName}
                  </p>
                </article>
              ))}
              {seatPending.map((item) => (
                <article key={item.id} className="req-card">
                  <strong>Joy bron</strong>
                  <p>
                    {item.hallId} · {item.seatId} · {item.userName}
                  </p>
                </article>
              ))}
              {todayRequests.map((item) => (
                <article key={item.id} className="req-card">
                  <strong>{item.title}</strong>
                  <p>
                    {item.userName} · {item.kind}
                  </p>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className="admin-panel">
          <div className="admin-panel-head">
            <h2>Kelgan xabarlar</h2>
            <Link to="/boshqaruv/murojaatlar">Chat</Link>
          </div>
          {userMessages.length === 0 ? (
            <p className="empty">Xabar yo‘q.</p>
          ) : (
            <ul className="admin-list">
              {userMessages.map((item) => {
                const thread = state.threads.find((t) => t.id === item.threadId)
                const user = state.users.find((u) => u.id === thread?.userId)
                return (
                  <li key={item.id}>
                    <strong>{user ? fullUserName(user) : 'Foydalanuvchi'}</strong>
                    <p>{item.text}</p>
                    {user ? (
                      <Link to={`/boshqaruv/foydalanuvchilar/${user.id}/chat`}>Chat ochish</Link>
                    ) : null}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}
