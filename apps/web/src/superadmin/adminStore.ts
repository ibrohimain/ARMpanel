import { books as seedBooks, halls as seedHalls, articles as seedArticles } from '../data/content.ts'
import { communitySeed } from '../lib/social.ts'
import type {
  AdminBook,
  AdminHall,
  AdminNews,
  AdminRequest,
  AdminState,
  AdminUser,
  ChatMessage,
  ChatThread,
  UserPost,
} from './adminTypes.ts'

const KEY = 'jpi-arm-admin-state'
export const CATALOG_KEY = 'jpi-arm-admin-catalog'
export const COMMUNITY_POSTS_KEY = 'jpi-arm-community-posts'
export const HALLS_KEY = 'jpi-arm-admin-halls'
export const NEWS_KEY = 'jpi-arm-admin-news'

function todayIso() {
  return new Date().toISOString()
}

function dayStamp(offsetHours = 0) {
  const d = new Date()
  d.setHours(d.getHours() - offsetHours)
  return d.toISOString()
}

function seedUsers(): AdminUser[] {
  return communitySeed.map((item, index) => ({
    id: item.id,
    cardNumber: item.cardNumber,
    firstName: item.firstName,
    lastName: item.lastName,
    patronymic: item.patronymic,
    phone: `${item.dialCode} ${item.phone}`,
    email: item.email,
    telegram: item.telegram,
    roleLabel: item.roleLabel,
    occupation: item.occupation,
    region: item.region,
    district: item.district,
    createdAt: item.createdAt,
    blocked: false,
    lastSeen: dayStamp(index + 1),
  }))
}

