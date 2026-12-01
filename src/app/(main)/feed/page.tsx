'use client'

export const dynamic = 'force-dynamic'

import { useState, useEffect } from 'react'
import { Sun, Sparkles, Users, ArrowUp } from 'lucide-react'
import { DealCard } from '@/components/deals/DealCard'
import { cn, getDealTypeLabel } from '@/lib/utils/cn'
import { SEED_DEALS } from '@/lib/data/seed'
import { useFollows } from '@/hooks/useFollows'
import { useAnalytics } from '@/hooks/useAnalytics'
import type { Deal, DealType } from '@/lib/types/index'

const DEMO_PERSONA = {
  name: 'Alex',
  firm: 'Horizon Ventures',
  role: 'Partner',
  thesis_sectors: ['AI/ML', 'FinTech', 'DevTools', 'SaaS', 'Security'],
  thesis_stages: ['pre_seed', 'seed', 'series_a'] as DealType[],
}

const SECTORS = ['All', 'AI/ML', 'FinTech', 'HealthTech', 'SaaS', 'DevTools', 'Web3', 'Climate', 'Consumer', 'Security']

const deals = SEED_DEALS.map((d) => ({
  ...d,
  reactions: [],
  attribution: [],
})) as Deal[]

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

type Tab = 'for_you' | 'following' | 'all'

