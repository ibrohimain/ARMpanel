import type { AppNotification } from '../domain/types.ts'

const KEY = 'jpi-arm-notifications'

function read(): AppNotification[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return seedIfEmpty()
    const list = JSON.parse(raw) as AppNotification[]
    return Array.isArray(list) ? list : seedIfEmpty()
  } catch {
    return seedIfEmpty()
  }
}

function write(list: AppNotification[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 80)))
}

function seedIfEmpty(): AppNotification[] {
  const seeded: AppNotification[] = [
    {
      id: 'sys-welcome',
      title: 'Xush kelibsiz',
      body: 'Axborot resurs markazi bildirishnomalari shu yerda chiqadi.',
      createdAt: new Date().toISOString(),
      read: false,
      href: '/bildirishnomalar',
      source: 'system',
    },
  ]
  write(seeded)
  return seeded
}

export function loadNotifications(): AppNotification[] {
  return read()
}

export function unreadCount(): number {
  return read().filter((item) => !item.read).length
}

export function pushNotification(
  entry: Omit<AppNotification, 'id' | 'createdAt' | 'read'> & { id?: string; createdAt?: string; read?: boolean },
) {
  const next: AppNotification = {
    id: entry.id ?? crypto.randomUUID(),
    title: entry.title,
    body: entry.body,
    href: entry.href,
    source: entry.source,
    createdAt: entry.createdAt ?? new Date().toISOString(),
    read: entry.read ?? false,
  }
  const list = [next, ...read().filter((item) => item.id !== next.id)]
  write(list)
  window.dispatchEvent(new CustomEvent('arm-notifications'))
  return list
}

export function markAllRead() {
  const list = read().map((item) => ({ ...item, read: true }))
  write(list)
  window.dispatchEvent(new CustomEvent('arm-notifications'))
  return list
}

export function markRead(id: string) {
  const list = read().map((item) => (item.id === id ? { ...item, read: true } : item))
  write(list)
  window.dispatchEvent(new CustomEvent('arm-notifications'))
  return list
}
