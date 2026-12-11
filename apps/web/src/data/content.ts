import type { Article, Book, CoveredNews, Hall, ScienceService } from '../domain/types.ts'

export const books: Book[] = [
  {
    id: 'matematika',
    title: 'Muhandislik matematikasi',
    authors: 'ARM uslubiy guruhi',
    year: 2025,
    field: 'Matematika',
    pages: 286,
    access: 'free',
    format: 'print',
    resourceType: 'darslik',
    originCountry: 'O‘zbekiston',
    summary: 'Limit, hosila va integralni muhandislik masalalari orqali yoritadigan boshlang‘ich qo‘llanma.',
    sample: 'Ko‘prik tayanchidagi yukni hisoblashdan oldin funksiya qanday o‘zgarishini ko‘rish kerak.',
    tone: '#1b3f34',
    views: 1840,
    addedAt: '2026-11-20',
  },
  {
    id: 'dasturlash',
    title: 'Algoritmlar va dasturlash',
    authors: 'ARM uslubiy guruhi',
    year: 2026,
    field: 'Axborot texnologiyalari',
    pages: 240,
    access: 'sale',
    format: 'electronic',
    resourceType: 'oquv_qollanma',
    originCountry: 'O‘zbekiston',
    price: 85000,
    discount: 15,
    summary: 'Ketma-ketlik, tarmoqlanish va takrorlanishni kundalik dastur misollarida tushuntiradi.',
    sample: 'Kutubxona navbatini dasturda ifodalash uchun avval kim kelganini yozib qo‘yish kifoya.',
    tone: '#8d3b2c',
    views: 2210,
    addedAt: '2026-11-26',
  },
  {
    id: 'knuth',
    title: 'The Art of Computer Programming (tarjima parchasi)',
    authors: 'Donald Knuth',
    originalAuthor: 'Donald Knuth',
    year: 2024,
    field: 'Axborot texnologiyalari',
    pages: 120,
    access: 'sale',
    format: 'print',
    resourceType: 'tarjima',
    isTranslation: true,
    originCountry: 'AQSH',
    translationCountry: 'O‘zbekiston',
    translator: 'JPI tarjima guruhi',
    originalLanguage: 'Inglizcha',
    price: 150000,
    summary: 'Klassik dasturlash asarlaridan o‘zbek tiliga tarjima qilingan namunaviy boblar.',
    sample: 'Algoritm — aniq qadamlar ketma-ketligi.',
    tone: '#2c3e50',
    views: 980,
    addedAt: '2026-11-27',
  },
  {
    id: 'monografiya-ai',
    title: 'Sun’iy intellekt va ta’lim',
    authors: 'Karimova Aziza',
    year: 2025,
    field: 'Pedagogika',
    pages: 210,
    access: 'free',
    format: 'electronic',
    resourceType: 'monografiya',
    originCountry: 'O‘zbekiston',
    summary: 'Ta’limda AI qo‘llanishi bo‘yicha monografiya.',
    sample: 'Moslashuvchan o‘qitish tizimlari.',
    tone: '#1a5276',
    views: 640,
    addedAt: '2026-11-19',
  },
  {
    id: 'phd-avto',
    title: 'Energiya tejamkor tarmoqlar (PhD avtoreferat)',
    authors: 'Aliyev Bekzod',
    year: 2023,
    field: 'Elektrotexnika',
    pages: 48,
    access: 'free',
    format: 'electronic',
    resourceType: 'phd_avtoreferat',
    originCountry: 'O‘zbekiston',
    summary: 'PhD ishi avtoreferati — qisqa ilmiy xulosa.',
    sample: 'Tadqiqot maqsadi va yangiligi.',
    tone: '#5d6d7e',
    views: 410,
    addedAt: '2026-10-05',
  },
  {
    id: 'elektr',
    title: 'Elektr zanjirlari',
    authors: 'ARM uslubiy guruhi',
    year: 2024,
    field: 'Elektrotexnika',
    pages: 198,
    access: 'free',
    summary: 'Om qonuni, ketma-ket va parallel ulash, oddiy o‘lchov tartibi.',
    sample: 'Chiroq nima uchun xira yonishi mumkin? Ko‘pincha zanjirda qarshilik qo‘shilgan bo‘ladi.',
    tone: '#24556a',
    views: 1560,
    addedAt: '2026-10-12',
  },
  {
    id: 'material',
    title: 'Materiallar qarshiligi',
    authors: 'ARM uslubiy guruhi',
    year: 2023,
    field: 'Mexanika',
    pages: 312,
    access: 'sale',
    price: 92000,
    discount: 10,
    summary: 'Cho‘zilish, siqilish va egilishdagi ichki kuchlarni hisoblashga kirish.',
    sample: 'Sterjen cho‘zilganda ichidagi kuch tashqi yukka teng bo‘lib qoladi.',
    tone: '#5c4a32',
    views: 980,
    addedAt: '2026-09-08',
  },
  {
    id: 'xavfsizlik',
    title: 'Axborot xavfsizligi asoslari',
    authors: 'ARM uslubiy guruhi',
    year: 2026,
    field: 'Axborot texnologiyalari',
    pages: 176,
    access: 'free',
    summary: 'Parol, ruxsat va zaxira nusxa haqida talabalar uchun qisqa qo‘llanma.',
    sample: 'Hisobingizni boshqa odamning qurilmasida ochiq qoldirmang.',
    tone: '#14342c',
    views: 2430,
    addedAt: '2026-11-24',
  },
  {
    id: 'chizma',
    title: 'Chizma geometriya',
    authors: 'ARM uslubiy guruhi',
    year: 2022,
    field: 'Chizma',
    pages: 220,
    access: 'sale',
    price: 76000,
    summary: 'Nuqta, to‘g‘ri chiziq va tekislikni proyeksiyada o‘qish.',
    sample: 'Fazodagi nuqtani ikki tekislikka tushirish — chizmaning birinchi tili.',
    tone: '#6e3b4e',
    views: 870,
    addedAt: '2026-08-18',
  },
  {
    id: 'iqtisod',
    title: 'Iqtisodiyotga kirish',
    authors: 'ARM uslubiy guruhi',
    year: 2025,
    field: 'Iqtisod',
    pages: 204,
    access: 'free',
    summary: 'Talab, taklif va oddiy tannarxni institut misollarida tushuntiradi.',
    sample: 'Nashr tekin bo‘lishi ham xarajat degani emas.',
    tone: '#3f5c2a',
    views: 1320,
    addedAt: '2026-11-02',
  },
  {
    id: 'suv',
    title: 'Suv ta’minoti tizimlari',
    authors: 'ARM uslubiy guruhi',
    year: 2024,
    field: 'Qurilish',
    pages: 188,
    access: 'sale',
    price: 81000,
    discount: 20,
    summary: 'Shahar tarmog‘i, bosim va oddiy sarf hisobi haqida qo‘llanma.',
    sample: 'Quvur diametri o‘zgarsa, o‘sha suv boshqa tezlikda yuradi.',
    tone: '#1e4d5a',
    views: 760,
    addedAt: '2026-07-22',
  },
  {
    id: 'fizika',
    title: 'Umumiy fizika',
    authors: 'ARM uslubiy guruhi',
    year: 2025,
    field: 'Fizika',
    pages: 268,
    access: 'free',
    summary: 'Mexanika va issiqlikni laboratoriya misollari bilan bog‘laydi.',
    sample: 'Kuch va tezlanishni birgalikda o‘lchash — birinchi mashg‘ulot.',
    tone: '#2f4a6e',
    views: 1690,
    addedAt: '2026-11-22',
  },
  {
    id: 'kimyo',
    title: 'Kimyo asoslari',
    authors: 'ARM uslubiy guruhi',
    year: 2024,
    field: 'Kimyo',
    pages: 210,
    access: 'sale',
    price: 69000,
    summary: 'Atom, molekula va oddiy reaksiyalarni amaliyot tilida ochadi.',
    sample: 'Reaksiya tenglamasini yozishdan oldin nima o‘zgarishini ayting.',
    tone: '#6a3d2f',
    views: 1140,
    addedAt: '2026-10-28',
  },
  {
    id: 'ingliz',
    title: 'Texnik ingliz tili',
    authors: 'ARM uslubiy guruhi',
    year: 2026,
    field: 'Tillar',
    pages: 160,
    access: 'free',
    summary: 'Muhandislik matnlarini o‘qish va qisqa yozish uchun lug‘at.',
    sample: 'Har bir bobda chizma ostidagi atamalar alohida ajratilgan.',
    tone: '#35553a',
    views: 2010,
    addedAt: '2026-11-25',
  },
  {
    id: 'avtomatika',
    title: 'Avtomatika asoslari',
    authors: 'ARM uslubiy guruhi',
    year: 2025,
    field: 'Avtomatika',
    pages: 230,
    access: 'sale',
    price: 88000,
    discount: 12,
    summary: 'Sensor, aktuator va oddiy boshqaruv sxemalariga kirish.',
    sample: 'Signal kelmasa, avval ulanishni tekshiring.',
    tone: '#3b2f55',
    views: 1490,
    addedAt: '2026-11-15',
  },
]

