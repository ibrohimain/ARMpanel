import { emptyDraft, type Draft, type LocalRequest, type Profile } from '../domain/types.ts'

const PROFILE_KEY = 'jpi-arm-profile'
const REQUESTS_KEY = 'jpi-arm-requests'
const DRAFT_KEY = 'jpi-arm-draft'

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function loadProfile(): Profile | null {
  const profile = readJson<Profile>(PROFILE_KEY)
  if (!profile?.faceVerified || !profile.livenessVerified || !profile.faceImage) return null
  if (!profile.cardNumber) {
    profile.cardNumber = `ARM-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  }
  return profile
}

export function saveProfile(profile: Profile) {
  localStorage.setItem(PROFILE_KEY, JSON.stringify(profile))
  sessionStorage.removeItem(DRAFT_KEY)
}

export function clearProfile() {
  localStorage.removeItem(PROFILE_KEY)
}

export function loadRequests(): LocalRequest[] {
  return readJson<LocalRequest[]>(REQUESTS_KEY) ?? []
}

export function saveRequest(entry: LocalRequest) {
  const next = [entry, ...loadRequests()].slice(0, 40)
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(next))
  return next
}

export function loadDraft(): Draft {
  try {
    const raw = sessionStorage.getItem(DRAFT_KEY)
    if (!raw) return emptyDraft()
    return { ...emptyDraft(), ...(JSON.parse(raw) as Partial<Draft>) }
  } catch {
    return emptyDraft()
  }
}

export function saveDraft(draft: Draft) {
  try {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft))
  } catch {
    // Surat katta bo'lsa qoralama qolmasligi mumkin. Profil alohida saqlanadi.
  }
}
