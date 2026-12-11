import type { CommunityPostKind, MemberActivity, Profile, PublicMember } from '../domain/types.ts'
import { pushNotification } from './notifications.ts'

const DIRECTORY_KEY = 'jpi-arm-directory'
const FOLLOWING_KEY = 'jpi-arm-following'
const ACTIVITIES_KEY = 'jpi-arm-activities'
const COMMUNITY_POSTS_KEY = 'jpi-arm-community-posts'

export const communitySeed: PublicMember[] = [
  {
    id: 'writer-aziza',
    cardNumber: 'ARM-2024-100001',
    firstName: 'Aziza',
    lastName: 'Karimova',
    patronymic: 'Akmal qizi',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    dialCode: '+998',
    phone: '901112233',
    email: 'aziza.karimova@example.uz',
    telegram: '@aziza_arm',
    occupation: 'work',
    workplace: 'JPI',
    position: 'Yozuvchi / uslubchi',
    createdAt: '2026-01-10T10:00:00.000Z',
    bio: 'Texnik qo‘llanmalar va uslubiy nashrlar yozadi.',
    roleLabel: 'Yozuvchi',
    isWriter: true,
  },
  {
    id: 'writer-jasur',
    cardNumber: 'ARM-2024-100002',
    firstName: 'Jasur',
    lastName: 'Tursunov',
    patronymic: 'Bahodir o‘g‘li',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    dialCode: '+998',
    phone: '933334455',
    email: 'jasur.tursunov@example.uz',
    telegram: '@jasur_kitob',
    occupation: 'work',
    workplace: 'ARM fond',
    position: 'Muharrir',
    createdAt: '2026-02-02T10:00:00.000Z',
    bio: 'Fond yangiliklari va tavsiyalar.',
    roleLabel: 'Yozuvchi',
    isWriter: true,
  },
  {
    id: 'reader-dilnoza',
    cardNumber: 'ARM-2025-200011',
    firstName: 'Dilnoza',
    lastName: 'Rahimova',
    patronymic: 'Sodiq qizi',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Jizzax shahri',
    dialCode: '+998',
    phone: '944556677',
    email: 'dilnoza.r@example.uz',
    telegram: '@dilnoza_oqi',
    occupation: 'study',
    institutionKind: 'institut',
    institutionName: 'Jizzax politexnika instituti',
    classOrGroup: '311-guruh',
    createdAt: '2026-03-15T10:00:00.000Z',
    bio: 'Muhandislik va matematika kitoblarini kuzatadi.',
    roleLabel: 'Kitobxon',
  },
  {
    id: 'reader-bekzod',
    cardNumber: 'ARM-2025-200022',
    firstName: 'Bekzod',
    lastName: 'Aliyev',
    patronymic: 'Karim o‘g‘li',
    countryName: 'O‘zbekiston',
    region: 'Jizzax viloyati',
    district: 'Zomin tumani',
    dialCode: '+998',
    phone: '977889900',
    email: 'bekzod.a@example.uz',
    telegram: '@bekzod_arm',
    occupation: 'study',
    institutionKind: 'institut',
    institutionName: 'JPI',
    classOrGroup: '205-guruh',
    createdAt: '2026-04-01T10:00:00.000Z',
    bio: 'Elektron resurslar zali foydalanuvchisi.',
    roleLabel: 'Kitobxon',
  },
]

const seedActivities: MemberActivity[] = [
  {
    id: 'act-1',
    authorId: 'writer-aziza',
    title: 'Yangi uslubiy nashr',
    body: 'Muhandislik matematikasi bo‘yicha qisqa qo‘llanma fondga qo‘shildi.',
    annotation: 'Darslik · Matematika',
    kind: 'book',
    bookId: 'matematika',
    coverImage: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    createdAt: '2026-11-26T09:00:00.000Z',
  },
  {
    id: 'act-2',
    authorId: 'writer-jasur',
    title: 'Haftalik tavsiya',
    body: 'Axborot xavfsizligi asoslari eng ko‘p o‘qilayotgan nashrlar orasida.',
    annotation: 'E’lon · Axborot texnologiyalari',
    kind: 'announce',
    coverImage: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
    createdAt: '2026-11-25T12:00:00.000Z',
  },
  {
    id: 'act-3',
    authorId: 'reader-dilnoza',
    title: 'O‘qish eslatmasi',
    body: 'Elektron zalda 3 ta yangi o‘rin ochildi.',
    annotation: 'Yangilik · Zallar',
    kind: 'news',
    coverImage: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
    createdAt: '2026-11-24T16:00:00.000Z',
  },
]

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

export function generateCardNumber() {
  const year = new Date().getFullYear()
  const tail = String(Math.floor(100000 + Math.random() * 900000))
  return `ARM-${year}-${tail}`
}

