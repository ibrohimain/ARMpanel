import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import type { LocalRequest, Profile } from '../domain/types.ts'
import { bumpUserCount } from '../data/center.ts'
import { pushCardHistory } from './cardHistory.ts'
import { pushNotification } from './notifications.ts'
import { generateCardNumber, upsertDirectory } from './social.ts'
import { clearProfile, loadProfile, loadRequests, saveProfile, saveRequest } from './storage.ts'

type SessionValue = {
  profile: Profile | null
  requests: LocalRequest[]
  gate: string | null
  requestAccess: (reason: string) => boolean
  closeGate: () => void
  commitProfile: (profile: Profile) => void
  signOut: () => void
  addRequest: (entry: Omit<LocalRequest, 'id' | 'createdAt'>) => void
}

const SessionContext = createContext<SessionValue | null>(null)

export function SessionProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(() => loadProfile())
  const [requests, setRequests] = useState<LocalRequest[]>(() => loadRequests())
  const [gate, setGate] = useState<string | null>(null)

  const requestAccess = useCallback(
    (reason: string) => {
      if (profile?.faceVerified && profile.livenessVerified) return true
      setGate(reason)
      return false
    },
    [profile],
  )

  const value = useMemo<SessionValue>(
    () => ({
      profile,
      requests,
      gate,
      requestAccess,
      closeGate: () => setGate(null),
      commitProfile: (next) => {
        const first = !profile
        const ready = {
          ...next,
          cardNumber: next.cardNumber || profile?.cardNumber || generateCardNumber(),
          id: next.id || profile?.id || crypto.randomUUID(),
          createdAt: next.createdAt || profile?.createdAt || new Date().toISOString(),
        }
        saveProfile(ready)
        upsertDirectory(ready)
        if (first) {
          bumpUserCount()
          pushCardHistory({
            userId: ready.id,
            cardNumber: ready.cardNumber,
            kind: 'register',
            title: 'Profil ochildi',
            detail: `ID: ${ready.cardNumber}`,
          })
          pushNotification({
            source: 'system',
            title: 'Profil ochildi',
            body: `Elektron kartangiz: ${ready.cardNumber}`,
            href: '/profil',
          })
        } else {
          pushNotification({
            source: 'action',
            title: 'Profil yangilandi',
            body: 'Ma’lumotlaringiz saqlandi.',
            href: '/profil',
          })
        }
        setProfile(ready)
        setGate(null)
      },
      signOut: () => {
        clearProfile()
        setProfile(null)
      },
      addRequest: (entry) => {
        const item = {
          ...entry,
          id: crypto.randomUUID(),
          createdAt: new Date().toISOString(),
        }
        const next = saveRequest(item)
        if (profile) {
          pushCardHistory({
            userId: profile.id,
            cardNumber: profile.cardNumber,
            kind: entry.kind === 'hall' ? 'hall' : entry.kind === 'science' ? 'science' : entry.kind === 'purchase' ? 'purchase' : 'other',
            title: item.title,
            detail: item.detail,
          })
        }
        pushNotification({
          source: 'action',
          title: 'So‘rov yuborildi',
          body: item.title,
          href: '/profil',
        })
        setRequests(next)
      },
    }),
    [profile, requests, gate, requestAccess],
  )

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>
}

export function useSession() {
  const value = useContext(SessionContext)
  if (!value) throw new Error('Sessiya topilmadi')
  return value
}
