'use client'

import { useState, useEffect, useCallback } from 'react'

const STORAGE_KEY = 'nexus_follows'

const DEMO_FOLLOWED: string[] = [
  'Sarah Chen',
  'Michael Park',
  'David Tisch',
]

function loadFollows(): string[] {
  if (typeof window === 'undefined') return DEMO_FOLLOWED
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) return JSON.parse(stored)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEMO_FOLLOWED))
    return DEMO_FOLLOWED
  } catch {
    return DEMO_FOLLOWED
  }
}

export function useFollows() {
  const [follows, setFollows] = useState<string[]>(DEMO_FOLLOWED)

  useEffect(() => {
    setFollows(loadFollows())
  }, [])

  const follow = useCallback((name: string) => {
    setFollows((prev) => {
      const next = prev.includes(name) ? prev : [...prev, name]
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  const unfollow = useCallback((name: string) => {
    setFollows((prev) => {
      const next = prev.filter((n) => n !== name)
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)) } catch {}
      return next
    })
  }, [])

  const isFollowing = useCallback((name: string) => follows.includes(name), [follows])

  const getFollowedInvestors = useCallback(
    (investors: string[]) => investors.filter((inv) =>
      follows.some((f) => inv.includes(f) || f.includes(inv))
    ),
    [follows]
  )

  return { follows, follow, unfollow, isFollowing, getFollowedInvestors }
}
