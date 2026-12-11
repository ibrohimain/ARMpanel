import { Link } from 'react-router-dom'
import { usePageTitle } from '../lib/title.ts'

export function NotFoundPage() {
  usePageTitle('Sahifa topilmadi')
  return (
    <div className="page">
      <p className="kicker">404</p>
      <h1>Bu sahifa yo‘q</h1>
      <p className="lead">Manzil o‘zgargan yoki noto‘g‘ri yozilgan bo‘lishi mumkin.</p>
      <Link className="btn btn-pine" to="/">
        Bosh sahifa
      </Link>
    </div>
  )
}
