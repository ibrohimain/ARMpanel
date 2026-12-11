import type { Book, BookReservation, CartItem } from '../domain/types.ts'
import { awardPoints } from './activity.ts'
import { pushCardHistory } from './cardHistory.ts'
import { pushNotification } from './notifications.ts'

const CART_KEY = 'jpi-arm-cart'
const RESERVE_KEY = 'jpi-arm-reservations'

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function loadCart(): CartItem[] {
  return readJson(CART_KEY, [])
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(CART_KEY, JSON.stringify(items))
  window.dispatchEvent(new CustomEvent('arm-cart'))
}

export function addToCart(book: Book) {
  const items = loadCart().filter((item) => item.bookId !== book.id)
  items.unshift({
    bookId: book.id,
    title: book.title,
    price: book.price ?? 0,
    format: book.format ?? 'electronic',
    addedAt: new Date().toISOString(),
  })
  saveCart(items)
  pushNotification({
    source: 'action',
    title: 'Savatga qo‘shildi',
    body: book.title,
    href: '/savat',
  })
  return items
}

export function removeFromCart(bookId: string) {
  const next = loadCart().filter((item) => item.bookId !== bookId)
  saveCart(next)
  return next
}

export function clearCart() {
  saveCart([])
}

export function loadReservations(userId?: string) {
  const all = readJson<BookReservation[]>(RESERVE_KEY, [])
  return userId ? all.filter((item) => item.userId === userId) : all
}

export function reserveBook(input: {
  book: Book
  userId: string
  cardNumber: string
  pickupSlot: string
}) {
  const item: BookReservation = {
    id: crypto.randomUUID(),
    bookId: input.book.id,
    bookTitle: input.book.title,
    userId: input.userId,
    pickupSlot: input.pickupSlot,
    status: 'reserved',
    createdAt: new Date().toISOString(),
  }
  const next = [item, ...loadReservations()]
  localStorage.setItem(RESERVE_KEY, JSON.stringify(next))
  pushCardHistory({
    userId: input.userId,
    cardNumber: input.cardNumber,
    kind: 'reserve',
    title: input.book.title,
    detail: `Bron · olish vaqti: ${input.pickupSlot}`,
  })
  awardPoints({
    userId: input.userId,
    cardNumber: input.cardNumber,
    kind: 'reserve',
    title: `Bron: ${input.book.title}`,
  })
  pushNotification({
    source: 'action',
    title: 'Kitob bron qilindi',
    body: `${input.book.title} · ${input.pickupSlot}`,
    href: '/profil',
  })
  window.dispatchEvent(new CustomEvent('arm-reservations'))
  return item
}

export const pickupSlots = [
  'Bugun 12:00–13:00',
  'Bugun 15:00–16:00',
  'Ertaga 10:00–11:00',
  'Ertaga 16:00–17:00',
  'Indin 09:00–10:00',
]
