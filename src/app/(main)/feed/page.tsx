'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import {
  Zap,
  TrendingUp,
  Filter,
  RefreshCw,
  ArrowUp,
  Clock,
  Flame,
  DollarSign,
  MessageSquare,
} from 'lucide-react'
import { DealCard } from '@/components/deals/DealCard'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { cn, getDealTypeLabel } from '@/lib/utils/cn'
import { SEED_DEALS } from '@/lib/data/seed'
import type { Deal, DealType } from '@/lib/types'

const SECTORS = ['All', 'AI/ML', 'FinTech', 'HealthTech', 'SaaS', 'DevTools', 'Web3', 'Climate', 'Consumer', 'Security']
const STAGES: { label: string; value: DealType | 'all' }[] = [
  { label: 'All', value: 'all' },
  { label: 'Pre-Seed', value: 'pre_seed' },
  { label: 'Seed', value: 'seed' },
  { label: 'Series A', value: 'series_a' },
  { label: 'Series B', value: 'series_b' },
  { label: 'Series C+', value: 'series_c' },
  { label: 'Growth', value: 'growth' },
  { label: 'Acquisition', value: 'acquisition' },
]

const SORT_OPTIONS = [
  { label: 'Live', icon: Zap, value: 'recent' },
  { label: 'Trending', icon: Flame, value: 'trending' },
  { label: 'Largest', icon: DollarSign, value: 'amount' },
  { label: 'Most discussed', icon: MessageSquare, value: 'comments' },
]

// Convert seed deals to include reactions for type compatibility
const deals = SEED_DEALS.map((d) => ({
  ...d,
  reactions: [],
  attribution: [],
})) as Deal[]

export default function FeedPage() {
  const [selectedSector, setSelectedSector] = useState('All')
  const [selectedStage, setSelectedStage] = useState<string>('all')
  const [sortBy, setSortBy] = useState('recent')
  const [liveCount, setLiveCount] = useState(24)
  const [newDealsCount, setNewDealsCount] = useState(0)
  const [showBanner, setShowBanner] = useState(false)

  // Simulate real-time new deals
  useEffect(() => {
    const interval = setInterval(() => {
      const rand = Math.random()
      if (rand > 0.7) {
        setNewDealsCount((c) => c + 1)
        setShowBanner(true)
        setLiveCount((c) => c + 1)
      }
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const filtered = deals
    .filter((d) => selectedSector === 'All' || d.sector === selectedSector)
    .filter((d) => selectedStage === 'all' || d.deal_type === selectedStage)
    .sort((a, b) => {
      if (sortBy === 'trending') return b.trending_score - a.trending_score
      if (sortBy === 'amount') return (b.amount_raised ?? 0) - (a.amount_raised ?? 0)
      if (sortBy === 'comments') return b.comments_count - a.comments_count
      return new Date(b.announced_at).getTime() - new Date(a.announced_at).getTime()
    })

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            Deal Feed
            <div className="flex items-center gap-1.5 text-sm font-normal">
              <div className="w-2 h-2 rounded-full bg-emerald-400 pulse-dot" />
              <span className="text-emerald-400 font-medium">{liveCount} today</span>
            </div>
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            AI-enriched deals from 300+ sources, updated in real-time
          </p>
        </div>
        <Button variant="outline" size="sm">
          <Filter className="w-3.5 h-3.5" />
          Filters
        </Button>
      </div>

      {/* New deals banner */}
      {showBanner && newDealsCount > 0 && (
        <button
          onClick={() => { setNewDealsCount(0); setShowBanner(false) }}
          className="w-full mb-4 py-2.5 rounded-xl border border-indigo-600/30 bg-indigo-950/40 text-sm text-indigo-300 font-medium flex items-center justify-center gap-2 hover:bg-indigo-950/60 transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
          {newDealsCount} new deal{newDealsCount > 1 ? 's' : ''} — tap to load
        </button>
      )}

      {/* Sort options */}
      <div className="flex items-center gap-2 mb-5 overflow-x-auto pb-1">
        {SORT_OPTIONS.map(({ label, icon: Icon, value }) => (
          <button
            key={value}
            onClick={() => setSortBy(value)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all',
              sortBy === value
                ? 'bg-zinc-800 text-zinc-100 border border-zinc-700'
                : 'text-zinc-500 hover:text-zinc-300'
            )}
          >
            <Icon className="w-3.5 h-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Sector filter chips */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5 scrollbar-hide">
        {SECTORS.map((sector) => (
          <button
            key={sector}
            onClick={() => setSelectedSector(sector)}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap border transition-all',
              selectedSector === sector
                ? 'bg-indigo-600/20 border-indigo-500/40 text-indigo-300'
                : 'border-zinc-800 text-zinc-500 hover:border-zinc-700 hover:text-zinc-300'
            )}
          >
            {sector}
          </button>
        ))}
      </div>

      {/* Stage filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6 scrollbar-hide">
        {STAGES.map(({ label, value }) => (
          <button
            key={value}
            onClick={() => setSelectedStage(value)}
            className={cn(
              'px-3 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-all',
              selectedStage === value
                ? 'bg-zinc-800 text-zinc-100'
                : 'text-zinc-600 hover:text-zinc-400'
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Stats bar */}
      <div className="grid grid-cols-3 gap-3 mb-6">
        {[
          { label: 'Total raised today', value: '$847M', icon: DollarSign, color: 'text-emerald-400' },
          { label: 'Most active sector', value: 'AI/ML', icon: TrendingUp, color: 'text-indigo-400' },
          { label: 'Avg round size', value: '$28M', icon: Zap, color: 'text-amber-400' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="p-3 rounded-xl border border-zinc-800/60 bg-zinc-900/30"
          >
            <stat.icon className={cn('w-4 h-4 mb-1', stat.color)} />
            <p className="text-lg font-bold text-white">{stat.value}</p>
            <p className="text-xs text-zinc-600">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Deal cards */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-16 text-zinc-600">
            <Zap className="w-10 h-10 mx-auto mb-3 opacity-30" />
            <p>No deals match your filters</p>
          </div>
        ) : (
          filtered.map((deal) => <DealCard key={deal.id} deal={deal} />)
        )}
      </div>

      {/* Load more */}
      <div className="mt-8 text-center">
        <Button variant="outline">
          <RefreshCw className="w-4 h-4" />
          Load more deals
        </Button>
      </div>
    </div>
  )
}