export const halls: Hall[] = [
  {
    id: 'umumiy',
    name: 'Umumiy o‘qish zali',
    floor: '1-qavat',
    seats: 80,
    hours: '09:00–18:00',
    note: 'Oddiy o‘qish uchun ochiq stol. Suhbat va telefon zal tashqarisida.',
  },
  {
    id: 'elektron',
    name: 'Elektron bo‘lim',
    floor: '2-qavat',
    seats: 18,
    hours: '09:00–18:00',
    note: 'Ofis tartibida 18 ta ish joyi. Joy tanlab bron qilinadi.',
  },
  {
    id: 'davriy',
    name: 'Davriy nashrlar zali',
    floor: '1-qavat',
    seats: 28,
    hours: '09:00–17:00',
    note: 'Jurnal va gazeta to‘plami. Varaqlarni zal ichida qoldiring.',
  },
  {
    id: 'ilmiy',
    name: 'Ilmiy zal',
    floor: '3-qavat',
    seats: 30,
    hours: '10:00–17:00',
    note: '30 ta o‘tirib ishlash joyi. Sukut muhiti, joy sxemasidan bron.',
  },
  {
    id: 'guruh',
    name: 'Guruh mashg‘uloti xonasi',
    floor: '2-qavat',
    seats: 16,
    hours: '09:00–16:00',
    note: 'Kichik guruh uchun oldindan so‘raladi. Profil tasdiqlangach so‘rov qoldirasiz.',
  },
]

