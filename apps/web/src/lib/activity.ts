import { pushCardHistory } from './cardHistory.ts'
import { pushNotification } from './notifications.ts'

export const VISITS_KEY = 'jpi-arm-visits'
export const POINTS_KEY = 'jpi-arm-activity-points'

export type ActivityKind = 'visit' | 'reserve' | 'purchase' | 'bonus'

export const POINT_VALUES: Record<ActivityKind, number> = {
  visit: 1,
  reserve: 1,
  purchase: 1,
  bonus: 1,
}

export type LibraryVisit = {
  id: string
  userId: string
  cardNumber: string
  userName: string
  checkInAt: string
  checkOutAt?: string
  status: 'inside' | 'left'
  byStaff?: string
  note?: string
}

export type PointEvent = {
  id: string
  userId: string
  cardNumber: string
  kind: ActivityKind
  points: number
  title: string
  createdAt: string
}

export type UserScore = {
  userId: string
  cardNumber: string
  userName?: string
  points: number
  events: PointEvent[]
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function writeVisits(list: LibraryVisit[]) {
  localStorage.setItem(VISITS_KEY, JSON.stringify(list.slice(0, 500)))
  window.dispatchEvent(new CustomEvent('arm-visits'))
}

function writePoints(list: PointEvent[]) {
  localStorage.setItem(POINTS_KEY, JSON.stringify(list.slice(0, 800)))
  window.dispatchEvent(new CustomEvent('arm-points'))
}

export function loadVisits(userId?: string) {
  const all = readJson<LibraryVisit[]>(VISITS_KEY, [])
  return userId ? all.filter((item) => item.userId === userId) : all
}

export function openVisitFor(userId: string) {
  return loadVisits(userId).find((item) => item.status === 'inside')
}

export function todayVisits() {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  return loadVisits().filter((item) => new Date(item.checkInAt) >= start)
}

export function currentlyInside() {
  return loadVisits().filter((item) => item.status === 'inside')
}

export function checkInVisitor(input: {
  userId: string
  cardNumber: string
  userName: string
  byStaff?: string
  note?: string
}) {
  const existing = openVisitFor(input.userId)
  if (existing) return existing

  const visit: LibraryVisit = {
    id: crypto.randomUUID(),
    userId: input.userId,
    cardNumber: input.cardNumber,
    userName: input.userName,
    checkInAt: new Date().toISOString(),
    status: 'inside',
    byStaff: input.byStaff,
    note: input.note,
  }
  writeVisits([visit, ...loadVisits()])
  pushCardHistory({
    userId: input.userId,
    cardNumber: input.cardNumber,
    kind: 'visit',
    title: 'Kutubxonaga keldi',
    detail: input.note || 'Kirish qayd etildi',
  })
  awardPoints({
    userId: input.userId,
    cardNumber: input.cardNumber,
    kind: 'visit',
    title: 'Kutubxonaga tashrif',
  })
  pushNotification({
    source: 'action',
    title: 'Tashrif qayd etildi',
    body: `${input.userName} kutubxonaga kirdi`,
    href: '/profil',
  })
  return visit
}

export function checkOutVisitor(userId: string, byStaff?: string) {
  const all = loadVisits()
  const idx = all.findIndex((item) => item.userId === userId && item.status === 'inside')
  if (idx < 0) return null
  const visit: LibraryVisit = {
    ...all[idx],
    status: 'left',
    checkOutAt: new Date().toISOString(),
    byStaff: byStaff || all[idx].byStaff,
  }
  const next = [...all]
  next[idx] = visit
  writeVisits(next)
  pushCardHistory({
    userId: visit.userId,
    cardNumber: visit.cardNumber,
    kind: 'visit',
    title: 'Kutubxonadan chiqdi',
    detail: `Ketish · ${new Date(visit.checkOutAt!).toLocaleTimeString('uz-UZ')}`,
  })
  pushNotification({
    source: 'action',
    title: 'Chiqish qayd etildi',
    body: `${visit.userName} kutubxonadan chiqdi`,
    href: '/profil',
  })
  return visit
}

export function loadPointEvents(userId?: string) {
  const all = readJson<PointEvent[]>(POINTS_KEY, [])
  return userId ? all.filter((item) => item.userId === userId) : all
}

export function scoreForUser(userId: string) {
  return loadPointEvents(userId).reduce((sum, item) => sum + item.points, 0)
}

export function awardPoints(input: {
  userId: string
  cardNumber: string
  kind: ActivityKind
  title: string
  points?: number
}) {
  const points = input.points ?? POINT_VALUES[input.kind]
  const event: PointEvent = {
    id: crypto.randomUUID(),
    userId: input.userId,
    cardNumber: input.cardNumber,
    kind: input.kind,
    points,
    title: input.title,
    createdAt: new Date().toISOString(),
  }
  writePoints([event, ...loadPointEvents()])
  return event
}

export function leaderboard(limit = 20): UserScore[] {
  const map = new Map<string, UserScore>()
  for (const event of loadPointEvents()) {
    const current = map.get(event.userId) ?? {
      userId: event.userId,
      cardNumber: event.cardNumber,
      points: 0,
      events: [],
    }
    current.points += event.points
    current.events.push(event)
    map.set(event.userId, current)
  }
  for (const visit of loadVisits()) {
    const row = map.get(visit.userId)
    if (row && !row.userName) row.userName = visit.userName
  }
  return [...map.values()].sort((a, b) => b.points - a.points).slice(0, limit)
}
