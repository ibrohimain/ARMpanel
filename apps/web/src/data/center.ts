export const centerInfo = {
  name: 'Axborot resurs markazi',
  institute: 'Jizzax politexnika instituti',
  address: 'Jizzax shahri, Jizzax politexnika instituti kampusi',
  district: 'Jizzax viloyati',
  phone: '+998 72 226 00 00',
  email: 'arm@jspi.uz',
  hours: '09:00–18:00',
  hoursNote: 'Dushanba–shanba. Yakshanba dam olish.',
  branches: 1,
  about:
    'Markaz talaba, o‘qituvchi va tashqi mehmonlarga elektron nashr, o‘qish zallari va ilmiy ko‘makni bir joyda ochadi. Fond va xizmatlar bosqichma-bosqich to‘ldiriladi; hozir sahifalar, profil va so‘rovlar ishlaydi.',
}

export const USER_COUNT_KEY = 'jpi-arm-user-count'
export const BASE_USER_COUNT = 1284

export function readUserCount() {
  try {
    const raw = localStorage.getItem(USER_COUNT_KEY)
    const value = raw ? Number(raw) : BASE_USER_COUNT
    return Number.isFinite(value) && value >= BASE_USER_COUNT ? value : BASE_USER_COUNT
  } catch {
    return BASE_USER_COUNT
  }
}

export function bumpUserCount() {
  const next = readUserCount() + 1
  try {
    localStorage.setItem(USER_COUNT_KEY, String(next))
  } catch {
    // ignore
  }
  return next
}
