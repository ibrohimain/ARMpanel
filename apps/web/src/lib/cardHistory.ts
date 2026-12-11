import type { CardHistoryItem, CardHistoryKind } from '../domain/types.ts'

const KEY = 'jpi-arm-card-history'

function readAll(): CardHistoryItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as CardHistoryItem[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function writeAll(list: CardHistoryItem[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 300)))
  window.dispatchEvent(new CustomEvent('arm-card-history'))
}

export function loadCardHistory(userId?: string, cardNumber?: string) {
  const all = readAll()
  if (!userId && !cardNumber) return all
  return all.filter(
    (item) => (userId && item.userId === userId) || (cardNumber && item.cardNumber === cardNumber),
  )
}

export function pushCardHistory(entry: {
  userId: string
  cardNumber: string
  kind: CardHistoryKind
  title: string
  detail: string
}) {
  const item: CardHistoryItem = {
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    ...entry,
  }
  writeAll([item, ...readAll()])
  return item
}

export function historyLabel(kind: CardHistoryKind) {
  switch (kind) {
    case 'register':
      return 'Ro‘yxat'
    case 'purchase':
      return 'Xarid'
    case 'order':
      return 'Buyurtma'
    case 'reserve':
      return 'Bron'
    case 'checkout':
      return 'Olingan'
    case 'return':
      return 'Qaytarilgan'
    case 'hall':
      return 'Zal'
    case 'visit':
      return 'Tashrif'
    case 'science':
      return 'Ilmiy'
    default:
      return 'Boshqa'
  }
}