export const services: ScienceService[] = [
  {
    id: 'adabiyot',
    title: 'Adabiyot tanlash',
    text: 'Mavzuingizga yaqin nashr, jurnal va kalit so‘zlarni birga ajratamiz.',
    forWhom: 'Kurs ishi, referat va maqola boshlayotganlar uchun.',
  },
  {
    id: 'bitiruv',
    title: 'Kurs va bitiruv ishi',
    text: 'Reja tuzish, boblarga bo‘lish va manbalarni joylashtirish bo‘yicha maslahat.',
    forWhom: 'Institut va universitet talabalari uchun.',
  },
  {
    id: 'iqtibos',
    title: 'Iqtibos va manba',
    text: 'Havolani qanday yozish, qaysi gapni iqtibos qilish va ro‘yxatni tekislash.',
    forWhom: 'Ilmiy ish topshirayotgan har qanday o‘quvchi uchun.',
  },
]

export const articles: Article[] = [
  {
    id: 'fond',
    title: 'Namoyish fondi ochildi',
    date: '2026-11-12',
    lead: 'Elektron kutubxonada birinchi nashrlar bilan tanishish mumkin.',
    body: 'Bu bosqichda fond namuna sifatida turibdi. To‘liq elektron fond va to‘lov keyingi bosqichda ulanadi.',
  },
  {
    id: 'mehmon',
    title: 'Mehmon uchun ochiq eshik',
    date: '2026-11-18',
    lead: 'Talaba, tashqi mehmon va istalgan kishi tizimni ro‘yxatsiz ko‘rib chiqadi.',
    body: 'Tekin kitob, xarid va so‘rov uchun yuz hamda tiriklik tasdiqlangan profil ochiladi.',
  },
  {
    id: 'maslahat',
    title: 'Ilmiy ko‘mak so‘rovi qabul qilinadi',
    date: '2026-11-21',
    lead: 'Adabiyot, reja va iqtibos bo‘yicha so‘rov shu qurilmada saqlanadi.',
    body: 'Maslahatchi javobi keyingi bosqichda xodimlar paneliga tushadi.',
  },
  {
    id: 'zal',
    title: 'Zallar jadvali namoyishda',
    date: '2026-11-25',
    lead: 'Besh zalning qavati, o‘rni va vaqti e’lon qilindi.',
    body: 'Jadval hozircha namoyish. Joy so‘rash tasdiqlangan profildan keyin saqlanadi.',
  },
  {
    id: 'elektron',
    title: 'Elektron resurslar yangilandi',
    date: '2026-11-15',
    lead: 'Kompyuter o‘rinlari va tarmoq haqida qisqa ma’lumot.',
    body: 'Elektron zal tartibi namoyish sifatida e’lon qilindi.',
  },
  {
    id: 'profil',
    title: 'Profil ochish tartibi',
    date: '2026-11-20',
    lead: 'Yuz va tiriklik tasdig‘i bilan profil ochiladi.',
    body: 'Mehmon fondni ko‘radi. Kitob va so‘rov uchun profil kerak.',
  },
]

