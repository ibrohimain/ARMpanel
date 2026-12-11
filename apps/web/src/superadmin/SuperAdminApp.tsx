import { NavLink, Outlet, Route, Routes } from 'react-router-dom'
import type { StaffSession } from '../lib/boss.ts'
import { usePageTitle } from '../lib/title.ts'
import { AdminProvider } from './AdminContext.tsx'
import { StaffGate } from './StaffGate.tsx'
import { ContactAdminPage } from './pages/ContactAdminPage.tsx'
import { DashboardPage } from './pages/DashboardPage.tsx'
import { FondPage } from './pages/FondPage.tsx'
import { HallsAdminPage } from './pages/HallsAdminPage.tsx'
import { AccessAdminPage } from './pages/AccessAdminPage.tsx'
import { InventoryPage } from './pages/InventoryPage.tsx'
import { NewsAdminPage } from './pages/NewsAdminPage.tsx'
import { PostsPage } from './pages/PostsPage.tsx'
import { ScannerPage } from './pages/ScannerPage.tsx'
import { UserChatPage } from './pages/UserChatPage.tsx'
import { UserDetailPage } from './pages/UserDetailPage.tsx'
import { UsersPage } from './pages/UsersPage.tsx'

/** Asosiy bo‘limlar — oldingi tartib saqlanadi. Yangilanishlar pastga qo‘shimcha. */
const coreLinks = [
  { to: '/boshqaruv', label: 'Bosh sahifa', end: true },
  { to: '/boshqaruv/foydalanuvchilar', label: 'Foydalanuvchilar', end: false },
  { to: '/boshqaruv/postlar', label: 'Postlar', end: false },
  { to: '/boshqaruv/fond', label: 'Fond', end: false },
  { to: '/boshqaruv/ruxsatlar', label: 'Ruxsatlar', end: false },
  { to: '/boshqaruv/zallar', label: 'Zallar', end: false },
  { to: '/boshqaruv/yangiliklar', label: 'Yangiliklar', end: false },
  { to: '/boshqaruv/murojaatlar', label: 'Murojaatlar', end: false },
]

export function SuperAdminApp() {
  return (
    <StaffGate allow={['superadmin', 'boss', 'librarian']}>
      {(session) => (
        <AdminProvider>
          <Routes>
            <Route element={<AdminLayout session={session} />}>
              <Route index element={<DashboardPage />} />
              <Route path="foydalanuvchilar" element={<UsersPage />} />
              <Route path="foydalanuvchilar/:userId" element={<UserDetailPage />} />
              <Route path="foydalanuvchilar/:userId/chat" element={<UserChatPage />} />
              <Route path="postlar" element={<PostsPage />} />
              <Route path="fond" element={<FondPage />} />
              <Route path="ruxsatlar" element={<AccessAdminPage />} />
              <Route path="zallar" element={<HallsAdminPage />} />
              <Route path="yangiliklar" element={<NewsAdminPage />} />
              <Route path="murojaatlar" element={<ContactAdminPage />} />
              <Route path="skaner" element={<ScannerPage />} />
              {canManageInventory(session) ? <Route path="inventar" element={<InventoryPage />} /> : null}
              <Route path="*" element={<MissingAdminPage />} />
            </Route>
          </Routes>
        </AdminProvider>
      )}
    </StaffGate>
  )
}

function canManageInventory(session: StaffSession) {
  return session.role === 'superadmin' || session.role === 'boss'
}

function AdminLayout({ session }: { session: StaffSession }) {
  usePageTitle('Superadmin')
  const extraLinks = [
    { to: '/boshqaruv/skaner', label: 'Skaner', end: false },
    ...(canManageInventory(session)
      ? [{ to: '/boshqaruv/inventar', label: 'Inventar', end: false }]
      : []),
  ]

  return (
    <div className="admin">
      <aside className="admin-side">
        <p className="mark">ARM</p>
        <strong>Superadmin</strong>
        <p>Xodimlar paneli. Foydalanuvchi saytidan mustaqil.</p>
        <nav aria-label="Xodimlar">
          {coreLinks.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <p className="admin-nav-extra">Qo‘shimcha</p>
        <nav aria-label="Qo‘shimcha">
          {extraLinks.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end}>
              {item.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="admin-main">
        <Outlet />
      </section>
    </div>
  )
}

function MissingAdminPage() {
  return (
    <article className="admin-page">
      <h1>Bo‘lim topilmadi</h1>
      <p>Chapdagi menyudan bo‘lim tanlang.</p>
    </article>
  )
}
