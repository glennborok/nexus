'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Globe,
  MapPin,
  Users,
  DollarSign,
  TrendingUp,
  Sparkles,
  Star,
  Share2,
  Edit3,
  UserPlus,
  MessageSquare,
  Briefcase,
  ChevronRight,
  Zap,
  Building2,
  CheckCircle2,
  ExternalLink,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn, formatCurrency, getDealTypeLabel, timeAgo } from '@/lib/utils/cn'
import { SEED_COMPANIES, SEED_DEALS } from '@/lib/data/seed'

type IntelligenceTab = 'hiring' | 'sales' | 'investor'

export default function CompanyPage() {
  const company = SEED_COMPANIES[0]
  const [activeTab, setActiveTab] = useState<IntelligenceTab>('hiring')
  const [claimed, setClaimed] = useState(false)

  const companyDeals = SEED_DEALS.filter((d) => company.deals.includes(d.id))

  const INTEL_TABS: { value: IntelligenceTab; label: string; icon: typeof Users; color: string }[] = [
    { value: 'hiring', label: 'Hiring Intelligence', icon: Users, color: 'emerald' },
    { value: 'sales', label: 'Sales Intelligence', icon: TrendingUp, color: 'blue' },
    { value: 'investor', label: 'Investor Signals', icon: DollarSign, color: 'purple' },
  ]

  const intelContent = {
    hiring: company.ai_hiring_signals,
    sales: company.ai_sales_insights,
    investor: company.ai_investor_signals,
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link
        href="/companies"
        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        All Companies
      </Link>

      {/* Cover */}
      <div className="relative mb-6">
        <div className="h-32 rounded-xl bg-gradient-to-r from-zinc-900 via-zinc-800/50 to-indigo-950/30 border border-zinc-800" />
        <div className="absolute -bottom-6 left-5">
          <Avatar
            src={company.logo_url}
            alt={company.name}
            size="xl"
            className="ring-4 ring-zinc-950"
            fallback={company.name.slice(0, 2)}
          />
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          {!company.claimed && !claimed && (
            <Button size="sm" onClick={() => setClaimed(true)}>
              <Star className="w-3.5 h-3.5" />
              Claim Company
            </Button>
          )}
          {(company.claimed || claimed) && (
            <Button size="sm" variant="outline">
              <Edit3 className="w-3.5 h-3.5" />
              Edit
            </Button>
          )}
          <Button size="sm" variant="outline">
            <Share2 className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Identity */}
      <div className="mt-8 mb-6">
        <div className="flex items-center gap-3 flex-wrap mb-1">
          <h1 className="text-2xl font-bold text-white">{company.name}</h1>
          {company.verified && <CheckCircle2 className="w-5 h-5 text-blue-400" />}
          {company.badges.includes('recently_funded') && (
            <span className="text-xs bg-emerald-900/40 text-emerald-300 border border-emerald-700/30 px-2 py-0.5 rounded-full">
              💰 Recently Funded
            </span>
          )}
          {company.badges.includes('hiring_fast') && (
            <span className="text-xs bg-blue-900/40 text-blue-300 border border-blue-700/30 px-2 py-0.5 rounded-full">
              🚀 Hiring Fast
            </span>
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-zinc-500 flex-wrap">
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {company.location}
          </span>
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5" />
            {company.headcount_range} employees
          </span>
          <span className="flex items-center gap-1.5">
            <Building2 className="w-3.5 h-3.5" />
            {getDealTypeLabel(company.stage)}
          </span>
          {company.total_raised && (
            <span className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              {formatCurrency(company.total_raised)} raised
            </span>
          )}
          {company.founded_year && (
            <span className="text-zinc-600">Founded {company.founded_year}</span>
          )}
        </div>
        {company.website && (
          <a
            href={company.website}
            className="flex items-center gap-1 mt-2 text-sm text-indigo-400 hover:text-indigo-300"
          >
            <Globe className="w-3.5 h-3.5" />
            {company.website}
            <ExternalLink className="w-3 h-3" />
          </a>
        )}
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main */}
        <div className="col-span-2 space-y-5">
          {/* Description */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-3">About</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">{company.ai_description}</p>
              {company.tech_stack.length > 0 && (
                <div className="mt-4">
                  <p className="text-xs text-zinc-600 mb-2">Tech Stack</p>
                  <div className="flex flex-wrap gap-1.5">
                    {company.tech_stack.map((tech) => (
                      <Badge key={tech} size="sm" variant="outline">{tech}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Intelligence Hub */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="font-semibold text-white">AI Intelligence</h2>
              </div>

              {/* Tab switcher */}
              <div className="flex gap-1 mb-4 p-1 bg-zinc-900 rounded-lg">
                {INTEL_TABS.map(({ value, label, icon: Icon, color }) => (
                  <button
                    key={value}
                    onClick={() => setActiveTab(value)}
                    className={cn(
                      'flex-1 flex items-center justify-center gap-1.5 py-2 rounded-md text-xs font-medium transition-all',
                      activeTab === value
                        ? cn(
                            'text-white',
                            color === 'emerald' && 'bg-emerald-900/50',
                            color === 'blue' && 'bg-blue-900/50',
                            color === 'purple' && 'bg-purple-900/50',
                          )
                        : 'text-zinc-500 hover:text-zinc-300'
                    )}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{label}</span>
                  </button>
                ))}
              </div>

              <div className="space-y-3">
                {intelContent[activeTab].map((insight, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-600/20 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs text-indigo-400 font-bold">{i + 1}</span>
                    </div>
                    <p className="text-sm text-zinc-400 leading-relaxed">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Open Roles */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <Briefcase className="w-4 h-4 text-zinc-500" />
                  Open Roles
                  <span className="text-sm text-zinc-600 font-normal">({company.open_roles.length})</span>
                </h2>
                <Link href="/talent">
                  <Button size="sm" variant="outline">
                    <Users className="w-3.5 h-3.5" />
                    AI Talent Search
                  </Button>
                </Link>
              </div>
              <div className="space-y-3">
                {company.open_roles.map((role) => (
                  <div
                    key={role.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800 hover:border-zinc-700 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-medium text-zinc-200">{role.title}</p>
                        {role.remote && (
                          <span className="text-xs bg-zinc-800 text-zinc-500 px-1.5 py-0.5 rounded">Remote</span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-xs text-zinc-600 mt-0.5">
                        <span>{role.department}</span>
                        <span>{role.location}</span>
                        {role.salary_range && <span className="text-emerald-600">{role.salary_range}</span>}
                      </div>
                    </div>
                    <span className="text-xs text-zinc-600">{timeAgo(role.posted_at)}</span>
                    <Button size="sm" variant="outline">Apply</Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Funding history */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-zinc-500" />
                Funding History
              </h2>
              <div className="space-y-3">
                {companyDeals.map((deal) => (
                  <Link
                    key={deal.id}
                    href={`/deals/${deal.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-white">{deal.amount_raised_display}</span>
                        <span className="text-xs text-zinc-600">{getDealTypeLabel(deal.deal_type)}</span>
                      </div>
                      <p className="text-xs text-zinc-600">{deal.lead_investors.join(', ')}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-700" />
                  </Link>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Quick actions */}
          <Card>
            <CardContent className="p-4 space-y-2">
              <Button size="sm" className="w-full">
                <Users className="w-3.5 h-3.5" />
                Find Talent
              </Button>
              <Button size="sm" variant="outline" className="w-full">
                <TrendingUp className="w-3.5 h-3.5" />
                Investor Connect
              </Button>
              <Button size="sm" variant="outline" className="w-full">
                <MessageSquare className="w-3.5 h-3.5" />
                Contact Company
              </Button>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">At a Glance</h3>
              <dl className="space-y-2.5">
                {[
                  { label: 'Stage', value: getDealTypeLabel(company.stage) },
                  { label: 'Sector', value: company.sector },
                  { label: 'Founded', value: company.founded_year?.toString() },
                  { label: 'Team Size', value: company.headcount_range },
                  { label: 'Total Raised', value: company.total_raised ? formatCurrency(company.total_raised) : undefined },
                ].map(({ label, value }) =>
                  value ? (
                    <div key={label} className="flex justify-between text-xs">
                      <dt className="text-zinc-600">{label}</dt>
                      <dd className="text-zinc-300 font-medium">{value}</dd>
                    </div>
                  ) : null
                )}
              </dl>
            </CardContent>
          </Card>

          {/* Investors */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Investors</h3>
              <div className="space-y-2">
                {company.investors.map((inv) => (
                  <div key={inv} className="flex items-center gap-2">
                    <Avatar size="xs" fallback={inv.slice(0, 2)} />
                    <p className="text-xs text-zinc-400">{inv}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Key People */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Key People</h3>
              <div className="space-y-2">
                {company.key_people.map((person) => (
                  <div key={person.id} className="flex items-center gap-2">
                    <Avatar
                      src={person.avatar_url}
                      size="xs"
                      fallback={person.name.slice(0, 2)}
                    />
                    <div>
                      <p className="text-xs text-zinc-300">{person.name}</p>
                      <p className="text-xs text-zinc-600">{person.role}</p>
                    </div>
                    <Button size="sm" variant="ghost" className="ml-auto p-1">
                      <UserPlus className="w-3 h-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
