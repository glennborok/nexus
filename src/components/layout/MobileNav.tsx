'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Zap, TrendingUp, Users, Building2, Search } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const TABS = [
  { label: 'Feed', href: '/feed', icon: Zap },
  { label: 'Investors', href: '/investors', icon: TrendingUp },
  { label: 'Talent', href: '/talent', icon: Users },
  { label: 'Companies', href: '/companies', icon: Building2 },
  { label: 'Search', href: '/search', icon: Search },
]

export function MobileNav() {
  const pathname = usePathname()
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 flex lg:hidden border-t border-zinc-800/60 bg-zinc-950/95 backdrop-blur-sm"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      {TABS.map(({ label, href, icon: Icon }) => {
        const active = pathname.startsWith(href)
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex-1 flex flex-col items-center justify-center py-2 gap-0.5 transition-colors',
              active ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
            )}
          >
            <div className="w-1 h-1 rounded-full mb-0.5" style={{ background: active ? 'rgb(129 140 248)' : 'transparent' }} />
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-medium">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
