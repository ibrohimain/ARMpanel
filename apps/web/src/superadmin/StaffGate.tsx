import { useState, type FormEvent, type ReactNode } from 'react'
import { currentStaffSession, loginStaff, logoutStaff, type StaffSession } from '../lib/boss.ts'

export function StaffGate({
  children,
  allow,
}: {
  children: (session: StaffSession) => ReactNode
  allow: Array<StaffSession['role']>
}) {
  const [session, setSession] = useState(() => currentStaffSession())
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  function onSubmit(event: FormEvent) {
    event.preventDefault()
    const next = loginStaff(login, password)
    if (!next || !allow.includes(next.role)) {
      setError('Login yoki parol noto‘g‘ri, yoki huquq yetarli emas.')
      logoutStaff()
      setSession(null)
      return
    }
    setError('')
    setSession(next)
  }

  if (!session || !allow.includes(session.role)) {
    return (
      <div className="staff-gate">
        <form className="staff-gate-card" onSubmit={onSubmit}>
          <p className="kicker">Xodim kirishi</p>
          <h1>Superadmin panel</h1>
          <p>Huquqni Big BOS beradi. Demo: <code>superadmin</code> / <code>ArmAdmin2026</code></p>
          <label>
            Login
            <input value={login} onChange={(e) => setLogin(e.target.value)} autoComplete="username" required />
          </label>
          <label>
            Parol
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error ? <p className="empty">{error}</p> : null}
          <button type="submit" className="btn btn-pine">
            Kirish
          </button>
        </form>
      </div>
    )
  }

  return (
    <>
      <div className="staff-bar">
        <span>
          {session.name} · {session.role}
        </span>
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
      </div>
      {children(session)}
    </>
  )
}
