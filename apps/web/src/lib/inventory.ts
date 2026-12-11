export const INVENTORY_KEY = 'jpi-arm-inventory'

export type LocationKind = 'shelf' | 'table' | 'rack' | 'coat' | 'warehouse' | 'external' | 'other'

export type InventoryLocation = {
  id: string
  name: string
  kind: LocationKind
  zone: string
  floor: string
  row?: string
  note?: string
  active: boolean
}

export type InventoryResource = {
  id: string
  qrCode: string
  title: string
  authors: string
  inventoryNo: string
  locationId: string
  status: 'in_place' | 'issued' | 'missing' | 'repair'
  kind: 'book' | 'journal' | 'equipment' | 'other'
  catalogBookId?: string
  note?: string
  createdAt: string
  updatedAt: string
  holderUserId?: string
  holderName?: string
  holderCard?: string
  holderPhone?: string
  issuedAt?: string
  dueAt?: string
  returnedAt?: string
  lastScanAt?: string
  lastScanBy?: string
}

export type InventoryAlert = {
  id: string
  resourceId: string
  title: string
  detail: string
  createdAt: string
  read: boolean
}

export const INVENTORY_ALERTS_KEY = 'jpi-arm-inventory-alerts'

export type InventoryState = {
  locations: InventoryLocation[]
  resources: InventoryResource[]
}

export const locationKindLabel: Record<LocationKind, string> = {
  shelf: 'Polka',
  table: 'Stol',
  rack: 'Javon',
  coat: 'Kiyim ilish',
  warehouse: 'Ombor',
  external: 'Tashqi resurs',
  other: 'Boshqa',
}

function todayIso() {
  return new Date().toISOString()
}

function seed(): InventoryState {
  const locations: InventoryLocation[] = [
    {
      id: 'loc-a1',
      name: 'A-1 polka',
      kind: 'shelf',
      zone: 'Asosiy zal',
      floor: '1-qavat',
      row: 'A',
      note: 'Matematika',
      active: true,
    },
    {
      id: 'loc-b2',
      name: 'B-2 javon',
      kind: 'rack',
      zone: 'Asosiy zal',
      floor: '1-qavat',
      row: 'B',
      active: true,
    },
    {
      id: 'loc-t1',
      name: 'O‘qish stoli 12',
      kind: 'table',
      zone: 'O‘qish zali',
      floor: '1-qavat',
      active: true,
    },
    {
      id: 'loc-coat',
      name: 'Kiyim ilish 1',
      kind: 'coat',
      zone: 'Kirish',
      floor: '1-qavat',
      active: true,
    },
    {
      id: 'loc-wh',
      name: 'Ombor 1',
      kind: 'warehouse',
      zone: 'Ombor',
      floor: 'podval',
      note: 'Zaxira nashrlar',
      active: true,
    },
    {
      id: 'loc-ext',
      name: 'Tashqi fond',
      kind: 'external',
      zone: 'Tashqi',
      floor: '—',
      note: 'Boshqa kutubxonadan',
      active: true,
    },
  ]

  const resources: InventoryResource[] = [
    {
      id: 'res-math-01',
      qrCode: resourceQrPayload('res-math-01'),
      title: 'Muhandislik matematikasi',
      authors: 'ARM',
      inventoryNo: 'INV-2026-0001',
      locationId: 'loc-a1',
      status: 'in_place',
      kind: 'book',
      catalogBookId: 'matematika',
      note: 'Polka A-1, 3-qator',
      createdAt: todayIso(),
      updatedAt: todayIso(),
    },
  ]

  return { locations, resources }
}

export function resourceQrPayload(resourceId: string) {
  return `ARM-RES:${resourceId}`
}

