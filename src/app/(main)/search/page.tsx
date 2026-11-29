'use client'

import { useState } from 'react'
import {
  Search,
  Sparkles,
  Bot,
  Users,
  Building2,
  TrendingUp,
  Zap,
  ArrowRight,
  Send,
  Loader2,
} from 'lucide-react'
import Link from 'next/link'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils/cn'
import { SEED_DEALS, SEED_TALENT, SEED_COMPANIES, SEED_INVESTORS } from '@/lib/data/seed'

type SearchTab = 'all' | 'deals' | 'talent' | 'companies' | 'investors'

const EXAMPLE_SEARCHES = [
  'AI engineers open to work in San Francisco',
  'Series A fintech companies that raised in the last 90 days',
  'Investors who focus on climate tech seed rounds',
  'Companies hiring ML engineers with PyTorch experience',
  'Who leads deals in AI infrastructure?',
]

export default function SearchPage() {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<SearchTab>('all')
  const [results, setResults] = useState<null | {
    deals: typeof SEED_DEALS
    talent: typeof SEED_TALENT
    companies: typeof SEED_COMPANIES
    investors: typeof SEED_INVESTORS
    ai_summary: string
  }>(null)
  const [loading, setLoading] = useState(false)

  async function search(q: string) {
    if (!q.trim()) return
    setLoading(true)

    // Client-side fuzzy search simulation for demo
    await new Promise((r) => setTimeout(r, 800))

    const lq = q.toLowerCase()
    const deals = SEED_DEALS.filter(
      (d) =>
        d.company_name.toLowerCase().includes(lq) ||
        d.sector.toLowerCase().includes(lq) ||
        d.deal_type.includes(lq) ||
        d.ai_summary.toLowerCase().includes(lq)
    )
    const talent = SEED_TALENT.filter(
      (p) =>
        p.full_name.toLowerCase().includes(lq) ||
        p.headline.toLowerCase().includes(lq) ||
        p.skills.some((s) => s.name.toLowerCase().includes(lq))
    )
    const companies = SEED_COMPANIES.filter(
      (c) => c.name.toLowerCase().includes(lq) || c.sector.toLowerCase().includes(lq)
    )
    const investors = SEED_INVESTORS.filter(
      (i) =>
        i.name.toLowerCase().includes(lq) ||
        i.firm?.toLowerCase().includes(lq) ||
        i.focus_sectors.some((s) => s.toLowerCase().includes(lq))
    )

    setResults({
      deals,
      talent,
      companies,
      investors,
      ai_summary: `Found ${deals.length + talent.length + companies.length + investors.length} results across all categories for "${q}". Top matches: ${deals.length > 0 ? `${deals.length} deals` : ''} ${talent.length > 0 ? `${talent.length} talent profiles` : ''} ${companies.length > 0 ? `${companies.length} companies` : ''} ${investors.length > 0 ? `${investors.length} investors` : ''}.`,
    })

    setLoading(false)
  }

  const TAB_OPTIONS: { value: SearchTab; label: string; icon: typeof Search; count?: number }[] = [
    { value: 'all', label: 'All', icon: Search },
    { value: 'deals', label: 'Deals', icon: Zap, count: results?.deals.length },
    { value: 'talent', label: 'Talent', icon: Users, count: results?.talent.length },
    { value: 'companies', label: 'Companies', icon: Building2, count: results?.companies.length },
    { value: 'investors', label: 'Investors', icon: TrendingUp, count: results?.investors.length },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 py-10">
      {/* Hero search */}
      <div className="text-center mb-10">
        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mx-auto mb-4">
          <Sparkles className="w-6 h-6 text-white" />
        </div>
        <h1 className="text-3xl font-bold text-white mb-2">AI Search</h1>
        <p className="text-zinc-500">
          Search across deals, talent, companies, and investors in natural language
        </p>
      </div>

      {/* Search input */}
      <div className="relative mb-8">
        <div className="flex gap-3">
          <div className="flex-1">
            <Input
              icon={<Bot className="w-4 h-4 text-indigo-400" />}
              placeholder="Describe what you're looking for in plain English..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && search(query)}
              className="py-3 text-base border-indigo-800/40 focus:border-indigo-500/60"
            />
          </div>
          <Button
            size="lg"
            onClick={() => search(query)}
            disabled={loading || !query.trim()}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
            Search
          </Button>
        </div>
      </div>

      {/* Example searches */}
      {!results && (
        <div>
          <p className="text-xs text-zinc-600 mb-3 text-center">Try searching for:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {EXAMPLE_SEARCHES.map((ex) => (
              <button
                key={ex}
                onClick={() => { setQuery(ex); search(ex) }}
                className="px-3 py-2 rounded-lg border border-zinc-800 text-xs text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition-colors text-left"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {results && (
        <div>
          {/* AI Summary */}
          <div className="flex items-start gap-2 p-3 rounded-xl bg-indigo-950/20 border border-indigo-800/30 mb-5">
            <Sparkles className="w-4 h-4 text-indigo-400 shrink-0 mt-0.5" />
            <p className="text-sm text-zinc-400">{results.ai_summary}</p>
          </div>

          {/* Tabs */}
          <div className="flex gap-1 mb-5 border-b border-zinc-800">
            {TAB_OPTIONS.map(({ value, label, icon: Icon, count }) => (
              <button
                key={value}
                onClick={() => setActiveTab(value)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors border-b-2 -mb-px',
                  activeTab === value
                    ? 'border-indigo-500 text-indigo-300'
                    : 'border-transparent text-zinc-500 hover:text-zinc-300'
                )}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
                {count !== undefined && count > 0 && (
                  <span className="text-xs bg-zinc-800 px-1.5 py-0.5 rounded-full">{count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {/* Deals */}
            {(activeTab === 'all' || activeTab === 'deals') && results.deals.length > 0 && (
              <div>
                {activeTab === 'all' && (
                  <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">Deals</h2>
                )}
                {results.deals.map((deal) => (
                  <Link key={deal.id} href={`/deals/${deal.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900/60 transition-colors">
                      <Avatar src={deal.company_logo} alt={deal.company_name} size="sm" fallback={deal.company_name.slice(0, 2)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-200">{deal.company_name}</p>
                        <p className="text-xs text-zinc-600">{deal.amount_raised_display} · {deal.sector}</p>
                      </div>
                      <Badge size="sm">{deal.deal_type.replace('_', ' ')}</Badge>
                      <ArrowRight className="w-4 h-4 text-zinc-700" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Talent */}
            {(activeTab === 'all' || activeTab === 'talent') && results.talent.length > 0 && (
              <div>
                {activeTab === 'all' && (
                  <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 mt-4">Talent</h2>
                )}
                {results.talent.map((person) => (
                  <Link key={person.id} href={`/talent/${person.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900/60 transition-colors">
                      <Avatar src={person.avatar_url} alt={person.full_name} size="sm" fallback={person.full_name.slice(0, 2)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-200">{person.full_name}</p>
                        <p className="text-xs text-zinc-600 truncate">{person.headline}</p>
                      </div>
                      {person.open_to_work && (
                        <span className="text-xs text-emerald-400">Open to work</span>
                      )}
                      <ArrowRight className="w-4 h-4 text-zinc-700" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Companies */}
            {(activeTab === 'all' || activeTab === 'companies') && results.companies.length > 0 && (
              <div>
                {activeTab === 'all' && (
                  <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 mt-4">Companies</h2>
                )}
                {results.companies.map((company) => (
                  <Link key={company.id} href={`/companies/${company.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900/60 transition-colors">
                      <Avatar src={company.logo_url} alt={company.name} size="sm" fallback={company.name.slice(0, 2)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-200">{company.name}</p>
                        <p className="text-xs text-zinc-600">{company.sector} · {company.headcount_range}</p>
                      </div>
                      <ArrowRight className="w-4 h-4 text-zinc-700" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {/* Investors */}
            {(activeTab === 'all' || activeTab === 'investors') && results.investors.length > 0 && (
              <div>
                {activeTab === 'all' && (
                  <h2 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2 mt-4">Investors</h2>
                )}
                {results.investors.map((investor) => (
                  <Link key={investor.id} href={`/investors/${investor.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900/60 transition-colors">
                      <Avatar src={investor.avatar_url} alt={investor.name} size="sm" fallback={investor.name.slice(0, 2)} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-zinc-200">{investor.name}</p>
                        <p className="text-xs text-zinc-600">{investor.firm} · {investor.focus_sectors.slice(0, 2).join(', ')}</p>
                      </div>
                      <span className="text-xs text-zinc-600">{investor.deal_count} deals</span>
                      <ArrowRight className="w-4 h-4 text-zinc-700" />
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {Object.values(results).every((v) => !Array.isArray(v) || v.length === 0) && (
              <div className="text-center py-12 text-zinc-600">
                <Search className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p>No results found — try a different search</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
