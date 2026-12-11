import { useMemo, useState, type FormEvent } from 'react'
import { NavLink, Outlet, Route, Routes } from 'react-router-dom'
import { leaderboard, todayVisits } from '../lib/activity.ts'
import {
  currentStaffSession,
  grantSuperAdmin,
  loadBossState,
  loginStaff,
  logoutStaff,
  setApproval,
  toggleStaff,
  totalRevenue,
  type StaffSession,
} from '../lib/boss.ts'
import { usePageTitle } from '../lib/title.ts'
import { loadAdminState } from '../superadmin/adminStore.ts'

export function BigBosApp() {
  return (
    <Routes>
      <Route element={<BossLayout />}>
        <Route index element={<BossDashboard />} />
        <Route path="xodimlar" element={<BossStaffPage />} />
        <Route path="roziliklar" element={<BossApprovalsPage />} />
        <Route path="hisobotlar" element={<BossReportsPage />} />
      </Route>
    </Routes>
  )
}

function BossLayout() {
  usePageTitle('Big BOS')
  const [session, setSession] = useState(() => currentStaffSession())
  const [login, setLogin] = useState('boss')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const next = loginStaff(login, password)
    if (!next || next.role !== 'boss') {
      setError('Faqat Big BOS kirishi mumkin. Demo: boss / BigBos2026')
      logoutStaff()
      setSession(null)
      return
    }
    setError('')
    setSession(next)
  }

  if (!session || session.role !== 'boss') {
    return (
      <div className="staff-gate boss-gate">
        <form className="staff-gate-card" onSubmit={onSubmit}>
          <p className="kicker">Big BOS</p>
          <h1>Yagona nazorat paneli</h1>
          <p>Tushum, hisobot, rozilik va Superadmin huquqlari shu yerdan.</p>
          <label>
            Login
            <input value={login} onChange={(e) => setLogin(e.target.value)} required />
          </label>
          <label>
            Parol
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </label>
          {error ? <p className="empty">{error}</p> : null}
          <button type="submit" className="btn btn-gold">
            Kirish
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="admin boss">
      <aside className="admin-side">
        <p className="mark">ARM</p>
        <strong>Big BOS</strong>
        <p>{session.name} — to‘liq tizim nazorati</p>
        <nav aria-label="Big BOS">
          <NavLink to="/big-bos" end>
            Boshqaruv
          </NavLink>
          <NavLink to="/big-bos/xodimlar">Xodimlar</NavLink>
          <NavLink to="/big-bos/roziliklar">Roziliklar</NavLink>
          <NavLink to="/big-bos/hisobotlar">Hisobotlar</NavLink>
        </nav>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => {
            logoutStaff()
            setSession(null)
          }}
        >
          Chiqish
        </button>
      </aside>
      <section className="admin-main">
        <Outlet context={session} />
      </section>
    </div>
  )
}

function BossDashboard() {
  const boss = loadBossState()
  const admin = loadAdminState()
  const top = leaderboard(5)
  const visits = todayVisits()
  const revenue = totalRevenue(boss)

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Big BOS</p>
          <h1>Tizim nazorati</h1>
        </div>
        <p className="admin-sub">Statistika, tushum va faol kutubxonchilik reytingi.</p>
      </header>
      <div className="admin-stats">
        <article>
          <strong>{admin.users.length}</strong>
          <span>Foydalanuvchilar</span>
        </article>
        <article>
          <strong>{visits.length}</strong>
          <span>Bugungi tashrif</span>
        </article>
        <article>
          <strong>{(revenue / 1000).toFixed(0)}k</strong>
          <span>Tushum (so‘m)</span>
        </article>
        <article>
          <strong>{boss.approvals.filter((a) => a.status === 'pending').length}</strong>
          <span>Kutilayotgan rozilik</span>
        </article>
        <article>
          <strong>{boss.staff.filter((s) => s.role === 'superadmin' && s.active).length}</strong>
          <span>Faol Superadmin</span>
        </article>
        <article>
          <strong>{admin.books.filter((b) => b.published).length}</strong>
          <span>Nashrlar</span>
        </article>
      </div>
      <section className="admin-panel">
        <div className="admin-panel-head">
          <h2>Eng faol kitobxonlar</h2>
        </div>
        <ul className="admin-list">
          {top.map((row, index) => (
            <li key={row.userId}>
              <strong>
                #{index + 1} · {row.userName || row.cardNumber}
              </strong>
              <p>{row.points} ball</p>
            </li>
          ))}
          {top.length === 0 ? <p className="empty">Hali ball yig‘ilmagan.</p> : null}
        </ul>
      </section>
    </div>
  )
}

