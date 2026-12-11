import { useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useSession } from '../lib/session.tsx'

export function AccountDialog() {
  const { gate, closeGate } = useSession()
  const location = useLocation()
  const ref = useRef<HTMLDialogElement>(null)
  const from = `${location.pathname}${location.search}`

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (gate && !dialog.open) dialog.showModal()
    if (!gate && dialog.open) dialog.close()
  }, [gate])

  return (
    <dialog ref={ref} className="gate" onClose={closeGate} aria-labelledby="gate-title">
      <p className="kicker">Shaxsiy profil</p>
      <h2 id="gate-title">Bu qadam tasdiqlangan profil bilan ochiladi</h2>
      <p>{gate}</p>
      <div className="form-actions">
        <Link className="btn btn-gold" to="/royxat" state={{ from }} onClick={closeGate}>
          Profil yaratish
        </Link>
        <button type="button" className="btn btn-ghost" onClick={closeGate}>
          Yopish
        </button>
      </div>
    </dialog>
  )
}
