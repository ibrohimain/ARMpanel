import { pushNotification } from './notifications.ts'

export const ACCESS_KEY = 'jpi-arm-access-requests'

export type AccessAction = 'reserve' | 'purchase' | 'download'
export type AccessStatus = 'pending' | 'approved' | 'rejected'

export type AccessRequest = {
  id: string
  bookId: string
  bookTitle: string
  action: AccessAction
  userId: string
  userName: string
  cardNumber: string
  phone: string
  email: string
  detail: string
  status: AccessStatus
  createdAt: string
  decidedAt?: string
  adminNote?: string
}

function read(): AccessRequest[] {
  try {
    const raw = localStorage.getItem(ACCESS_KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as AccessRequest[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function write(list: AccessRequest[]) {
  localStorage.setItem(ACCESS_KEY, JSON.stringify(list.slice(0, 400)))
  window.dispatchEvent(new CustomEvent('arm-access-requests'))
}

export function loadAccessRequests(userId?: string) {
  const all = read()
  return userId ? all.filter((item) => item.userId === userId) : all
}

export function hasApprovedAccess(userId: string, bookId: string, action: AccessAction) {
  return read().some(
    (item) =>
      item.userId === userId &&
      item.bookId === bookId &&
      item.action === action &&
      item.status === 'approved',
  )
}

export function pendingAccess(userId: string, bookId: string, action: AccessAction) {
  return read().find(
    (item) =>
      item.userId === userId &&
      item.bookId === bookId &&
      item.action === action &&
      item.status === 'pending',
  )
}

export function requestAccessAction(input: Omit<AccessRequest, 'id' | 'createdAt' | 'status'>) {
  const existing = pendingAccess(input.userId, input.bookId, input.action)
  if (existing) return existing
  if (hasApprovedAccess(input.userId, input.bookId, input.action)) {
    return read().find((item) => item.userId === input.userId && item.bookId === input.bookId && item.action === input.action && item.status === 'approved')!
  }
  const item: AccessRequest = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    status: 'pending',
    ...input,
  }
  write([item, ...read()])
  pushNotification({
    source: 'system',
    title: 'Yangi ruxsat so‘rovi',
    body: `${input.userName} · ${input.bookTitle} · ${input.action}`,
    href: '/boshqaruv/ruxsatlar',
  })
  return item
}

export function decideAccess(id: string, status: 'approved' | 'rejected', adminNote?: string) {
  const next = read().map((item) =>
    item.id === id
      ? { ...item, status, adminNote, decidedAt: new Date().toISOString() }
      : item,
  )
  write(next)
  const item = next.find((row) => row.id === id)
  if (item) {
    pushNotification({
      source: 'system',
      title: status === 'approved' ? 'Ruxsat berildi' : 'Ruxsat rad etildi',
      body: `${item.bookTitle} · ${item.action}`,
      href: `/kutubxona/${item.bookId}`,
    })
  }
}

export function actionLabel(action: AccessAction) {
  switch (action) {
    case 'reserve':
      return 'Bron'
    case 'purchase':
      return 'Sotib olish'
    case 'download':
      return 'Yuklab olish'
  }
}