function BossStaffPage() {
  const session = currentStaffSession() as StaffSession
  const [state, setState] = useState(() => loadBossState())
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  function refresh() {
    setState(loadBossState())
  }

  function onGrant(event: FormEvent) {
    event.preventDefault()
    try {
      grantSuperAdmin({ login, password, name, note, byBossId: session.staffId })
      setLogin('')
      setPassword('')
      setName('')
      setNote('')
      setError('')
      refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Xato')
    }
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Xodimlar</p>
          <h1>Superadmin huquqi</h1>
        </div>
        <p className="admin-sub">Mualliflik / kirish darajasini faqat Big BOS beradi.</p>
      </header>

      <form className="admin-panel admin-form-grid" onSubmit={onGrant}>
        <label>
          Ism
          <input value={name} onChange={(e) => setName(e.target.value)} required />
        </label>
        <label>
          Login
          <input value={login} onChange={(e) => setLogin(e.target.value)} required />
        </label>
        <label>
          Parol
          <input value={password} onChange={(e) => setPassword(e.target.value)} required />
        </label>
        <label>
          Izoh
          <input value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        {error ? <p className="empty">{error}</p> : null}
        <button type="submit" className="btn btn-pine">
          Superadmin yaratish
        </button>
      </form>

      <section className="admin-panel">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Ism</th>
              <th>Login</th>
              <th>Rol</th>
              <th>Holat</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {state.staff.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.login}</td>
                <td>{item.role}</td>
                <td>{item.active ? 'Faol' : 'O‘chirilgan'}</td>
                <td>
                  {item.role !== 'boss' ? (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        toggleStaff(item.id, !item.active)
                        refresh()
                      }}
                    >
                      {item.active ? 'To‘xtatish' : 'Yoqish'}
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}

function BossApprovalsPage() {
  const [state, setState] = useState(() => loadBossState())
  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Roziliklar</p>
          <h1>Tasdiqlashlar</h1>
        </div>
      </header>
      <ul className="admin-list">
        {state.approvals.map((item) => (
          <li key={item.id}>
            <strong>{item.title}</strong>
            <p>
              {item.detail} · {item.kind} · {item.status}
            </p>
            {item.status === 'pending' ? (
              <div className="admin-table-actions">
                <button
                  type="button"
                  className="btn btn-pine"
                  onClick={() => {
                    setApproval(item.id, 'approved')
                    setState(loadBossState())
                  }}
                >
                  Tasdiqlash
                </button>
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => {
                    setApproval(item.id, 'rejected')
                    setState(loadBossState())
                  }}
                >
                  Rad etish
                </button>
              </div>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  )
}

function BossReportsPage() {
  const boss = loadBossState()
  const admin = loadAdminState()
  const revenue = useMemo(() => totalRevenue(boss), [boss])
  const top = leaderboard(10)

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Hisobotlar</p>
          <h1>Tahlil</h1>
        </div>
      </header>
      <div className="admin-stats">
        <article>
          <strong>{revenue.toLocaleString('uz-UZ')}</strong>
          <span>Jami tushum</span>
        </article>
        <article>
          <strong>{admin.requests.length}</strong>
          <span>So‘rovlar</span>
        </article>
        <article>
          <strong>{todayVisits().length}</strong>
          <span>Bugungi tashrif</span>
        </article>
      </div>
      <section className="admin-panel">
        <h2>Tushumlar</h2>
        <ul className="admin-list">
          {boss.revenue.map((row) => (
            <li key={row.id}>
              <strong>{row.label}</strong>
              <p>
                {row.amount.toLocaleString('uz-UZ')} so‘m · {row.source}
              </p>
            </li>
          ))}
        </ul>
      </section>
      <section className="admin-panel">
        <h2>Faollik reytingi</h2>
        <ul className="admin-list">
          {top.map((row, index) => (
            <li key={row.userId}>
              <strong>
                #{index + 1} · {row.cardNumber}
              </strong>
              <p>{row.points} ball</p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