export const coveredNews: CoveredNews[] = [
  {
    id: 'cover-fond',
    title: 'Fond yangilandi',
    lead: 'Yangi qo‘llanmalar joylandi. E’lon matni fonddan foydalanish tartibini tushuntiradi.',
    date: '2026-11-26',
    time: '10:30',
    image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    to: '/yangiliklar/fond',
    editorName: 'ARM muharriri',
    editorRole: 'Axborot xizmati',
    sources: ['JPI ARM fond bo‘limi'],
    views: 420,
  },
  {
    id: 'cover-zal',
    title: 'O‘qish zali ochiq',
    lead: 'Umumiy zal tartibi e’lon qilindi. Joy bron qilish qoidalari yangilandi.',
    date: '2026-11-25',
    time: '14:00',
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=900&q=80',
    to: '/yangiliklar/zal',
    editorName: 'Zallar bo‘limi',
    editorRole: 'Administrator',
    sources: ['Ichki tartibnoma'],
    views: 310,
  },
  {
    id: 'cover-mehmon',
    title: 'Mehmon yo‘riqnomasi',
    lead: 'Tanishish bepul, kitob uchun profil. Mehmon uchun ochiq eshik kunlari.',
    date: '2026-11-18',
    time: '09:15',
    image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=900&q=80',
    to: '/yangiliklar/mehmon',
    editorName: 'ARM muharriri',
    sources: ['Mehmon siyosati'],
    views: 280,
  },
  {
    id: 'cover-maslahat',
    title: 'Ilmiy ko‘mak',
    lead: 'Adabiyot va reja bo‘yicha so‘rov ochiq. Maslahat soatlari e’lon qilindi.',
    date: '2026-11-21',
    time: '11:45',
    image: 'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=900&q=80',
    to: '/yangiliklar/maslahat',
    editorName: 'Ilmiy bo‘lim',
    sources: ['Ilmiy ko‘mak jadvali'],
    views: 365,
  },
  {
    id: 'cover-profil',
    title: 'Yuz tasdig‘i',
    lead: 'Profil ochish tartibi yangilandi. Yuz va tiriklik tekshiruvi majburiy.',
    date: '2026-11-20',
    time: '16:20',
    image: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=900&q=80',
    to: '/royxat',
    editorName: 'Tizim',
    sources: ['Xavfsizlik qoidalari'],
    views: 510,
  },
  {
    id: 'cover-elektron',
    title: 'Elektron zal',
    lead: 'Kompyuter o‘rinlari haqida ma’lumot. 18 ta joy bron qilinadi.',
    date: '2026-11-15',
    time: '13:05',
    image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=900&q=80',
    to: '/zallar',
    editorName: 'Elektron resurslar',
    sources: ['Zal sxemasi'],
    views: 290,
  },
]

export const navItems = [
  { to: '/', label: 'Bosh sahifa', end: true },
  { to: '/kutubxona', label: 'Elektron kutubxona', end: false },
  { to: '/zallar', label: 'Foydalanish zallari', end: false },
  { to: '/ilmiy', label: "Ilmiy ko'mak", end: false },
  { to: '/hamjamiyat', label: 'Jamiyat', end: false },
  { to: '/murojaat', label: 'Murojaat', end: false },
  { to: '/yangiliklar', label: 'Yangiliklar', end: false },
] as const

function readOverride<T>(key: string): T[] | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw) as T[]
    return Array.isArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function liveBooks() {
  return readOverride<Book>('jpi-arm-admin-catalog') ?? books
}

export function findBook(id: string) {
  return liveBooks().find((book) => book.id === id)
}

export function findArticle(id: string) {
  const override = readOverride<Article>('jpi-arm-admin-news')
  return (override ?? articles).find((article) => article.id === id)
}

export function newestBooks(limit = 10) {
  return [...liveBooks()].sort((a, b) => b.addedAt.localeCompare(a.addedAt)).slice(0, limit)
}

export function mostViewedBooks(limit = 10) {
  return [...liveBooks()].sort((a, b) => b.views - a.views).slice(0, limit)
}

export function weeklyTop(limit = 10) {
  return [...liveBooks()].sort((a, b) => b.views * 0.7 + Date.parse(b.addedAt) / 1e12 - (a.views * 0.7 + Date.parse(a.addedAt) / 1e12)).slice(0, limit)
}

export function monthlyTop(limit = 10) {
  return [...liveBooks()].sort((a, b) => b.views - a.views || b.year - a.year).slice(0, limit)
}

export function yearTop(limit = 8) {
  return [...liveBooks()].sort((a, b) => b.views - a.views).slice(0, limit)
}
