import { Link } from 'react-router-dom'
import { currentStaffSession } from '../../lib/boss.ts'

export function MoreAdminPage() {
  const session = currentStaffSession()
  const canInventory = session?.role === 'superadmin' || session?.role === 'boss'
  const items = [
    ...(canInventory
      ? [{ to: '/boshqaruv/inventar', title: 'Inventar', detail: 'Polka/stol/javon + resurs QR (faqat Superadmin)' }]
      : []),
    { to: '/boshqaruv/postlar', title: 'Postlar', detail: 'Tekshiruv va nashr' },
    { to: '/boshqaruv/zallar', title: 'Zallar', detail: 'O‘rin va e’lonlar' },
    { to: '/boshqaruv/yangiliklar', title: 'Yangiliklar', detail: 'Tizim xabarlari' },
    { to: '/boshqaruv/murojaatlar', title: 'Murojaatlar', detail: 'Chat va so‘rovlar' },
  ]

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Yana</p>
          <h1>Qo‘shimcha amallar</h1>
        </div>
        <p className="admin-sub">Inventar katalogi faqat Superadminlarga ko‘rinadi.</p>
      </header>
      <div className="admin-halls">
        {items.map((item) => (
          <Link key={item.to} className="admin-panel" to={item.to}>
            <h2>{item.title}</h2>
            <p>{item.detail}</p>
          </Link>
        ))}
      </div>
    </div>
  )
}
