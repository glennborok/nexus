'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  Search,
  Building2,
  Star,
  Filter,
  Sparkles,
  ChevronRight,
  MapPin,
  Users,
  TrendingUp,
  Briefcase,
  DollarSign,
  Zap,
  Eye,
  Bot,
  Send,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn, formatCurrency } from '@/lib/utils/cn'
import { SEED_COMPANIES } from '@/lib/data/seed'

type CompanyView = 'all' | 'hiring' | 'fundraising' | 'hot'

const VIEW_OPTIONS: { value: CompanyView; label: string; icon: typeof Building2 }[] = [
  { value: 'all', label: 'All Companies', icon: Building2 },
  { value: 'hiring', label: 'Hiring Fast', icon: Users },
  { value: 'fundraising', label: 'Fundraising', icon: DollarSign },
  { value: 'hot', label: 'Hot Right Now', icon: Zap },
]

const BADGE_META: Record<string, { emoji: string; label: string }> = {
  recently_funded: { emoji: '💰', label: 'Recently Funded' },
  hiring_fast: { emoji: '🚀', label: 'Hiring Fast' },
  ai_native: { emoji: '🤖', label: 'AI Native' },
  hot_startup: { emoji: '🔥', label: 'Hot Startup' },
  unicorn: { emoji: '🦄', label: 'Unicorn' },
}

