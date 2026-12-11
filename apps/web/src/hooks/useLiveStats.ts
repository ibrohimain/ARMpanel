import { useEffect, useState } from 'react'
import { books, halls } from '../data/content.ts'
import { centerInfo, readUserCount, USER_COUNT_KEY } from '../data/center.ts'

export type LiveStats = {
  books: number
  hours: string
  branches: number
  users: number
  halls: number
}

export function useLiveStats() {
  const [stats, setStats] = useState<LiveStats>(() => ({
    books: books.length,
    hours: centerInfo.hours,
    branches: centerInfo.branches,
    users: typeof window === 'undefined' ? 0 : readUserCount(),
    halls: halls.length,
  }))

  useEffect(() => {
    const refresh = () => {
      setStats({
        books: books.length,
        hours: centerInfo.hours,
        branches: centerInfo.branches,
        users: readUserCount(),
        halls: halls.length,
      })
    }
    refresh()
    const timer = window.setInterval(refresh, 4000)
    const onStorage = (event: StorageEvent) => {
      if (!event.key || event.key === USER_COUNT_KEY || event.key === 'jpi-arm-profile') refresh()
    }
    window.addEventListener('storage', onStorage)
    return () => {
      window.clearInterval(timer)
      window.removeEventListener('storage', onStorage)
    }
  }, [])

  return stats
}
