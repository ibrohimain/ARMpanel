import { useEffect, useState } from 'react'
import {
  decideSeatBooking,
  isSeatBooked,
  isSeatPending,
  loadSeatsState,
  pendingSeatBookings,
  removeSeat,
  seatsForHall,
  upsertSeat,
  type HallSeat,
} from '../../lib/seats.ts'
import { useAdmin } from '../AdminContext.tsx'

export function HallsAdminPage() {
  const { state, updateHall } = useAdmin()
  const [seatState, setSeatState] = useState(() => loadSeatsState())
  const [hallId, setHallId] = useState('elektron')
  const [day, setDay] = useState(() => new Date().toISOString().slice(0, 10))
  const [slot, setSlot] = useState('09:00–12:00')

  useEffect(() => {
    const refresh = () => setSeatState(loadSeatsState())
    window.addEventListener('arm-seats', refresh)
    return () => window.removeEventListener('arm-seats', refresh)
  }, [])

  const seats = seatsForHall(hallId)
  const pending = pendingSeatBookings()

  function addSeat() {
    const n = seats.length + 1
    const seat: HallSeat = {
      id: `${hallId}-s${Date.now()}`,
      hallId,
      label: `${hallId === 'elektron' ? 'E' : 'I'}${String(n).padStart(2, '0')}`,
      row: Math.ceil(n / 6),
      col: ((n - 1) % 6) + 1,
      active: true,
    }
    upsertSeat(seat)
    setSeatState(loadSeatsState())
  }

  return (
    <div className="admin-page">
      <header className="admin-head">
        <div>
          <p className="kicker">Zallar</p>
          <h1>O‘rin nazorati</h1>
        </div>
        <p className="admin-sub">Raqamlangan joylar. Yashil — bo‘sh, qizil — band. Bron so‘rovlarini tasdiqlang.</p>
      </header>

      <section className="admin-panel">
        <h2>Joy bron so‘rovlari · {pending.length}</h2>
        {pending.length === 0 ? (
          <p className="empty">Kutilayotgan bron yo‘q.</p>
        ) : (
          <div className="req-grid">
            {pending.map((item) => (
              <article key={item.id} className="req-card">
                <strong>
                  {item.hallId} · {item.seatId}
                </strong>
                <p>
                  {item.userName} · {item.day} · {item.slot}
                </p>
                <div className="admin-table-actions">
                  <button
                    type="button"
                    className="btn btn-pine"
                    onClick={() => {
                      decideSeatBooking(item.id, 'approved')
                      setSeatState(loadSeatsState())
                    }}
                  >
                    Tasdiqlash
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => {
                      decideSeatBooking(item.id, 'rejected')
                      setSeatState(loadSeatsState())
                    }}
                  >
                    Rad
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="admin-halls">
        {state.halls.map((hall) => {
          const free = Math.max(0, hall.seats - hall.occupied)
          return (
            <article key={hall.id} className="admin-panel">
              <div className="admin-panel-head">
                <h2>{hall.name}</h2>
                <label className="choice">
                  <input
                    type="checkbox"
                    checked={hall.open}
                    onChange={(e) => updateHall(hall.id, { open: e.target.checked })}
                  />
                  Ochiq
                </label>
              </div>
              <p>
                {hall.floor} · {hall.hours}
              </p>
              <div className="admin-stats compact">
                <article>
                  <strong>{hall.seats}</strong>
                  <span>Jami</span>
                </article>
                <article>
                  <strong>{hall.occupied}</strong>
                  <span>Band</span>
                </article>
                <article>
                  <strong>{free}</strong>
                  <span>Bo‘sh</span>
                </article>
              </div>
              <label className="field">
                <span>E’lon</span>
                <textarea
                  rows={2}
                  value={hall.announcement}
                  onChange={(e) => updateHall(hall.id, { announcement: e.target.value })}
                />
              </label>
            </article>
          )
        })}
      </div>

      <section className="admin-panel">
        <div className="admin-panel-head">
          <h2>Joy sxemasi</h2>
          <div className="admin-table-actions">
            <select value={hallId} onChange={(e) => setHallId(e.target.value)}>
              <option value="elektron">Elektron · 18</option>
              <option value="ilmiy">Ilmiy · 30</option>
            </select>
            <input type="date" value={day} onChange={(e) => setDay(e.target.value)} />
            <select value={slot} onChange={(e) => setSlot(e.target.value)}>
              {['09:00–12:00', '12:00–15:00', '15:00–18:00'].map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            <button type="button" className="btn btn-pine" onClick={addSeat}>
              Joy qo‘shish
            </button>
          </div>
        </div>
        <div className="seat-map">
          {seats.map((seat) => {
            const busy = isSeatBooked(hallId, seat.id, day, slot)
            const wait = isSeatPending(hallId, seat.id, day, slot)
            return (
              <div
                key={seat.id}
                className={`seat-chip ${busy ? 'is-busy' : wait ? 'is-pending' : 'is-free'}`}
                title={seat.label}
              >
                {seat.label}
              </div>
            )
          })}
        </div>
        <p className="meta">
          <span>Yashil — bo‘sh</span>
          <span>Qizil — band</span>
          <span>Sariq — so‘rov</span>
        </p>
        <div className="admin-table-actions" style={{ marginTop: '0.8rem' }}>
          {seats.slice(0, 3).map((seat) => (
            <button
              key={seat.id}
              type="button"
              className="btn btn-ghost"
              onClick={() => {
                removeSeat(seat.id)
                setSeatState(loadSeatsState())
              }}
            >
              {seat.label} o‘chirish
            </button>
          ))}
        </div>
        <p className="empty">Holat: {seatState.bookings.length} ta bron yozuvi</p>
      </section>
    </div>
  )
}
