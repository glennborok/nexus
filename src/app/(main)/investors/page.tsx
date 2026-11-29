'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Search,
  TrendingUp,
  Star,
  CheckCircle2,
  Filter,
  Sparkles,
  ChevronRight,
  MapPin,
  Briefcase,
  DollarSign,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import { SEED_INVESTORS } from '@/lib/data/seed'

const SECTORS = ['All', 'AI/ML', 'FinTech', 'HealthTech', 'SaaS', 'DevTools', 'Web3', 'Climate']
const STAGES = ['All', 'Pre-Seed', 'Seed', 'Series A', 'Series B', 'Growth']

const BADGE_ICONS: Record<string, { emoji: string; label: string }> = {
  top_seed_investor: { emoji: '🌱', label: 'Top Seed' },
  ai_specialist: { emoji: '🤖', label: 'AI Specialist' },
  operator_turned_investor: { emoji: '⚙️', label: 'Operator' },
  verified: { emoji: '✓', label: 'Verified' },
  active_2024: { emoji: '🔥', label: 'Active 2024' },
  web3_pioneer: { emoji: '⛓️', label: 'Web3' },
}

export default function InvestorsPage() {
  const [search, setSearch] = useState('')
  const [selectedSector, setSelectedSector] = useState('All')

  const filtered = SEED_INVESTORS.filter((inv) =>
    (!search || inv.name.toLowerCase().includes(search.toLowerCase()) ||
      inv.firm?.toLowerCase().includes(search.toLowerCase())) &&
    (selectedSector === 'All' || inv.focus_sectors.includes(selectedSector))
  )

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Investors</h1>
          <p className="text-sm text-zinc-500">
            Discover investors, claim your profile, and track portfolio intelligence
          </p>
        </div>
        <Button>
          <Star className="w-4 h-4" />
          Claim Your Page
        </Button>
      </div>

      {/* Search + filter */}
      <div className="flex gap-3 mb-5">
        <div className="flex-1">
          <Input
            icon={<Search className="w-4 h-4" />}
            placeholder="Search investors, firms, sectors..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Button variant="outline">
          <Filter className="w-4 h-4" />
          Filters
        </Button>
      </div>

      {/* Sector filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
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

      {/* Investor grid */}
      <div className="grid grid-cols-1 gap-4 mb-6">
        {filtered.map((investor) => (
          <Card key={investor.id} hover>
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="relative shrink-0">
                  <Avatar
                    src={investor.avatar_url}
                    alt={investor.name}
                    size="lg"
                    fallback={investor.name.slice(0, 2)}
                  />
                  {investor.verified && (
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-blue-500 flex items-center justify-center">
                      <CheckCircle2 className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-white">{investor.name}</h3>
                        {investor.badges.map((badge) =>
                          BADGE_ICONS[badge] ? (
                            <span
                              key={badge}
                              className="text-xs bg-zinc-800 px-1.5 py-0.5 rounded-md text-zinc-400"
                              title={BADGE_ICONS[badge].label}
                            >
                              {BADGE_ICONS[badge].emoji}
                            </span>
                          ) : null
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-zinc-500">
                        {investor.firm && (
                          <span className="flex items-center gap-1">
                            <Briefcase className="w-3 h-3" />
                            {investor.firm}
                          </span>
                        )}
                        {investor.location && (
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {investor.location}
                          </span>
                        )}
                        <span className="flex items-center gap-1">
                          <TrendingUp className="w-3 h-3" />
                          {investor.deal_count} deals
                        </span>
                      </div>
                    </div>

                    <Link href={`/investors/${investor.id}`}>
                      <Button size="sm" variant="outline">
                        View Profile
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>

                  {/* AI Bio snippet */}
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed line-clamp-2">
                    {investor.ai_bio}
                  </p>

                  {/* Focus areas */}
                  <div className="flex items-center gap-2 mt-3 flex-wrap">
                    {investor.focus_sectors.slice(0, 4).map((sector) => (
                      <Badge key={sector} variant="outline" size="sm">
                        {sector}
                      </Badge>
                    ))}
                    <span className="text-xs text-zinc-600">
                      {investor.focus_stages.map((s) => s.replace('_', ' ')).join(' · ')}
                    </span>
                  </div>

                  {/* AI Insight teaser */}
                  {investor.ai_insights[0] && (
                    <div className="mt-3 flex items-start gap-2 p-2.5 rounded-lg bg-indigo-950/20 border border-indigo-900/30">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-zinc-500">{investor.ai_insights[0]}</p>
                    </div>
                  )}

                  {/* Claim banner */}
                  {!investor.claimed && (
                    <div className="mt-3 flex items-center gap-2 p-2 rounded-lg border border-dashed border-zinc-700 text-xs text-zinc-600">
                      <Star className="w-3.5 h-3.5" />
                      <span>Is this you?</span>
                      <button className="text-indigo-400 hover:text-indigo-300 font-medium">
                        Claim this profile →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Leaderboard */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-indigo-400" />
          Top Investors by Sector
        </h2>
        <div className="grid grid-cols-3 gap-4">
          {['AI/ML', 'FinTech', 'Climate'].map((sector) => (
            <Card key={sector}>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-white mb-3">{sector}</h3>
                <div className="space-y-3">
                  {SEED_INVESTORS.slice(0, 3).map((inv, i) => (
                    <div key={inv.id} className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-600 w-4">{i + 1}</span>
                      <Avatar src={inv.avatar_url} size="xs" fallback={inv.name.slice(0, 2)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-zinc-300 truncate">{inv.name}</p>
                        <p className="text-xs text-zinc-600">{inv.deal_count} deals</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
