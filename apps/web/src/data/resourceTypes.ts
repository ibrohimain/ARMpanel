/** Fond / Elektron kutubxona resurs turlari */
export type ResourceTypeId =
  | 'darslik'
  | 'uslubiy_korsatma'
  | 'oquv_qollanma'
  | 'badiiy'
  | 'uslubiy_qollanma'
  | 'lugat'
  | 'malumotnoma'
  | 'maruzalar'
  | 'oquv_uslubiy_majmua'
  | 'ilmiy_maqola'
  | 'ilmiy_tezis'
  | 'monografiya'
  | 'msc_dissertatsiya'
  | 'phd_dissertatsiya'
  | 'dsc_dissertatsiya'
  | 'phd_avtoreferat'
  | 'dsc_avtoreferat'
  | 'jurnal'
  | 'gazeta'
  | 'standart'
  | 'patent'
  | 'hisobot'
  | 'tarjima'
  | 'boshqa'

export type ResourceType = {
  id: ResourceTypeId
  label: string
  group: string
}

export const resourceTypes: ResourceType[] = [
  { id: 'darslik', label: 'Darslik', group: 'O‘quv' },
  { id: 'uslubiy_korsatma', label: 'Uslubiy ko‘rsatma', group: 'O‘quv' },
  { id: 'oquv_qollanma', label: 'O‘quv qo‘llanma', group: 'O‘quv' },
  { id: 'uslubiy_qollanma', label: 'Uslubiy qo‘llanma', group: 'O‘quv' },
  { id: 'oquv_uslubiy_majmua', label: 'O‘quv-uslubiy majmua', group: 'O‘quv' },
  { id: 'maruzalar', label: 'Ma’ruzalar to‘plami', group: 'O‘quv' },
  { id: 'badiiy', label: 'Badiiy adabiyot', group: 'Adabiyot' },
  { id: 'lugat', label: 'Lug‘atlar', group: 'Ma’lumot' },
  { id: 'malumotnoma', label: 'Ma’lumotnomalar', group: 'Ma’lumot' },
  { id: 'ilmiy_maqola', label: 'Ilmiy maqola', group: 'Ilmiy' },
  { id: 'ilmiy_tezis', label: 'Ilmiy tezis', group: 'Ilmiy' },
  { id: 'monografiya', label: 'Monografiya', group: 'Ilmiy' },
  { id: 'msc_dissertatsiya', label: 'MSc dissertatsiya', group: 'Dissertatsiya' },
  { id: 'phd_dissertatsiya', label: 'PhD dissertatsiya', group: 'Dissertatsiya' },
  { id: 'dsc_dissertatsiya', label: 'DSc dissertatsiya', group: 'Dissertatsiya' },
  { id: 'phd_avtoreferat', label: 'PhD Avtoreferat', group: 'Dissertatsiya' },
  { id: 'dsc_avtoreferat', label: 'DSc Avtoreferat', group: 'Dissertatsiya' },
  { id: 'jurnal', label: 'Ilmiy jurnal', group: 'Davriy' },
  { id: 'gazeta', label: 'Gazeta', group: 'Davriy' },
  { id: 'standart', label: 'Standart / normativ', group: 'Texnik' },
  { id: 'patent', label: 'Patent', group: 'Texnik' },
  { id: 'hisobot', label: 'Hisobot / tadqiqot', group: 'Texnik' },
  { id: 'tarjima', label: 'Tarjima adabiyoti', group: 'Tarjima' },
  { id: 'boshqa', label: 'Boshqa adabiyotlar', group: 'Boshqa' },
]

export const resourceTypeGroups = [...new Set(resourceTypes.map((item) => item.group))]

export function resourceTypeLabel(id?: string) {
  return resourceTypes.find((item) => item.id === id)?.label ?? 'Boshqa adabiyotlar'
}

export function resourceTypesByGroup() {
  const map = new Map<string, ResourceType[]>()
  for (const item of resourceTypes) {
    const list = map.get(item.group) ?? []
    list.push(item)
    map.set(item.group, list)
  }
  return [...map.entries()]
}
