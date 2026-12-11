import { Link, useParams } from 'react-router-dom'
import { fullUserName } from '../adminStore.ts'
import { useAdmin } from '../AdminContext.tsx'

export function UserDetailPage() {
  const { userId = '' } = useParams()
  const { state, updateUser } = useAdmin()
  const user = state.users.find((item) => item.id === userId)

  if (!user) {
    return (
      <div className="admin-page">
        <h1>Foydalanuvchi topilmadi</h1>
        <Link to="/boshqaruv/foydalanuvchilar">Orqaga</Link>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Profil</p>
          <h1>{fullUserName(user)}</h1>
        </div>
        <div className="admin-table-actions">
          <Link className="btn btn-pine" to={`/boshqaruv/foydalanuvchilar/${user.id}/chat`}>
            Xabarlar chat
          </Link>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => updateUser(user.id, { blocked: !user.blocked })}
          >
            {user.blocked ? 'Blokdan chiqarish' : 'Bloklash'}
          </button>
          <Link className="btn btn-ghost" to="/boshqaruv/foydalanuvchilar">
            Ro‘yxat
          </Link>
        </div>
      </header>

      <section className="admin-panel">
        <dl className="facts">
          <div>
            <dt>Karta</dt>
            <dd>{user.cardNumber}</dd>
          </div>
          <div>
            <dt>Rol</dt>
            <dd>{user.roleLabel}</dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>{user.phone}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>{user.email}</dd>
          </div>
          <div>
            <dt>Telegram</dt>
            <dd>{user.telegram}</dd>
          </div>
          <div>
            <dt>Hudud</dt>
            <dd>
              {user.region}, {user.district}
            </dd>
          </div>
          <div>
            <dt>Mashg‘ulot</dt>
            <dd>{user.occupation}</dd>
          </div>
          <div>
            <dt>Holat</dt>
            <dd>{user.blocked ? 'Bloklangan' : 'Faol'}</dd>
          </div>
        </dl>
      </section>
    </div>
  )
}