export function profileToPublic(profile: Profile): PublicMember {
  return {
    id: profile.id,
    cardNumber: profile.cardNumber || generateCardNumber(),
    firstName: profile.firstName,
    lastName: profile.lastName,
    patronymic: profile.patronymic,
    countryName: profile.countryName,
    region: profile.region,
    district: profile.district,
    dialCode: profile.dialCode,
    phone: profile.phone,
    email: profile.email,
    telegram: profile.telegram,
    occupation: profile.occupation,
    institutionKind: profile.institutionKind,
    institutionName: profile.institutionName,
    classOrGroup: profile.classOrGroup,
    workplace: profile.workplace,
    position: profile.position,
    guestNote: profile.guestNote,
    faceImage: profile.faceImage,
    createdAt: profile.createdAt,
    bio: profile.bio,
    roleLabel: profile.roleLabel || 'Kitobxon',
  }
}

export function upsertDirectory(profile: Profile) {
  const publicProfile = profileToPublic(profile)
  const current = readJson<PublicMember[]>(DIRECTORY_KEY, [])
  const next = [publicProfile, ...current.filter((item) => item.id !== publicProfile.id)]
  localStorage.setItem(DIRECTORY_KEY, JSON.stringify(next))
  return publicProfile
}

export function listMembers(): PublicMember[] {
  const local = readJson<PublicMember[]>(DIRECTORY_KEY, [])
  const map = new Map<string, PublicMember>()
  for (const item of [...communitySeed, ...local]) map.set(item.id, item)
  return [...map.values()].sort((a, b) => a.lastName.localeCompare(b.lastName, 'uz'))
}

export function findMember(id: string): PublicMember | null {
  return listMembers().find((item) => item.id === id || item.cardNumber === id) ?? null
}

export function loadFollowing(): string[] {
  return readJson<string[]>(FOLLOWING_KEY, [])
}

export function isFollowing(id: string) {
  return loadFollowing().includes(id)
}

export function followerCount(memberId: string, selfId?: string | null) {
  const following = loadFollowing()
  let count = communitySeed.filter((item) => item.id !== memberId).length % 5
  if (memberId === 'writer-aziza') count = 128
  if (memberId === 'writer-jasur') count = 96
  if (memberId === 'reader-dilnoza') count = 24
  if (memberId === 'reader-bekzod') count = 18
  if (selfId && memberId === selfId) count += 3
  if (following.includes(memberId)) count += 1
  return count
}

export function followingCount(memberId: string, selfId?: string | null) {
  if (selfId && memberId === selfId) return loadFollowing().length
  if (memberId === 'writer-aziza') return 12
  if (memberId === 'writer-jasur') return 9
  if (memberId === 'reader-dilnoza') return 15
  if (memberId === 'reader-bekzod') return 7
  return 4
}

export function toggleFollow(target: PublicMember, selfId: string | null) {
  if (!selfId || target.id === selfId) return loadFollowing()
  const current = loadFollowing()
  const exists = current.includes(target.id)
  const next = exists ? current.filter((id) => id !== target.id) : [target.id, ...current]
  localStorage.setItem(FOLLOWING_KEY, JSON.stringify(next))
  if (!exists) {
    pushNotification({
      source: 'social',
      title: 'Obuna qo‘shildi',
      body: `${target.lastName} ${target.firstName} yangiliklarini kuzatasiz. Endi xabar yozishingiz mumkin.`,
      href: `/foydalanuvchi/${target.id}`,
    })
  }
  window.dispatchEvent(new CustomEvent('arm-social'))
  return next
}

type AdminCommunityPost = {
  id: string
  authorId: string
  title: string
  body: string
  createdAt: string
  kind?: CommunityPostKind
  coverImage?: string
  annotation?: string
  bookId?: string
  extraInfo?: string
}

function adminPublishedPosts(): MemberActivity[] {
  const list = readJson<AdminCommunityPost[]>(COMMUNITY_POSTS_KEY, [])
  return list.map((item) => ({
    id: item.id,
    authorId: item.authorId,
    title: item.title,
    body: item.body,
    createdAt: item.createdAt,
    kind: item.kind ?? 'message',
    coverImage: item.coverImage,
    annotation: item.annotation || item.extraInfo,
    bookId: item.bookId,
  }))
}

export function loadActivities(): MemberActivity[] {
  const extra = readJson<MemberActivity[]>(ACTIVITIES_KEY, [])
  const admin = adminPublishedPosts()
  const map = new Map<string, MemberActivity>()
  for (const item of [...admin, ...extra, ...seedActivities]) map.set(item.id, item)
  return [...map.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
}

export function activitiesForFollowing(): MemberActivity[] {
  const following = new Set(loadFollowing())
  const all = loadActivities()
  if (following.size === 0) return all.slice(0, 6)
  const filtered = all.filter((item) => following.has(item.authorId))
  return filtered.length > 0 ? filtered : all.slice(0, 4)
}

export function activitiesForAuthor(authorId: string) {
  return loadActivities().filter((item) => item.authorId === authorId)
}

export function postKindLabel(kind?: CommunityPostKind) {
  switch (kind) {
    case 'news':
      return 'Yangilik'
    case 'announce':
      return 'E’lon'
    case 'book':
      return 'Kitob'
    case 'message':
      return 'Xabar'
    default:
      return 'E’lon'
  }
}

export function cardQrUrl(memberId: string) {
  const link = `${window.location.origin}/karta/${encodeURIComponent(memberId)}`
  return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&margin=8&data=${encodeURIComponent(link)}`
}