export default function TodayPage() {
  const [tab, setTab] = useState<Tab>('for_you')
  const [selectedSector, setSelectedSector] = useState('All')
  const [newDealsCount, setNewDealsCount] = useState(0)
  const [showBanner, setShowBanner] = useState(false)
  const { getFollowedInvestors } = useFollows()
  const { track } = useAnalytics()

  useEffect(() => {
    track('briefing_viewed', { persona: DEMO_PERSONA.name })
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.75) {
        setNewDealsCount((c) => c + 1)
        setShowBanner(true)
      }
    }, 10000)
    return () => clearInterval(interval)
  }, [])

  function getRelevance(deal: Deal) {
    const followedLeads = getFollowedInvestors(deal.lead_investors)
    const followedAll = getFollowedInvestors(deal.all_investors)
    const sectorMatch = DEMO_PERSONA.thesis_sectors.includes(deal.sector)
    const stageMatch = DEMO_PERSONA.thesis_stages.includes(deal.deal_type)

    const hasFollowedInvestor = followedLeads.length > 0 || followedAll.length > 0
    const reasons: string[] = []

    if (followedLeads.length > 0) {
      reasons.push(`${followedLeads[0]} led this · you follow them`)
    } else if (followedAll.length > 0) {
      reasons.push(`${followedAll[0]} participated · you follow them`)
    }
    if (sectorMatch && !hasFollowedInvestor) {
      reasons.push(`${deal.sector} thesis match`)
    }
    if (stageMatch && !hasFollowedInvestor && reasons.length < 2) {
      reasons.push(`${getDealTypeLabel(deal.deal_type)} — your target stage`)
    }

    const score =
      (followedLeads.length > 0 ? 4 : 0) +
      (followedAll.length > 0 ? 2 : 0) +
      (sectorMatch ? 2 : 0) +
      (stageMatch ? 1 : 0)

    return { score, reasons, hasFollowedInvestor, sectorMatch, stageMatch }
  }

  const enriched = deals.map((deal) => ({ deal, rel: getRelevance(deal) }))

  const followingSection = enriched
    .filter(({ rel }) => rel.hasFollowedInvestor)
    .sort((a, b) => b.rel.score - a.rel.score)

  const thesisSection = enriched
    .filter(({ rel }) => !rel.hasFollowedInvestor && (rel.sectorMatch || rel.stageMatch))
    .sort((a, b) => b.rel.score - a.rel.score)

  const forYouDeals = [...followingSection, ...thesisSection]

  const allFiltered = deals.filter(
    (d) => selectedSector === 'All' || d.sector === selectedSector
  )

  function switchTab(t: Tab) {
    setTab(t)
    track('feed_tab_changed', { tab: t })
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-5">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <h1 className="text-xl font-bold text-white">
              {getGreeting()}, {DEMO_PERSONA.name}
            </h1>
            <Sun className="w-4 h-4 text-amber-400 shrink-0" />
          </div>
          <p className="text-sm text-zinc-500">
            {DEMO_PERSONA.firm} · {DEMO_PERSONA.role}
          </p>
        </div>
        <span className="text-[10px] text-zinc-600 border border-zinc-800 rounded px-1.5 py-0.5 mt-1 shrink-0">
          SAMPLE DATA
        </span>
      </div>

      {/* Personalized summary card — only on For You */}
      {tab === 'for_you' && (
        <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 mb-5">
          <div className="flex items-start gap-3">
            <Sparkles className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-zinc-200">
                {followingSection.length} deal{followingSection.length !== 1 ? 's' : ''} from
                investors you follow
                {thesisSection.length > 0 &&
                  ` · ${thesisSection.length} more match your thesis`}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">
                Seed &amp; Series A · {DEMO_PERSONA.thesis_sectors.slice(0, 3).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab switcher */}
      <div className="flex border-b border-zinc-800/60 mb-5 -mx-4 px-4">
        {(
          [
            { value: 'for_you' as Tab, label: 'For You' },
            { value: 'following' as Tab, label: `Following (${followingSection.length})` },
            { value: 'all' as Tab, label: 'All Activity' },
          ] as const
        ).map(({ value, label }) => (
          <button
            key={value}
            onClick={() => switchTab(value)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium transition-colors relative whitespace-nowrap',
              tab === value ? 'text-zinc-100' : 'text-zinc-500 hover:text-zinc-300'
            )}
          >
            {label}
            {tab === value && (
              <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-500 rounded-t-full" />
            )}
          </button>
        ))}
      </div>

      {/* New deal banner */}
      {showBanner && newDealsCount > 0 && (
        <button
          onClick={() => {
            setNewDealsCount(0)
            setShowBanner(false)
          }}
          className="w-full mb-4 py-2.5 rounded-xl border border-indigo-600/30 bg-indigo-950/40 text-sm text-indigo-300 font-medium flex items-center justify-center gap-2 hover:bg-indigo-950/60 transition-colors"
        >
          <ArrowUp className="w-4 h-4" />
          {newDealsCount} new deal{newDealsCount > 1 ? 's' : ''} — tap to load
        </button>
      )}

      {/* For You tab */}
      {tab === 'for_you' && (
        <div className="space-y-6">
          {followingSection.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Users className="w-3.5 h-3.5 text-indigo-400" />
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  From investors you follow
                </span>
              </div>
              <div className="space-y-3">
                {followingSection.map(({ deal }) => (
                  <DealCard key={deal.id} deal={deal} />
                ))}
              </div>
            </section>
          )}

          {thesisSection.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-3.5 h-3.5 text-zinc-500" />
                <span className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                  Matches your thesis
                </span>
              </div>
              <div className="space-y-3">
                {thesisSection.map(({ deal, rel }) => (
                  <div key={deal.id}>
                    {rel.reasons.length > 0 && (
                      <p className="text-xs text-zinc-600 mb-1.5 pl-1 flex items-center gap-1">
                        <span className="w-1 h-1 rounded-full bg-zinc-700 shrink-0" />
                        {rel.reasons[0]}
                      </p>
                    )}
                    <DealCard deal={deal} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {forYouDeals.length === 0 && (
            <div className="text-center py-16 text-zinc-600">
              <Sparkles className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Follow investors to personalize your briefing</p>
            </div>
          )}
        </div>
      )}

      {/* Following tab */}
      {tab === 'following' && (
        <div className="space-y-3">
          {followingSection.length === 0 ? (
            <div className="text-center py-16 text-zinc-600">
              <Users className="w-8 h-8 mx-auto mb-3 opacity-30" />
              <p className="text-sm">Follow investors to see their activity here</p>
            </div>
          ) : (
            followingSection.map(({ deal }) => <DealCard key={deal.id} deal={deal} />)
          )}
        </div>
      )}

      {/* All Activity tab */}
      {tab === 'all' && (
        <div>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-4 -mx-4 px-4">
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
          <div className="space-y-3">
            {allFiltered.map((deal) => (
              <DealCard key={deal.id} deal={deal} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
