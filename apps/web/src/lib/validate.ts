import type { Draft, Profile } from '../domain/types.ts'
import { findCountry, findRegion } from '../data/geo.ts'

const namePattern = /^[\p{L}][\p{L}\s'’`ʻ.-]{1,59}$/u

export function digitsOnly(value: string) {
  return value.replace(/\D/g, '')
}

export function normalizeTelegram(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ''
  return trimmed.startsWith('@') ? trimmed : `@${trimmed}`
}

function checkName(value: string, label: string) {
  const text = value.trim()
  if (!text) return `${label} yozilishi kerak.`
  if (!namePattern.test(text)) return `${label} harflardan iborat bo‘lsin.`
  return ''
}

export function resolvedDistrict(draft: Draft) {
  if (draft.district === 'boshqa') return draft.districtCustom.trim()
  return draft.district.trim()
}

export function resolvedDial(draft: Draft) {
  const country = findCountry(draft.countryId)
  if (!country.dialEditable) return country.dial
  const dial = draft.dialCustom.trim()
  return dial.startsWith('+') ? dial : `+${dial}`
}

export function validateStep(step: number, draft: Draft): Record<string, string> {
  const errors: Record<string, string> = {}
  if (step === 0) {
    const first = checkName(draft.firstName, 'Ism')
    const last = checkName(draft.lastName, 'Familya')
    const middle = checkName(draft.patronymic, 'Otasining ismi')
    if (last) errors.lastName = last
    if (first) errors.firstName = first
    if (middle) errors.patronymic = middle
  }
  if (step === 1) {
    const country = findCountry(draft.countryId)
    if (country.dialEditable && !/^\+\d{1,4}$/.test(resolvedDial(draft))) {
      errors.dialCustom = 'Davlat kodi + belgisi va raqamlardan iborat bo‘lsin. Masalan +1.'
    }
    if (!draft.region.trim()) errors.region = 'Viloyat yoki mintaqa tanlanishi kerak.'
    const region = findRegion(country, draft.region)
    if (region && region.districts.length > 0) {
      if (!draft.district) errors.district = 'Tuman yoki shaharni tanlang.'
      if (draft.district === 'boshqa' && draft.districtCustom.trim().length < 2) {
        errors.districtCustom = 'Tuman nomini to‘liq yozing.'
      }
    } else if (resolvedDistrict(draft).length < 2) {
      errors.district = 'Tuman yoki shahar yozilishi kerak.'
    }
    const phone = digitsOnly(draft.phone)
    if (phone.length < country.minDigits || phone.length > country.digits) {
      errors.phone = `Telefon ${country.minDigits === country.digits ? `${country.digits} ta` : `${country.minDigits}–${country.digits} ta`} raqamdan iborat bo‘lsin.`
    }
  }
  if (step === 2) {
    const email = draft.email.trim().toLowerCase()
    if (!/^[^\s@]+@(gmail|googlemail)\.com$/.test(email)) {
      errors.email = 'Google pochta kiriting: nom@gmail.com.'
    }
    const telegram = normalizeTelegram(draft.telegram)
    if (!/^@[A-Za-z][A-Za-z0-9_]{4,31}$/.test(telegram)) {
      errors.telegram = 'Telegram nomi @ bilan, 5–32 belgi, harf bilan boshlansin.'
    }
  }
  if (step === 3) {
    if (!draft.occupation) errors.occupation = 'Mashg‘ulot turini tanlang.'
    if (draft.occupation === 'study') {
      if (!draft.institutionKind) errors.institutionKind = 'O‘qish joyi turini tanlang.'
      if (draft.institutionName.trim().length < 2) errors.institutionName = 'Muassasa nomini yozing.'
      if (draft.classOrGroup.trim().length < 1) errors.classOrGroup = 'Sinf yoki guruh raqamini yozing.'
    }
    if (draft.occupation === 'work') {
      if (draft.workplace.trim().length < 3) errors.workplace = 'Ish manzilini yozing.'
      if (draft.position.trim().length < 2) errors.position = 'Lavozimni yozing.'
    }
    if (draft.occupation === 'guest' && draft.guestNote.trim().length < 3) {
      errors.guestNote = 'Tashrif maqsadingizni qisqa yozing.'
    }
  }
  if (step === 4 && (!draft.faceVerified || !draft.livenessVerified)) {
    errors.face = 'Profil ochilishi uchun yuz va ko‘z qimirlashi tasdiqlanishi kerak.'
  }
  return errors
}

export function profileToDraft(profile: Profile): Draft {
  return {
    firstName: profile.firstName,
    lastName: profile.lastName,
    patronymic: profile.patronymic,
    countryId: profile.countryId,
    region: profile.region,
    district: profile.district,
    districtCustom: '',
    dialCustom: profile.dialCode,
    phone: profile.phone,
    email: profile.email,
    telegram: profile.telegram,
    occupation: profile.occupation,
    institutionKind: profile.institutionKind || '',
    institutionName: profile.institutionName || '',
    classOrGroup: profile.classOrGroup || '',
    workplace: profile.workplace || '',
    position: profile.position || '',
    guestNote: profile.guestNote || '',
    faceImage: profile.faceImage,
    faceVerified: profile.faceVerified,
    livenessVerified: profile.livenessVerified,
  }
}

export function toProfile(draft: Draft, existing?: Profile | null): Profile | null {
  for (let step = 0; step <= 4; step += 1) {
    if (Object.keys(validateStep(step, draft)).length > 0) return null
  }
  if (draft.occupation !== 'study' && draft.occupation !== 'work' && draft.occupation !== 'guest') return null
  const country = findCountry(draft.countryId)
  const now = new Date().toISOString()
  const profile: Profile = {
    id: existing?.id ?? crypto.randomUUID(),
    cardNumber: existing?.cardNumber || `ARM-${new Date().getFullYear()}-${String(Math.floor(100000 + Math.random() * 900000))}`,
    firstName: draft.firstName.trim(),
    lastName: draft.lastName.trim(),
    patronymic: draft.patronymic.trim(),
    countryId: country.id,
    countryName: country.name,
    region: draft.region.trim(),
    district: resolvedDistrict(draft),
    dialCode: resolvedDial(draft),
    phone: digitsOnly(draft.phone),
    email: draft.email.trim().toLowerCase(),
    telegram: normalizeTelegram(draft.telegram),
    occupation: draft.occupation,
    faceVerified: true,
    livenessVerified: true,
    faceImage: draft.faceImage,
    createdAt: existing?.createdAt ?? now,
    updatedAt: existing ? now : undefined,
    bio: existing?.bio,
    roleLabel: existing?.roleLabel || 'Kitobxon',
  }
  if (draft.occupation === 'study') {
    profile.institutionKind = draft.institutionKind || undefined
    profile.institutionName = draft.institutionName.trim()
    profile.classOrGroup = draft.classOrGroup.trim()
  }
  if (draft.occupation === 'work') {
    profile.workplace = draft.workplace.trim()
    profile.position = draft.position.trim()
  }
  if (draft.occupation === 'guest') profile.guestNote = draft.guestNote.trim()
  return profile
}
