import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { Honeypot } from '../components/Honeypot.tsx'
import { useLiveHalls } from '../hooks/useAdminSync.ts'
import { bookSeat, isSeatBooked, isSeatPending, seatsForHall } from '../lib/seats.ts'
import { fullName } from '../lib/format.ts'
import { useSession } from '../lib/session.tsx'
import { usePageTitle } from '../lib/title.ts'

const OFFICE_HALLS = ['elektron', 'ilmiy'] as const

export function HallsPage() {
  usePageTitle('Foydalanish zallari')
  const halls = useLiveHalls()
  const { profile, requestAccess, addRequest } = useSession()
  const [openId, setOpenId] = useState<string | null>('elektron')
  const [selectedSeat, setSelectedSeat] = useState<string | null>(null)
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10))
  const [slot, setSlot] = useState('09:00–12:00')
  const [sent, setSent] = useState('')
  const [, bump] = useState(0)

  useEffect(() => {
    const refresh = () => bump((v) => v + 1)
    window.addEventListener('arm-seats', refresh)
    return () => window.removeEventListener('arm-seats', refresh)
  }, [])

  const officeHalls = useMemo(
    () =>
      halls.filter((h) => OFFICE_HALLS.includes(h.id as (typeof OFFICE_HALLS)[number])).concat(
        halls.filter((h) => !OFFICE_HALLS.includes(h.id as (typeof OFFICE_HALLS)[number])),
      ),
    [halls],
  )

  const active = officeHalls.find((h) => h.id === openId) ?? officeHalls[0]
  const seats = active ? seatsForHall(active.id) : []
  const cols = active?.id === 'elektron' ? 6 : active?.id === 'ilmiy' ? 6 : 5

  function onBookSeat(event: FormEvent) {
    event.preventDefault()
    if (!active || !selectedSeat) return
    if (!profile || !requestAccess('Joy bron qilish uchun profil kerak.')) return
    try {
      bookSeat({
        hallId: active.id,
        seatId: selectedSeat,
        userId: profile.id,
        userName: fullName(profile),
        day,
        slot,
      })
      addRequest({
        kind: 'hall',
        title: `${active.name} · joy`,
        detail: `${selectedSeat} · ${day} · ${slot}`,
      })
      setSent(`${active.name}: ${selectedSeat} so‘rovi yuborildi. Admin tasdiqlagach joy ajratiladi.`)
      setSelectedSeat(null)
      bump((v) => v + 1)
    } catch (err) {
      setSent(err instanceof Error ? err.message : 'Bron qilinmadi')
    }
  }

  return (
    <div className="page">
      <header className="section-head">
        <div>
          <p className="kicker">Makon</p>
          <h1>Foydalanish zallari</h1>
        </div>
      </header>
      <p className="lead">
        Elektron bo‘lim — 18 ta ish joyi. Ilmiy zal — 30 ta o‘tirib ishlash joyi. Ofis tartibida tanlab bron qiling.
        Joylarni superadmin tahrirlaydi.
      </p>
      {sent ? (
        <p className="status-ok" role="status">
          {sent}
        </p>
      ) : null}

      <div className="hall-tabs">
        {officeHalls.map((hall) => (
          <button
            key={hall.id}
            type="button"
            className={active?.id === hall.id ? 'is-active' : ''}
            onClick={() => {
              setOpenId(hall.id)
              setSelectedSeat(null)
            }}
          >
            {hall.name}
            {hall.id === 'elektron' ? ' · 18 joy' : hall.id === 'ilmiy' ? ' · 30 joy' : ` · ${hall.seats}`}
          </button>
        ))}
      </div>

      {active ? (
        <section className="hall-office">
          <div className="hall-office-head">
            <div>
              <p className="eyebrow">{active.floor}</p>
              <h2>{active.name}</h2>
              <p>{active.note}</p>
              <p className="meta">
                <span>{active.hours}</span>
                <span>{seats.length || active.seats} o‘rin</span>
              </p>
            </div>
          </div>

          {seats.length > 0 ? (
            <>
              <div className="seat-grid" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
                {seats.map((seat) => {
                  const booked = isSeatBooked(active.id, seat.id, day, slot)
                  const pending = isSeatPending(active.id, seat.id, day, slot)
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={booked || pending}
                      className={`seat ${selectedSeat === seat.id ? 'is-selected' : ''} ${booked ? 'is-booked' : ''} ${pending ? 'is-pending' : ''} ${!booked && !pending ? 'is-free' : ''}`}
                      onClick={() => setSelectedSeat(seat.id)}
                    >
                      {seat.label}
                    </button>
                  )
                })}
              </div>
              <form className="stack reserve-box" onSubmit={onBookSeat}>
                <Honeypot />
                <div className="admin-form-grid">
                  <label className="field">
                    Kun
                    <input type="date" value={day} onChange={(e) => setDay(e.target.value)} required />
                  </label>
                  <label className="field">
                    Vaqt
                    <select value={slot} onChange={(e) => setSlot(e.target.value)}>
                      {['09:00–12:00', '12:00–15:00', '15:00–18:00'].map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="meta">
                  <span>Yashil — bo‘sh</span>
                  <span>Qizil — band</span>
                  <span>Sariq — so‘rov</span>
                </p>
                <p>{selectedSeat ? `Tanlangan joy: ${selectedSeat}` : 'Pastdagi sxemadan joy tanlang.'}</p>
                <button type="submit" className="btn btn-pine" disabled={!selectedSeat}>
                  Bron so‘rovi yuborish
                </button>
              </form>
            </>
          ) : (
            <p className="empty">Bu zal uchun o‘rin sxemasi yo‘q — umumiy so‘rov qoldiring.</p>
          )}
        </section>
      ) : null}
    </div>
  )
}
