import { useEffect } from 'react'

export function usePageTitle(title: string) {
  useEffect(() => {
    document.title =
      title === 'Bosh sahifa' ? 'JPI ARM — Axborot resurs markazi' : `${title} — JPI ARM`
  }, [title])
}
