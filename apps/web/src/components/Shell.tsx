import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { navItems } from '../data/content.ts'
import { centerInfo } from '../data/center.ts'
import { legalInfo } from '../data/legal.ts'
import { fullName } from '../lib/format.ts'
import { loadNotifications, unreadCount } from '../lib/notifications.ts'
import { useSession } from '../lib/session.tsx'
import { AccountDialog } from './AccountDialog.tsx'

export function UserShell() {
  const { profile } = useSession()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [unread, setUnread] = useState(() => unreadCount())

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    const refresh = () => setUnread(unreadCount())
    refresh()
    window.addEventListener('arm-notifications', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('arm-notifications', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  useEffect(() => {
    loadNotifications()
  }, [])

  return (
    <>
      <a className="skip" href="#content">
        Asosiy qismga o‘tish
      </a>
      <header className="topbar">
        <div className="top-row">
          <Link className="brand" to="/">
            <span className="mark" aria-hidden="true">
              ARM
            </span>
            <span className="brand-text">
              <strong>Axborot resurs markazi</strong>
              <small>Jizzax politexnika instituti</small>
            </span>
          </Link>
          <button
            type="button"
            className="nav-toggle"
            aria-expanded={open}
            aria-controls="main-nav"
            onClick={() => setOpen((value) => !value)}
          >
            Bo‘limlar
          </button>
          <div className="account-slot">
            <Link className="notify-bell" to="/bildirishnomalar" aria-label="Bildirishnomalar">
              <span aria-hidden="true">◉</span>
              {unread > 0 ? <em>{unread > 9 ? '9+' : unread}</em> : null}
            </Link>
            {profile ? (
              <Link className="who" to="/profil">
                <img src={profile.faceImage} alt="" width={36} height={36} />
                <span>{fullName(profile)}</span>
              </Link>
            ) : (
              <Link className="btn btn-gold" to="/royxat">
                Profil yaratish
              </Link>
            )}
          </div>
        </div>
        <nav id="main-nav" className={open ? 'main-nav is-open' : 'main-nav'} aria-label="Asosiy">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? 'nav-link is-active' : 'nav-link')}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
      </header>
      {profile ? (
        <p className="guest-strip is-in">
          Profil tasdiqlangan. Tekin nashr, xarid va xizmat so‘rovlari ochiq.
        </p>
      ) : (
        <p className="guest-strip">
          Tizim bilan tanishish bepul. Kitob o‘qish, xarid va so‘rov uchun yuzingiz tasdiqlangan profil ochiladi.
        </p>
      )}
      <main id="content" className={location.pathname === '/' ? 'canvas canvas-home' : 'canvas'}>
        <Outlet />
      </main>
      <footer className="footer">
        <div>
          <h3>{centerInfo.name}</h3>
          <p>{centerInfo.institute}</p>
          <p>{centerInfo.address}</p>
          <p>
            {centerInfo.phone} · {centerInfo.email}
          </p>
          <p>{legalInfo.rights}</p>
        </div>
        <div>
          <h3>{legalInfo.privacyTitle}</h3>
          <p>{legalInfo.privacy}</p>
          <Link to="/murojaat">Murojaat</Link>
        </div>
        <div>
          <h3>Ishlab chiquvchi</h3>
          <p>{legalInfo.company}</p>
          <p>{legalInfo.companyNote}</p>
          <p>Qo‘llab-quvvatlash: {legalInfo.support}</p>
        </div>
      </footer>
      <AccountDialog />
    </>
  )
}
