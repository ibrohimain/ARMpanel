export const SEATS_KEY = 'jpi-arm-hall-seats'

export type HallSeat = {
  id: string
  hallId: string
  label: string
  row: number
  col: number
  active: boolean
}

export type SeatBookingStatus = 'pending' | 'approved' | 'rejected'

export type SeatBooking = {
  id: string
  hallId: string
  seatId: string
  userId: string
  userName: string
  day: string
  slot: string
  createdAt: string
  status: SeatBookingStatus
}

export type SeatsState = {
  seats: HallSeat[]
  bookings: SeatBooking[]
}

const HALL_SPECS = [
  { hallId: 'elektron', count: 18, cols: 6, prefix: 'E' },
  { hallId: 'ilmiy', count: 30, cols: 6, prefix: 'I' },
] as const

function seedSeats(): HallSeat[] {
  const seats: HallSeat[] = []
  for (const spec of HALL_SPECS) {
    for (let i = 0; i < spec.count; i += 1) {
      const row = Math.floor(i / spec.cols) + 1
      const col = (i % spec.cols) + 1
      seats.push({
        id: `${spec.hallId}-s${i + 1}`,
        hallId: spec.hallId,
        label: `${spec.prefix}${String(i + 1).padStart(2, '0')}`,
        row,
        col,
        active: true,
      })
    }
  }
  return seats
}

export function loadSeatsState(): SeatsState {
  try {
    const raw = localStorage.getItem(SEATS_KEY)
    if (!raw) {
      const seeded = { seats: seedSeats(), bookings: [] as SeatBooking[] }
      localStorage.setItem(SEATS_KEY, JSON.stringify(seeded))
      return seeded
    }
    const parsed = JSON.parse(raw) as SeatsState
    parsed.bookings = (parsed.bookings ?? []).map((item) => ({
      ...item,
      status: item.status ?? 'approved',
    }))
    return parsed
  } catch {
    const seeded = { seats: seedSeats(), bookings: [] as SeatBooking[] }
    localStorage.setItem(SEATS_KEY, JSON.stringify(seeded))
    return seeded
  }
}

export function saveSeatsState(state: SeatsState) {
  localStorage.setItem(SEATS_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('arm-seats'))
}

export function seatsForHall(hallId: string) {
  return loadSeatsState().seats.filter((item) => item.hallId === hallId && item.active)
}

/** Band = tasdiqlangan bron */
export function isSeatBooked(hallId: string, seatId: string, day: string, slot: string) {
  return loadSeatsState().bookings.some(
    (item) =>
      item.hallId === hallId &&
      item.seatId === seatId &&
      item.day === day &&
      item.slot === slot &&
      item.status === 'approved',
  )
}

export function isSeatPending(hallId: string, seatId: string, day: string, slot: string) {
  return loadSeatsState().bookings.some(
    (item) =>
      item.hallId === hallId &&
      item.seatId === seatId &&
      item.day === day &&
      item.slot === slot &&
      item.status === 'pending',
  )
}

export function bookSeat(input: Omit<SeatBooking, 'id' | 'createdAt' | 'status'> & { status?: SeatBookingStatus }) {
  const state = loadSeatsState()
  if (isSeatBooked(input.hallId, input.seatId, input.day, input.slot)) {
    throw new Error('Bu joy band')
  }
  if (isSeatPending(input.hallId, input.seatId, input.day, input.slot)) {
    throw new Error('Bu joy uchun so‘rov allaqachon yuborilgan')
  }
  state.bookings = [
    {
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: input.status ?? 'pending',
      ...input,
    },
    ...state.bookings,
  ]
  saveSeatsState(state)
}

export function decideSeatBooking(id: string, status: 'approved' | 'rejected') {
  const state = loadSeatsState()
  state.bookings = state.bookings.map((item) => (item.id === id ? { ...item, status } : item))
  saveSeatsState(state)
}

export function pendingSeatBookings() {
  return loadSeatsState().bookings.filter((item) => item.status === 'pending')
}

export function upsertSeat(seat: HallSeat) {
  const state = loadSeatsState()
  const exists = state.seats.some((item) => item.id === seat.id)
  state.seats = exists
    ? state.seats.map((item) => (item.id === seat.id ? seat : item))
    : [...state.seats, seat]
  saveSeatsState(state)
}

export function removeSeat(id: string) {
  const state = loadSeatsState()
  state.seats = state.seats.filter((item) => item.id !== id)
  saveSeatsState(state)
}

export function hallSeatCapacity(hallId: string) {
  return seatsForHall(hallId).length
}
