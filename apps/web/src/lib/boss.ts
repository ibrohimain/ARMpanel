export const BOSS_KEY = 'jpi-arm-big-bos'
export const STAFF_SESSION_KEY = 'jpi-arm-staff-session'

export type StaffRole = 'boss' | 'superadmin' | 'librarian'

export type StaffAccount = {
  id: string
  login: string
  password: string
  name: string
  role: StaffRole
  active: boolean
  grantedBy: string
  grantedAt: string
  note?: string
}

export type BossApproval = {
  id: string
  title: string
  detail: string
  kind: 'staff' | 'finance' | 'publish' | 'other'
  status: 'pending' | 'approved' | 'rejected'
  createdAt: string
  decidedAt?: string
}

export type RevenueRow = {
  id: string
  label: string
  amount: number
  createdAt: string
  source: 'purchase' | 'print' | 'other'
}

export type BossState = {
  staff: StaffAccount[]
  approvals: BossApproval[]
  revenue: RevenueRow[]
}

export type StaffSession = {
  staffId: string
  login: string
  name: string
  role: StaffRole
  at: string
}

function todayIso() {
  return new Date().toISOString()
}

function seed(): BossState {
  return {
    staff: [
      {
        id: 'boss-1',
        login: 'boss',
        password: 'BigBos2026',
        name: 'Big BOS',
        role: 'boss',
        active: true,
        grantedBy: 'system',
        grantedAt: todayIso(),
        note: 'Yagona nazorat',
      },
      {
        id: 'sa-1',
        login: 'superadmin',
        password: 'ArmAdmin2026',
        name: 'Bosh kutubxonachi',
        role: 'superadmin',
        active: true,
        grantedBy: 'boss-1',
        grantedAt: todayIso(),
        note: 'Boss bergan huquq',
      },
    ],
    approvals: [
      {
        id: 'ap-1',
        title: 'Yangi nashr fondga',
        detail: 'Muhandislik matematikasi PDF nashri',
        kind: 'publish',
        status: 'pending',
        createdAt: todayIso(),
      },
    ],
    revenue: [
      {
        id: 'rev-1',
        label: 'Elektron nashr sotuvi',
        amount: 85000,
        createdAt: todayIso(),
        source: 'purchase',
      },
      {
        id: 'rev-2',
        label: 'Bosma nashr',
        amount: 120000,
        createdAt: todayIso(),
        source: 'print',
      },
    ],
  }
}

export function loadBossState(): BossState {
  try {
    const raw = localStorage.getItem(BOSS_KEY)
    if (!raw) {
      const seeded = seed()
      localStorage.setItem(BOSS_KEY, JSON.stringify(seeded))
      return seeded
    }
    return JSON.parse(raw) as BossState
  } catch {
    const seeded = seed()
    localStorage.setItem(BOSS_KEY, JSON.stringify(seeded))
    return seeded
  }
}

export function saveBossState(state: BossState) {
  localStorage.setItem(BOSS_KEY, JSON.stringify(state))
  window.dispatchEvent(new CustomEvent('arm-boss'))
}

export function loginStaff(login: string, password: string): StaffSession | null {
  const state = loadBossState()
  const account = state.staff.find(
    (item) => item.login === login.trim() && item.password === password && item.active,
  )
  if (!account) return null
  const session: StaffSession = {
    staffId: account.id,
    login: account.login,
    name: account.name,
    role: account.role,
    at: todayIso(),
  }
  localStorage.setItem(STAFF_SESSION_KEY, JSON.stringify(session))
  return session
}

export function logoutStaff() {
  localStorage.removeItem(STAFF_SESSION_KEY)
}

export function currentStaffSession(): StaffSession | null {
  try {
    const raw = localStorage.getItem(STAFF_SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw) as StaffSession
  } catch {
    return null
  }
}

export function grantSuperAdmin(input: {
  login: string
  password: string
  name: string
  note?: string
  byBossId: string
}) {
  const state = loadBossState()
  if (state.staff.some((s) => s.login === input.login.trim())) {
    throw new Error('Login band')
  }
  const account: StaffAccount = {
    id: `sa-${crypto.randomUUID().slice(0, 8)}`,
    login: input.login.trim(),
    password: input.password,
    name: input.name.trim(),
    role: 'superadmin',
    active: true,
    grantedBy: input.byBossId,
    grantedAt: todayIso(),
    note: input.note,
  }
  state.staff = [account, ...state.staff]
  state.approvals = [
    {
      id: `ap-${crypto.randomUUID().slice(0, 8)}`,
      title: `Superadmin berildi: ${account.name}`,
      detail: `Login: ${account.login}`,
      kind: 'staff',
      status: 'approved',
      createdAt: todayIso(),
      decidedAt: todayIso(),
    },
    ...state.approvals,
  ]
  saveBossState(state)
  return account
}

export function setApproval(id: string, status: 'approved' | 'rejected') {
  const state = loadBossState()
  state.approvals = state.approvals.map((item) =>
    item.id === id ? { ...item, status, decidedAt: todayIso() } : item,
  )
  saveBossState(state)
}

export function toggleStaff(id: string, active: boolean) {
  const state = loadBossState()
  state.staff = state.staff.map((item) => (item.id === id && item.role !== 'boss' ? { ...item, active } : item))
  saveBossState(state)
}

export function totalRevenue(state = loadBossState()) {
  return state.revenue.reduce((sum, row) => sum + row.amount, 0)
}

export function pushRevenue(row: Omit<RevenueRow, 'id' | 'createdAt'>) {
  const state = loadBossState()
  state.revenue = [
    { id: `rev-${crypto.randomUUID().slice(0, 8)}`, createdAt: todayIso(), ...row },
    ...state.revenue,
  ]
  saveBossState(state)
}
