import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { AppNotification } from '../domain/types.ts'
import { prettyDate } from '../lib/format.ts'
import { loadNotifications, markAllRead, markRead } from '../lib/notifications.ts'
import { usePageTitle } from '../lib/title.ts'

export function NotificationsPage() {
  usePageTitle('Bildirishnomalar')
  const [items, setItems] = useState<AppNotification[]>(() => loadNotifications())

  useEffect(() => {
    const refresh = () => setItems(loadNotifications())
    window.addEventListener('arm-notifications', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('arm-notifications', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return (
    <div className="page">
      <header className="section-head">
        <div>
          <p className="kicker">Bildirishnomalar</p>
          <h1>Xabarlar</h1>
        </div>
        <button type="button" className="btn btn-ghost" onClick={() => setItems(markAllRead())}>
          Barchasini o‘qildi
        </button>
      </header>
      <p className="lead">Tizim va saytdagi amallar bo‘yicha xabarlar shu yerda turadi.</p>
      {items.length === 0 ? (
        <p className="empty">Hozircha bildirishnoma yo‘q.</p>
      ) : (
        <ul className="notify-list">
          {items.map((item) => (
            <li key={item.id} className={item.read ? 'notify-item' : 'notify-item is-new'}>
              <div>
                <strong>{item.title}</strong>
                <p>{item.body}</p>
                <time dateTime={item.createdAt}>{prettyDate(item.createdAt)}</time>
              </div>
              <div className="notify-actions">
                {!item.read ? (
                  <button type="button" className="btn btn-ghost" onClick={() => setItems(markRead(item.id))}>
                    O‘qildi
                  </button>
                ) : null}
                {item.href ? (
                  <Link className="btn btn-pine" to={item.href} onClick={() => setItems(markRead(item.id))}>
                    Ochish
                  </Link>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
