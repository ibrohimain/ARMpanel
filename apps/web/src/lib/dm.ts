import { pushNotification } from './notifications.ts'
import { isFollowing } from './social.ts'

const DM_KEY = 'jpi-arm-dm-messages'

export type DmMessage = {
  id: string
  fromId: string
  toId: string
  text: string
  createdAt: string
  read: boolean
}

function read(): DmMessage[] {
  try {
    const raw = localStorage.getItem(DM_KEY)
    if (!raw) return []
    const list = JSON.parse(raw) as DmMessage[]
    return Array.isArray(list) ? list : []
  } catch {
    return []
  }
}

function write(list: DmMessage[]) {
  localStorage.setItem(DM_KEY, JSON.stringify(list.slice(0, 800)))
  window.dispatchEvent(new CustomEvent('arm-dm'))
}

export function canMessage(selfId: string, peerId: string) {
  if (!selfId || !peerId || selfId === peerId) return false
  return isFollowing(peerId)
}

export function threadId(a: string, b: string) {
  return [a, b].sort().join('::')
}

export function loadThread(selfId: string, peerId: string) {
  return read()
    .filter(
      (item) =>
        (item.fromId === selfId && item.toId === peerId) ||
        (item.fromId === peerId && item.toId === selfId),
    )
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
}

export function listDmPeers(selfId: string) {
  const map = new Map<string, DmMessage>()
  for (const item of read()) {
    const peer = item.fromId === selfId ? item.toId : item.toId === selfId ? item.fromId : null
    if (!peer) continue
    const prev = map.get(peer)
    if (!prev || item.createdAt > prev.createdAt) map.set(peer, item)
  }
  return [...map.entries()]
    .map(([peerId, last]) => ({ peerId, last }))
    .sort((a, b) => b.last.createdAt.localeCompare(a.last.createdAt))
}

export function unreadDmCount(selfId: string) {
  return read().filter((item) => item.toId === selfId && !item.read).length
}

export function markThreadRead(selfId: string, peerId: string) {
  write(
    read().map((item) =>
      item.toId === selfId && item.fromId === peerId ? { ...item, read: true } : item,
    ),
  )
}

export function sendDm(input: { fromId: string; toId: string; text: string; fromName: string }) {
  const text = input.text.trim()
  if (!text) return null
  if (!canMessage(input.fromId, input.toId)) return null
  const item: DmMessage = {
    id: crypto.randomUUID(),
    fromId: input.fromId,
    toId: input.toId,
    text,
    createdAt: new Date().toISOString(),
    read: false,
  }
  write([...read(), item])
  pushNotification({
    source: 'social',
    title: 'Yangi xabar',
    body: `${input.fromName}: ${text.slice(0, 80)}`,
    href: `/xabar/${input.fromId}`,
  })
  return item
}