function seedState(): AdminState {
  const users = seedUsers()
  const threads: ChatThread[] = [
    {
      id: 'th-1',
      userId: 'reader-dilnoza',
      subject: 'Elektron zal o‘rni',
      kind: 'request',
      status: 'open',
      updatedAt: dayStamp(1),
    },
    {
      id: 'th-2',
      userId: 'writer-aziza',
      subject: 'Fondga nashr qo‘shish',
      kind: 'support',
      status: 'pending',
      updatedAt: dayStamp(3),
    },
    {
      id: 'th-3',
      userId: 'reader-bekzod',
      subject: 'Qo‘ng‘iroq: ilmiy ko‘mak',
      kind: 'call',
      status: 'open',
      updatedAt: dayStamp(0.5),
    },
  ]
  const messages: ChatMessage[] = [
    {
      id: 'm1',
      threadId: 'th-1',
      from: 'user',
      text: 'Bugun 15:00 da elektron zalda joy bormi?',
      createdAt: dayStamp(2),
    },
    {
      id: 'm2',
      threadId: 'th-1',
      from: 'admin',
      text: '12 ta bo‘sh o‘rin bor. Joy so‘rovini tasdiqlashimiz mumkin.',
      createdAt: dayStamp(1.5),
    },
    {
      id: 'm3',
      threadId: 'th-2',
      from: 'user',
      text: 'Yangi uslubiy qo‘llanmani fondga yuklamoqchiman.',
      createdAt: dayStamp(4),
    },
    {
      id: 'm4',
      threadId: 'th-3',
      from: 'user',
      text: 'Ilmiy ko‘mak bo‘yicha qo‘ng‘iroq qilmoqchiman.',
      createdAt: dayStamp(1),
    },
  ]
  const posts: UserPost[] = [
    {
      id: 'post-1',
      authorId: 'writer-aziza',
      authorName: 'Karimova Aziza',
      title: 'Yangi uslubiy nashr',
      body: 'Muhandislik matematikasi bo‘yicha qisqa qo‘llanma tayyor. Fondda ochiq.',
      annotation: 'Darslik · Matematika · Bosma va elektron',
      kind: 'book',
      bookId: 'matematika',
      coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
      createdAt: dayStamp(5),
      status: 'published',
      year: 2026,
      publisher: 'JPI ARM',
    },
    {
      id: 'post-2',
      authorId: 'writer-jasur',
      authorName: 'Tursunov Jasur',
      title: 'Haftalik tavsiya',
      body: 'Axborot xavfsizligi asoslari eng ko‘p o‘qilmoqda. Kutubxona a’zolariga tavsiya.',
      annotation: 'Haftalik e’lon · Axborot texnologiyalari',
      kind: 'announce',
      coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
      createdAt: dayStamp(8),
      status: 'published',
      year: 2026,
      publisher: 'Fond muharrirligi',
    },
    {
      id: 'post-3',
      authorId: 'reader-dilnoza',
      authorName: 'Rahimova Dilnoza',
      title: 'O‘qish eslatmasi',
      body: 'Elektron zalda yangi o‘rinlar ochildi. Joy bron qilish mumkin.',
      annotation: 'Yangilik · Zallar',
      kind: 'news',
      coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
      createdAt: dayStamp(10),
      status: 'published',
      year: 2026,
    },
  ]
  const books: AdminBook[] = seedBooks.map((book, index) => ({
    ...book,
    format: book.format ?? (index % 3 === 0 ? 'print' : 'electronic'),
    published: true,
    fileName: `${book.id}.pdf`,
    publisher: book.publisher || 'JPI Axborot resurs markazi',
    extraInfo: book.extraInfo || '',
    coverImage: book.coverImage,
  }))
  const halls: AdminHall[] = seedHalls.map((hall, index) => ({
    ...hall,
    occupied: Math.min(hall.seats, [12, 8, 4, 2, 1][index] ?? 3),
    announcement: index === 0 ? 'Bugun umumiy zal 18:00 gacha ochiq.' : '',
    open: true,
  }))
  const news: AdminNews[] = seedArticles.map((article, index) => ({
    ...article,
    status: index === 0 ? 'published' : index === 1 ? 'draft' : 'published',
    catalog: index % 2 === 0 ? 'Fond' : 'Zallar',
    author: article.author || 'ARM matbuot xizmati',
    publisher: article.publisher || 'JPI ARM',
    year: article.year || Number(article.date.slice(0, 4)),
    coverImage: article.coverImage,
    extraInfo: article.extraInfo || '',
  }))
  const requests: AdminRequest[] = [
    {
      id: 'req-1',
      userId: 'reader-dilnoza',
      userName: 'Rahimova Dilnoza Sodiq qizi',
      kind: 'hall',
      title: 'Elektron zalga joy',
      detail: 'Bugun 15:00–17:00 oralig‘ida E07 o‘rinni bron qilish. Maqsad: kurs ishi uchun elektron resurslar bilan ishlash.',
      createdAt: dayStamp(1),
      status: 'new',
      phone: '+998 94 455 66 77',
      email: 'dilnoza.r@example.uz',
      cardNumber: 'ARM-2025-200011',
      region: 'Jizzax shahri',
      collabOpen: true,
    },
    {
      id: 'req-2',
      userId: 'reader-bekzod',
      userName: 'Aliyev Bekzod Karim o‘g‘li',
      kind: 'science',
      title: 'Adabiyot tanlash',
      detail: 'Kurs ishi: “Qurilish materiallari”. Kerak: 3 ta asosiy manba + 2 ta jurnal. Tillar: o‘zbek/rus.',
      createdAt: dayStamp(2),
      status: 'in_progress',
      phone: '+998 97 788 99 00',
      email: 'bekzod.a@example.uz',
      cardNumber: 'ARM-2025-200022',
      region: 'Jizzax viloyati',
      adminNote: 'Katalogdan 2 ta nom tanlandi — chatda yuborildi.',
      collabOpen: true,
    },
    {
      id: 'req-3',
      userId: 'writer-aziza',
      userName: 'Karimova Aziza',
      kind: 'contact',
      title: 'Fondga yuklash',
      detail: 'PDF + muqova + 4 sahifa rasmi tayyor. Muallif shartnomasi FaceID orqali tasdiqlanadi.',
      createdAt: dayStamp(3),
      status: 'new',
      phone: '+998 90 111 22 33',
      email: 'aziza.k@example.uz',
      cardNumber: 'ARM-2025-300001',
      region: 'Jizzax shahri',
      collabOpen: true,
    },
    {
      id: 'req-4',
      userId: 'reader-bekzod',
      userName: 'Aliyev Bekzod',
      kind: 'purchase',
      title: 'Xarid so‘rovi',
      detail: 'Algoritmlar va dasturlash',
      createdAt: dayStamp(20),
      status: 'done',
    },
  ]

  // merge live user profile from user panel if present
  try {
    const raw = localStorage.getItem('jpi-arm-profile')
    if (raw) {
      const profile = JSON.parse(raw) as {
        id: string
        cardNumber?: string
        firstName: string
        lastName: string
        patronymic: string
        dialCode: string
        phone: string
        email: string
        telegram: string
        region: string
        district: string
        createdAt: string
        occupation: string
        roleLabel?: string
      }
      if (!users.some((u) => u.id === profile.id)) {
        users.unshift({
          id: profile.id,
          cardNumber: profile.cardNumber || 'ARM-LOCAL',
          firstName: profile.firstName,
          lastName: profile.lastName,
          patronymic: profile.patronymic,
          phone: `${profile.dialCode} ${profile.phone}`,
          email: profile.email,
          telegram: profile.telegram,
          roleLabel: profile.roleLabel || 'Kitobxon',
          occupation: profile.occupation,
          region: profile.region,
          district: profile.district,
          createdAt: profile.createdAt,
          blocked: false,
          lastSeen: todayIso(),
        })
      }
    }
  } catch {
    // ignore
  }

  return { users, threads, messages, posts, books, halls, news, requests }
}

