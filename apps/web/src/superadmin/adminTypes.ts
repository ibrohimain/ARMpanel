export type AdminUser = {
  id: string
  cardNumber: string
  firstName: string
  lastName: string
  patronymic: string
  phone: string
  email: string
  telegram: string
  roleLabel: string
  occupation: string
  region: string
  district: string
  createdAt: string
  blocked: boolean
  lastSeen: string
}

export type ChatMessage = {
  id: string
  threadId: string
  from: 'admin' | 'user'
  text: string
  createdAt: string
}

export type ChatThread = {
  id: string
  userId: string
  subject: string
  kind: 'support' | 'request' | 'call'
  status: 'open' | 'pending' | 'closed'
  updatedAt: string
}

export type UserPost = {
  id: string
  authorId: string
  authorName: string
  title: string
  body: string
  createdAt: string
  status: 'pending' | 'published' | 'rejected' | 'hidden'
  publisher?: string
  year?: number
  coverImage?: string
  extraInfo?: string
  /** Annotatsiya — Jamiyat lentasida chiqadi */
  annotation?: string
  kind?: 'news' | 'announce' | 'book' | 'message'
  bookId?: string
  /** Foydalanuvchi yuklagan / admin yaratgan */
  source?: 'admin' | 'user'
  pdfReady?: boolean
  contractSigned?: boolean
  contractQr?: string
  pageImages?: string[]
}

export type AdminBook = {
  id: string
  title: string
  authors: string
  year: number
  field: string
  pages: number
  access: 'free' | 'sale'
  format?: 'print' | 'electronic'
  price?: number
  discount?: number
  summary: string
  sample: string
  tone: string
  views: number
  addedAt: string
  fileName?: string
  published: boolean
  publisher?: string
  coverImage?: string
  extraInfo?: string
  resourceType?: string
  originCountry?: string
  isTranslation?: boolean
  translator?: string
  translationCountry?: string
  originalAuthor?: string
  originalLanguage?: string
  pageImages?: string[]
  contractSigned?: boolean
  contractQr?: string
  authorContractSigned?: boolean
}

export type AdminHall = {
  id: string
  name: string
  floor: string
  seats: number
  occupied: number
  hours: string
  note: string
  announcement: string
  open: boolean
}

export type AdminNews = {
  id: string
  title: string
  lead: string
  body: string
  date: string
  status: 'draft' | 'pending' | 'published' | 'archived'
  catalog: string
  author?: string
  publisher?: string
  year?: number
  coverImage?: string
  images?: string[]
  extraInfo?: string
  reviewed?: boolean
  reviewNote?: string
}

export type AdminRequest = {
  id: string
  userId: string
  userName: string
  kind: 'hall' | 'science' | 'contact' | 'purchase' | 'other'
  title: string
  detail: string
  createdAt: string
  status: 'new' | 'in_progress' | 'done'
  phone?: string
  email?: string
  cardNumber?: string
  region?: string
  adminNote?: string
  collabOpen?: boolean
}

export type AdminState = {
  users: AdminUser[]
  threads: ChatThread[]
  messages: ChatMessage[]
  posts: UserPost[]
  books: AdminBook[]
  halls: AdminHall[]
  news: AdminNews[]
  requests: AdminRequest[]
}