export default function CompaniesPage() {
  const [search, setSearch] = useState('')
  const [view, setView] = useState<CompanyView>('all')
  const [aiSearch, setAiSearch] = useState('')
  const [aiResults, setAiResults] = useState<string>('')
  const [aiLoading, setAiLoading] = useState(false)

  async function runAISearch() {
    if (!aiSearch.trim()) return
    setAiLoading(true)
    // In production, this would call the AI search API
    setTimeout(() => {
      setAiResults(`Based on your search for "${aiSearch}", here are the top matches from our database with the strongest signal:\n\n1. **Veritas AI** — Best match for AI/compliance automation. Recently funded ($45M Series A), actively hiring senior engineers. Sales signal: post-funding procurement cycle now open.\n\n2. Additional results would appear here with real data.`)
      setAiLoading(false)
    }, 1500)
  }

  const filtered = SEED_COMPANIES.filter((c) => {
    const matchSearch = !search || c.name.toLowerCase().includes(search.toLowerCase())
    const matchView =
      view === 'all' ||
      (view === 'hiring' && c.badges.includes('hiring_fast')) ||
      (view === 'fundraising' && c.latest_deal_id) ||
      (view === 'hot' && c.badges.includes('hot_startup'))
    return matchSearch && matchView
  })

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">Companies</h1>
          <p className="text-sm text-zinc-500">
            AI-powered company intelligence — for talent, sales, and investor discovery
          </p>
        </div>
        <Button>
          <Star className="w-4 h-4" />
          Claim Your Company
        </Button>
      </div>

      {/* AI Search bar */}
      <div className="mb-5 p-4 rounded-xl border border-indigo-800/40 bg-indigo-950/20">
        <div className="flex items-center gap-2 mb-2">
          <Bot className="w-4 h-4 text-indigo-400" />
          <span className="text-sm font-semibold text-white">AI Company Search</span>
        </div>
        <p className="text-xs text-zinc-500 mb-3">
          Search in natural language. e.g. "AI companies in fintech that raised Series A in the last 6 months and are hiring engineers"
        </p>
        <div className="flex gap-2">
          <Input
            placeholder="Describe what you're looking for..."
            value={aiSearch}
            onChange={(e) => setAiSearch(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && runAISearch()}
          />
          <Button onClick={runAISearch} disabled={aiLoading || !aiSearch.trim()}>
            {aiLoading ? (
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        {aiResults && (
          <div className="mt-3 p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-xs text-zinc-400 leading-relaxed whitespace-pre-line">
            {aiResults}
          </div>
        )}
      </div>

      {/* View tabs */}
      <div className="flex gap-2 mb-5">
        {VIEW_OPTIONS.map(({ value, label, icon: Icon }) => (
          <button
            key={value}
            onClick={() => setView(value)}
            className={cn(
              'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all border',
              view === value
                ? 'bg-zinc-800 text-zinc-100 border-zinc-700'
                : 'text-zinc-500 border-transparent hover:text-zinc-300'
            )}
          >
            <Icon className="w-4 h-4" />
            {label}
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="mb-5">
        <Input
          icon={<Search className="w-4 h-4" />}
          placeholder="Search companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Company cards */}
      <div className="space-y-4">
        {filtered.map((company) => (
          <Card key={company.id} hover>
            <CardContent className="p-5">
              <div className="flex items-start gap-4">
                <Avatar
                  src={company.logo_url}
                  alt={company.name}
                  size="lg"
                  fallback={company.name.slice(0, 2)}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-semibold text-white">{company.name}</h3>
                        {company.badges.map((badge) =>
                          BADGE_META[badge] ? (
                            <span
                              key={badge}
                              className="text-xs text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded-md"
                              title={BADGE_META[badge].label}
                            >
                              {BADGE_META[badge].emoji} {BADGE_META[badge].label}
                            </span>
                          ) : null
                        )}
                      </div>
                      <div className="flex items-center gap-3 mt-0.5 text-xs text-zinc-500">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {company.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {company.headcount_range} people
                        </span>
                        {company.total_raised && (
                          <span className="flex items-center gap-1">
                            <DollarSign className="w-3 h-3" />
                            {formatCurrency(company.total_raised)} raised
                          </span>
                        )}
                      </div>
                    </div>
                    <Link href={`/companies/${company.id}`}>
                      <Button size="sm" variant="outline">
                        View
                        <ChevronRight className="w-3 h-3" />
                      </Button>
                    </Link>
                  </div>

                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed line-clamp-2">
                    {company.ai_description}
                  </p>

                  {/* Sector badges */}
                  <div className="flex gap-1.5 mt-3 flex-wrap">
                    <Badge size="sm" variant="outline">{company.sector}</Badge>
                    {company.subsectors.slice(0, 2).map((s) => (
                      <Badge key={s} size="sm" variant="outline">{s}</Badge>
                    ))}
                  </div>

                  {/* Signal snippets — AI insights */}
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {[
                      { label: 'Hiring Signal', signals: company.ai_hiring_signals, color: 'emerald', icon: Users },
                      { label: 'Sales Signal', signals: company.ai_sales_insights, color: 'blue', icon: TrendingUp },
                      { label: 'Investor Signal', signals: company.ai_investor_signals, color: 'purple', icon: DollarSign },
                    ].map(({ label, signals, color, icon: Icon }) => (
                      <div
                        key={label}
                        className={cn(
                          'p-2 rounded-lg border text-xs',
                          color === 'emerald' && 'bg-emerald-950/20 border-emerald-900/30',
                          color === 'blue' && 'bg-blue-950/20 border-blue-900/30',
                          color === 'purple' && 'bg-purple-950/20 border-purple-900/30',
                        )}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <Icon className={cn('w-3 h-3',
                            color === 'emerald' && 'text-emerald-400',
                            color === 'blue' && 'text-blue-400',
                            color === 'purple' && 'text-purple-400',
                          )} />
                          <span className={cn('font-semibold',
                            color === 'emerald' && 'text-emerald-400',
                            color === 'blue' && 'text-blue-400',
                            color === 'purple' && 'text-purple-400',
                          )}>{label}</span>
                        </div>
                        <p className="text-zinc-500 line-clamp-2">{signals[0]}</p>
                      </div>
                    ))}
                  </div>

                  {/* Claim banner */}
                  {!company.claimed && (
                    <div className="mt-3 flex items-center gap-2 p-2 rounded-lg border border-dashed border-zinc-700 text-xs text-zinc-600">
                      <Star className="w-3.5 h-3.5" />
                      <span>Is this your company?</span>
                      <button className="text-indigo-400 hover:text-indigo-300 font-medium">
                        Claim & update →
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