export function loadAdminState(): AdminState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) {
      const seeded = seedState()
      saveAdminState(seeded)
      return seeded
    }
    const parsed = JSON.parse(raw) as AdminState
    return { ...seedState(), ...parsed, users: mergeUsers(parsed.users) }
  } catch {
    const seeded = seedState()
    saveAdminState(seeded)
    return seeded
  }
}

function mergeUsers(stored: AdminUser[] | undefined) {
  const seeded = seedUsers()
  const map = new Map<string, AdminUser>()
  for (const item of seeded) map.set(item.id, item)
  for (const item of stored ?? []) map.set(item.id, item)
  try {
    const raw = localStorage.getItem('jpi-arm-profile')
    if (raw) {
      const profile = JSON.parse(raw) as AdminUser & { dialCode?: string; phone: string; roleLabel?: string }
      map.set(profile.id, {
        id: profile.id,
        cardNumber: profile.cardNumber || 'ARM-LOCAL',
        firstName: profile.firstName,
        lastName: profile.lastName,
        patronymic: profile.patronymic,
        phone: profile.phone.includes('+') ? profile.phone : `${profile.dialCode ?? ''} ${profile.phone}`.trim(),
        email: profile.email,
        telegram: profile.telegram,
        roleLabel: profile.roleLabel || 'Kitobxon',
        occupation: profile.occupation,
        region: profile.region,
        district: profile.district,
        createdAt: profile.createdAt,
        blocked: false,
        lastSeen: todayIso(),
      })
    }
  } catch {
    // ignore
  }
  return [...map.values()]
}

export function saveAdminState(state: AdminState) {
  localStorage.setItem(KEY, JSON.stringify(state))
  syncPublicCatalog(state)
}

export function syncPublicCatalog(state: AdminState) {
  const published = state.books.filter((book) => book.published)
  localStorage.setItem(CATALOG_KEY, JSON.stringify(published))
  localStorage.setItem(HALLS_KEY, JSON.stringify(state.halls))
  localStorage.setItem(
    NEWS_KEY,
    JSON.stringify(state.news.filter((item) => item.status === 'published')),
  )
  localStorage.setItem(
    COMMUNITY_POSTS_KEY,
    JSON.stringify(state.posts.filter((item) => item.status === 'published')),
  )
  window.dispatchEvent(new CustomEvent('arm-admin-sync'))
  window.dispatchEvent(new CustomEvent('arm-social'))
}

export function isSameDay(iso: string) {
  const a = new Date(iso)
  const b = new Date()
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
}

export function fullUserName(user: AdminUser) {
  return `${user.lastName} ${user.firstName} ${user.patronymic}`.trim()
}

export function createId(prefix: string) {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

export function emptyBook(): AdminBook {
  const year = new Date().getFullYear()
  return {
    id: createId('book'),
    title: '',
    authors: '',
    year,
    field: 'Umumiy',
    pages: 100,
    access: 'free',
    summary: '',
    sample: '',
    tone: '#1b3f34',
    views: 0,
    addedAt: new Date().toISOString().slice(0, 10),
    published: true,
    fileName: '',
    publisher: '',
    coverImage: '',
    extraInfo: '',
    format: 'electronic',
    resourceType: 'darslik',
    originCountry: 'O‘zbekiston',
    isTranslation: false,
    translator: '',
    translationCountry: '',
    originalAuthor: '',
    originalLanguage: '',
    pageImages: [],
    contractSigned: false,
    authorContractSigned: false,
    contractQr: '',
  }
}

export function emptyNews(): AdminNews {
  const year = new Date().getFullYear()
  return {
    id: createId('news'),
    title: '',
    lead: '',
    body: '',
    date: new Date().toISOString().slice(0, 10),
    status: 'pending',
    catalog: 'Tizim',
    author: '',
    publisher: '',
    year,
    coverImage: '',
    images: [],
    extraInfo: '',
    reviewed: false,
    reviewNote: '',
  }
}

export type { ChatMessage, ChatThread, UserPost }