export function resourceQrImageUrl(resourceId: string, size = 220) {
  const data = resourceQrPayload(resourceId)
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=8&data=${encodeURIComponent(data)}`
}

export function loadInventory(): InventoryState {
  try {
    const raw = localStorage.getItem(INVENTORY_KEY)
    if (!raw) {
      const seeded = seed()
      localStorage.setItem(INVENTORY_KEY, JSON.stringify(seeded))
      return seeded
    }
    return JSON.parse(raw) as InventoryState
  } catch {
    const seeded = seed()
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(seeded))
    return seeded
  }
}

export function saveInventory(state: InventoryState) {
  localStorage.setItem(INVENTORY_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('arm-inventory'))
}

export function upsertLocation(location: InventoryLocation) {
  const state = loadInventory()
  const exists = state.locations.some((item) => item.id === location.id)
  state.locations = exists
    ? state.locations.map((item) => (item.id === location.id ? location : item))
    : [location, ...state.locations]
  saveInventory(state)
  return location
}

export function removeLocation(id: string) {
  const state = loadInventory()
  if (state.resources.some((item) => item.locationId === id)) {
    throw new Error('Bu joyda resurslar bor — avval ko‘chiring.')
  }
  state.locations = state.locations.filter((item) => item.id !== id)
  saveInventory(state)
}

export function upsertResource(resource: InventoryResource) {
  const state = loadInventory()
  const next: InventoryResource = {
    ...resource,
    qrCode: resource.qrCode || resourceQrPayload(resource.id),
    updatedAt: todayIso(),
  }
  const exists = state.resources.some((item) => item.id === next.id)
  state.resources = exists
    ? state.resources.map((item) => (item.id === next.id ? next : item))
    : [next, ...state.resources]
  saveInventory(state)
  return next
}

export function removeResource(id: string) {
  const state = loadInventory()
  state.resources = state.resources.filter((item) => item.id !== id)
  saveInventory(state)
}

export function findResourceByQrOrId(raw: string) {
  const value = raw.trim()
  const fromPrefix = value.match(/ARM-RES:([^\s/?#]+)/i)?.[1]
  const key = decodeURIComponent(fromPrefix ?? value)
  const state = loadInventory()
  return (
    state.resources.find(
      (item) => item.id === key || item.qrCode === value || item.inventoryNo.toLowerCase() === key.toLowerCase(),
    ) ?? null
  )
}

export function searchResources(query: string) {
  const q = query.trim().toLowerCase()
  if (!q) return loadInventory().resources
  return loadInventory().resources.filter(
    (item) =>
      item.title.toLowerCase().includes(q) ||
      item.authors.toLowerCase().includes(q) ||
      item.inventoryNo.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q),
  )
}

export function describeLocation(location?: InventoryLocation | null) {
  if (!location) return 'Joy belgilanmagan'
  const parts = [
    locationKindLabel[location.kind],
    location.name,
    location.zone,
    location.floor,
    location.row ? `qator ${location.row}` : '',
    location.note || '',
  ].filter(Boolean)
  return parts.join(' · ')
}

export function locateResource(resource: InventoryResource) {
  const location = loadInventory().locations.find((item) => item.id === resource.locationId)
  return {
    resource,
    location: location ?? null,
    placeText: describeLocation(location),
    guidance:
      location?.kind === 'warehouse'
        ? 'Ombor fondida. Ombor xodimidan oling yoki zalga ko‘chiring.'
        : location?.kind === 'external'
          ? 'Tashqi resurslar ichida. Qaytarish muddatini tekshiring.'
          : location
            ? `${location.name} joyida saqlanadi. Belgilangan polka/stol/javonga qaytaring.`
            : 'Joy topilmadi — katalogga joy biriktiring.',
  }
}

export function emptyLocation(): InventoryLocation {
  return {
    id: `loc-${crypto.randomUUID().slice(0, 8)}`,
    name: '',
    kind: 'shelf',
    zone: 'Asosiy zal',
    floor: '1-qavat',
    row: '',
    note: '',
    active: true,
  }
}

export function emptyResource(locationId = ''): InventoryResource {
  const id = `res-${crypto.randomUUID().slice(0, 8)}`
  return {
    id,
    qrCode: resourceQrPayload(id),
    title: '',
    authors: '',
    inventoryNo: `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
    locationId,
    status: 'in_place',
    kind: 'book',
    note: '',
    createdAt: todayIso(),
    updatedAt: todayIso(),
  }
}

