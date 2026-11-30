'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Zap,
  TrendingUp,
  Users,
  Building2,
  Search,
  Bell,
  Settings,
  Star,
  ChevronRight,
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'

const NAV_ITEMS = [
  {
    label: 'Deal Feed',
    href: '/feed',
    icon: Zap,
    badge: 'LIVE',
    description: '300+ deals/day',
  },
  {
    label: 'Investors',
    href: '/investors',
    icon: TrendingUp,
    description: 'Claim your profile',
  },
  {
    label: 'Talent',
    href: '/talent',
    icon: Users,
    description: 'Discover & vouch',
  },
  {
    label: 'Companies',
    href: '/companies',
    icon: Building2,
    description: 'Hire, sell, raise',
  },
  {
    label: 'Search',
    href: '/search',
    icon: Search,
    description: 'AI-powered',
  },
  {
    label: 'iMessage Demo',
    href: '/demo/imessage',
    icon: Bell,
    description: 'See it in action',
  },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="w-64 fixed left-0 top-0 h-screen border-r border-zinc-800/60 hidden lg:flex flex-col bg-zinc-950/95 backdrop-blur-sm z-40">
      {/* Logo */}
      <div className="p-5 border-b border-zinc-800/60">
        <Link href="/feed" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
            <Zap className="w-4 h-4 text-white" />
          </div>
          <span className="font-bold text-white text-lg tracking-tight">Nexus</span>
        </Link>
        <p className="text-xs text-zinc-500 mt-1 ml-10">AI-Native Tech Network</p>
      </div>

      {/* Live indicator */}
      <div className="mx-4 my-3 px-3 py-2 rounded-lg bg-emerald-950/40 border border-emerald-800/30 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 pulse-dot" />
        <span className="text-xs text-emerald-400 font-medium">24 deals today</span>
        <span className="text-xs text-emerald-600 ml-auto">Live</span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const active = pathname.startsWith(item.href)
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-150 group',
                active
                  ? 'bg-indigo-600/15 border border-indigo-600/20 text-indigo-300'
                  : 'text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60'
              )}
            >
              <item.icon
                className={cn(
                  'w-4 h-4 shrink-0',
                  active ? 'text-indigo-400' : 'text-zinc-500 group-hover:text-zinc-300'
                )}
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">{item.label}</span>
                  {item.badge && (
                    <span className="text-[9px] font-bold tracking-wider bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                      {item.badge}
                    </span>
                  )}
                </div>
                <p className="text-xs text-zinc-600 group-hover:text-zinc-500 truncate">
                  {item.description}
                </p>
              </div>
              {active && <ChevronRight className="w-3 h-3 text-indigo-500 shrink-0" />}
            </Link>
          )
        })}
      </nav>

      {/* Signal Digest CTA */}
      <div className="mx-4 mb-4 p-3 rounded-xl border border-indigo-800/30 bg-indigo-950/30">
        <div className="flex items-center gap-2 mb-1">
          <Star className="w-3.5 h-3.5 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300">Daily Signal Digest</span>
        </div>
        <p className="text-xs text-zinc-500 mb-2">AI briefing delivered every morning.</p>
        <Link href="/demo/imessage" className="block w-full text-xs py-1.5 rounded-md bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 font-medium transition-colors border border-indigo-600/20 text-center">
          Get iMessage alerts
        </Link>
      </div>

      {/* Bottom nav */}
      <div className="border-t border-zinc-800/60 p-3 flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center text-xs font-bold text-white">
          Y
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium text-zinc-300 truncate">Your Profile</p>
          <p className="text-xs text-zinc-600 truncate">Talent · 72% complete</p>
        </div>
        <div className="flex gap-1">
          <button className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">
            <Bell className="w-3.5 h-3.5" />
          </button>
          <button className="p-1.5 rounded-md hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors">
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </aside>
  )
}
