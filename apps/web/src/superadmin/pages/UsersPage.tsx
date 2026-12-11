import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { fullUserName } from '../adminStore.ts'
import { useAdmin } from '../AdminContext.tsx'

export function UsersPage() {
  const { state } = useAdmin()
  const [query, setQuery] = useState('')

  const users = useMemo(() => {
    const q = query.trim().toLowerCase()
    return state.users.filter((user) => {
      if (!q) return true
      const hay = `${user.firstName} ${user.lastName} ${user.email} ${user.cardNumber} ${user.phone}`.toLowerCase()
      return hay.includes(q)
    })
  }, [query, state.users])

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Foydalanuvchilar</p>
          <h1>Tizim foydalanuvchilari</h1>
        </div>
        <input
          className="admin-search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Ism, karta, telefon..."
        />
      </header>
      <p className="admin-sub">Profil yoki chat alohida sahifada ochiladi.</p>

      <div className="req-grid">
        {users.map((user) => (
          <article key={user.id} className="req-card">
            <strong>{fullUserName(user)}</strong>
            <p>
              {user.roleLabel} · {user.cardNumber}
            </p>
            <p>
              {user.phone} · {user.email}
            </p>
            <p>{user.blocked ? 'Bloklangan' : 'Faol'}</p>
            <div className="admin-table-actions">
              <Link className="btn btn-ghost" to={`/boshqaruv/foydalanuvchilar/${user.id}`}>
                Profil
              </Link>
              <Link className="btn btn-pine" to={`/boshqaruv/foydalanuvchilar/${user.id}/chat`}>
                Xabarlar
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