export function loadInventoryAlerts(): InventoryAlert[] {
  try {
    const raw = localStorage.getItem(INVENTORY_ALERTS_KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as InventoryAlert[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function saveInventoryAlerts(list: InventoryAlert[]) {
  localStorage.setItem(INVENTORY_ALERTS_KEY, JSON.stringify(list.slice(0, 80)))
  window.dispatchEvent(new CustomEvent('arm-inventory-alerts'))
}

export function pushInventoryAlert(input: Omit<InventoryAlert, 'id' | 'createdAt' | 'read'>) {
  const item: InventoryAlert = {
    id: crypto.randomUUID(),
    createdAt: todayIso(),
    read: false,
    ...input,
  }
  saveInventoryAlerts([item, ...loadInventoryAlerts()])
  return item
}

export function markInventoryAlertRead(id: string) {
  saveInventoryAlerts(loadInventoryAlerts().map((item) => (item.id === id ? { ...item, read: true } : item)))
}

export function recordResourceScan(resourceId: string, byStaff: string) {
  const state = loadInventory()
  const resource = state.resources.find((item) => item.id === resourceId)
  if (!resource) return null
  const next: InventoryResource = {
    ...resource,
    lastScanAt: todayIso(),
    lastScanBy: byStaff,
    updatedAt: todayIso(),
  }
  upsertResource(next)
  const place = describeLocation(state.locations.find((item) => item.id === resource.locationId))
  const holder = resource.holderName
    ? `Hozir: ${resource.holderName} (${resource.holderCard ?? '—'}) · muddat ${resource.dueAt?.slice(0, 10) ?? '—'}`
    : 'Hozir polkada / berilmagan'
  pushInventoryAlert({
    resourceId: resource.id,
    title: `QR skan: ${resource.title}`,
    detail: `${place}. ${holder}. Skaner: ${byStaff}`,
  })
  return locateResource(next)
}

export function issueResource(input: {
  resourceId: string
  userId: string
  userName: string
  cardNumber: string
  phone?: string
  dueAt: string
  byStaff: string
}) {
  const resource = findResourceByQrOrId(input.resourceId) ?? loadInventory().resources.find((r) => r.id === input.resourceId)
  if (!resource) throw new Error('Resurs topilmadi')
  const next: InventoryResource = {
    ...resource,
    status: 'issued',
    holderUserId: input.userId,
    holderName: input.userName,
    holderCard: input.cardNumber,
    holderPhone: input.phone,
    issuedAt: todayIso(),
    dueAt: input.dueAt,
    returnedAt: undefined,
    lastScanAt: todayIso(),
    lastScanBy: input.byStaff,
  }
  upsertResource(next)
  pushInventoryAlert({
    resourceId: next.id,
    title: `Kitob berildi: ${next.title}`,
    detail: `${input.userName} · ${input.cardNumber} · muddat ${input.dueAt.slice(0, 10)} · ${input.byStaff}`,
  })
  return next
}

export function returnResource(resourceId: string, byStaff: string) {
  const resource = loadInventory().resources.find((item) => item.id === resourceId)
  if (!resource) throw new Error('Resurs topilmadi')
  const next: InventoryResource = {
    ...resource,
    status: 'in_place',
    returnedAt: todayIso(),
    holderUserId: undefined,
    holderName: undefined,
    holderCard: undefined,
    holderPhone: undefined,
    issuedAt: undefined,
    dueAt: undefined,
    lastScanAt: todayIso(),
    lastScanBy: byStaff,
  }
  upsertResource(next)
  pushInventoryAlert({
    resourceId: next.id,
    title: `Qaytarildi: ${next.title}`,
    detail: `Topshirdi: ${resource.holderName ?? '—'} · qabul: ${byStaff}`,
  })
  return next
}

export function authorsToList(authors: string) {
  return authors
    .split(/[;,\n]+/)
    .map((item) => item.trim())
    .filter(Boolean)
}

export function authorsFromList(list: string[]) {
  return list.map((item) => item.trim()).filter(Boolean).join('; ')
}
