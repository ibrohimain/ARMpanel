import { useEffect, useState } from 'react'
import { articles as seedArticles, books as seedBooks, halls as seedHalls } from '../data/content.ts'
import type { Article, Book, Hall } from '../domain/types.ts'
import { CATALOG_KEY, HALLS_KEY, NEWS_KEY } from '../superadmin/adminStore.ts'

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return null
    return JSON.parse(raw) as T
  } catch {
    return null
  }
}

export function useLiveBooks() {
  const [items, setItems] = useState<Book[]>(() => readJson<Book[]>(CATALOG_KEY) ?? seedBooks)

  useEffect(() => {
    const refresh = () => setItems(readJson<Book[]>(CATALOG_KEY) ?? seedBooks)
    refresh()
    window.addEventListener('arm-admin-sync', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('arm-admin-sync', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return items
}

export function useLiveHalls() {
  const [items, setItems] = useState<Hall[]>(() => {
    const stored = readJson<Array<Hall & { announcement?: string; occupied?: number; open?: boolean }>>(HALLS_KEY)
    return stored?.map(({ id, name, floor, seats, hours, note }) => ({ id, name, floor, seats, hours, note })) ?? seedHalls
  })

  useEffect(() => {
    const refresh = () => {
      const stored = readJson<Array<Hall & { announcement?: string; occupied?: number; open?: boolean }>>(HALLS_KEY)
      setItems(
        stored?.map(({ id, name, floor, seats, hours, note, announcement, open }) => ({
          id,
          name,
          floor,
          seats,
          hours,
          note: [note, open === false ? 'Hozir yopiq.' : '', announcement].filter(Boolean).join(' '),
        })) ?? seedHalls,
      )
    }
    refresh()
    window.addEventListener('arm-admin-sync', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('arm-admin-sync', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return items
}

export function useLiveArticles() {
  const [items, setItems] = useState<Article[]>(() => readJson<Article[]>(NEWS_KEY) ?? seedArticles)

  useEffect(() => {
    const refresh = () => setItems(readJson<Article[]>(NEWS_KEY) ?? seedArticles)
    refresh()
    window.addEventListener('arm-admin-sync', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('arm-admin-sync', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [])

  return items
}
