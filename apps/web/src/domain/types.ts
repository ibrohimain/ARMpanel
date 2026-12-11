export type Occupation = 'study' | 'work' | 'guest'
export type InstitutionKind = 'maktab' | 'kollej' | 'institut' | 'universitet'
export type BookAccess = 'free' | 'sale'
export type BookFormat = 'print' | 'electronic'
export type RequestKind = 'hall' | 'science' | 'contact' | 'purchase'

export type Profile = {
  id: string
  cardNumber: string
  firstName: string
  lastName: string
  patronymic: string
  countryId: string
  countryName: string
  region: string
  district: string
  dialCode: string
  phone: string
  email: string
  telegram: string
  occupation: Occupation
  institutionKind?: InstitutionKind
  institutionName?: string
  classOrGroup?: string
  workplace?: string
  position?: string
  guestNote?: string
  faceVerified: boolean
  livenessVerified: boolean
  faceImage: string
  createdAt: string
  updatedAt?: string
  bio?: string
  roleLabel?: string
}

export type AppNotification = {
  id: string
  title: string
  body: string
  createdAt: string
  read: boolean
  href?: string
  source: 'system' | 'action' | 'social'
}

export type PublicMember = {
  id: string
  cardNumber: string
  firstName: string
  lastName: string
  patronymic: string
  countryName: string
  region: string
  district: string
  dialCode: string
  phone: string
  email: string
  telegram: string
  occupation: Occupation
  institutionKind?: InstitutionKind
  institutionName?: string
  classOrGroup?: string
  workplace?: string
  position?: string
  guestNote?: string
  faceImage?: string
  createdAt: string
  bio?: string
  roleLabel: string
  isWriter?: boolean
}

export type CommunityPostKind = 'news' | 'announce' | 'book' | 'message'

export type MemberActivity = {
  id: string
  authorId: string
  title: string
  body: string
  createdAt: string
  kind?: CommunityPostKind
  coverImage?: string
  annotation?: string
  bookId?: string
}

export type Draft = {
  firstName: string
  lastName: string
  patronymic: string
  countryId: string
  region: string
  district: string
  districtCustom: string
  dialCustom: string
  phone: string
  email: string
  telegram: string
  occupation: Occupation | ''
  institutionKind: InstitutionKind | ''
  institutionName: string
  classOrGroup: string
  workplace: string
  position: string
  guestNote: string
  faceImage: string
  faceVerified: boolean
  livenessVerified: boolean
}

export type Book = {
  id: string
  title: string
  authors: string
  year: number
  field: string
  pages: number
  access: BookAccess
  format?: BookFormat
  price?: number
  summary: string
  sample: string
  tone: string
  views: number
  addedAt: string
  discount?: number
  publisher?: string
  coverImage?: string
  extraInfo?: string
  /** 1–5 ta muqova/sahifa rasmi (to‘liq PDF emas) */
  images?: string[]
  placeWritten?: string
  annotation?: string
  contents?: string[]
  authorId?: string
  /** Muallif ruxsati bilan namuna PDF (2–10 bet) */
  samplePdfUrl?: string
  samplePdfPages?: number
  canDownloadSample?: boolean
  /** Resurs turi: darslik, monografiya, dissertatsiya... */
  resourceType?: string
  originCountry?: string
  originalLanguage?: string
  isTranslation?: boolean
  translator?: string
  translationCountry?: string
  originalAuthor?: string
}

export type CardHistoryKind =
  | 'register'
  | 'purchase'
  | 'order'
  | 'reserve'
  | 'checkout'
  | 'return'
  | 'hall'
  | 'visit'
  | 'science'
  | 'other'

export type CardHistoryItem = {
  id: string
  userId: string
  cardNumber: string
  kind: CardHistoryKind
  title: string
  detail: string
  createdAt: string
}

export type CartItem = {
  bookId: string
  title: string
  price: number
  format: BookFormat
  addedAt: string
}

export type BookReservation = {
  id: string
  bookId: string
  bookTitle: string
  userId: string
  pickupSlot: string
  status: 'reserved' | 'ready' | 'taken' | 'cancelled'
  createdAt: string
}

export type CoveredNews = {
  id: string
  title: string
  lead: string
  date: string
  /** ISO yoki `YYYY-MM-DDTHH:mm` */
  time?: string
  image: string
  to: string
  editorName?: string
  editorRole?: string
  sources?: string[]
  views?: number
}

export type Hall = {
  id: string
  name: string
  floor: string
  seats: number
  hours: string
  note: string
}

export type ScienceService = {
  id: string
  title: string
  text: string
  forWhom: string
}

export type Article = {
  id: string
  title: string
  date: string
  lead: string
  body: string
  author?: string
  publisher?: string
  year?: number
  coverImage?: string
  extraInfo?: string
  catalog?: string
}

export type LocalRequest = {
  id: string
  kind: RequestKind
  title: string
  detail: string
  createdAt: string
}

export const emptyDraft = (): Draft => ({
  firstName: '',
  lastName: '',
  patronymic: '',
  countryId: 'uz',
  region: '',
  district: '',
  districtCustom: '',
  dialCustom: '+',
  phone: '',
  email: '',
  telegram: '',
  occupation: '',
  institutionKind: '',
  institutionName: '',
  classOrGroup: '',
  workplace: '',
  position: '',
  guestNote: '',
  faceImage: '',
  faceVerified: false,
  livenessVerified: false,
})
