'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  ArrowLeft,
  Globe,
  AtSign,
  Link2,
  CheckCircle2,
  Star,
  MapPin,
  TrendingUp,
  DollarSign,
  Briefcase,
  Sparkles,
  MessageSquare,
  UserPlus,
  Edit3,
  Share2,
  ChevronRight,
} from 'lucide-react'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { cn, formatCurrency, getDealTypeLabel } from '@/lib/utils/cn'
import { SEED_INVESTORS, SEED_DEALS } from '@/lib/data/seed'

const BADGE_META: Record<string, { emoji: string; label: string; color: string }> = {
  top_seed_investor: { emoji: '🌱', label: 'Top Seed Investor', color: 'text-emerald-400' },
  ai_specialist: { emoji: '🤖', label: 'AI Specialist', color: 'text-indigo-400' },
  operator_turned_investor: { emoji: '⚙️', label: 'Operator-Turned-Investor', color: 'text-amber-400' },
  verified: { emoji: '✓', label: 'Verified Profile', color: 'text-blue-400' },
  active_2024: { emoji: '🔥', label: 'Active 2024', color: 'text-orange-400' },
}

export default function InvestorProfilePage() {
  const investor = SEED_INVESTORS[0]
  const [isOwner] = useState(false) // Would be derived from auth
  const [claimed, setClaimed] = useState(false)

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <Link
        href="/investors"
        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        All Investors
      </Link>

      {/* Cover + Avatar */}
      <div className="relative mb-6">
        <div className="h-36 rounded-xl bg-gradient-to-r from-indigo-900/40 via-purple-900/30 to-zinc-900 border border-zinc-800" />
        <div className="absolute -bottom-6 left-5 flex items-end gap-4">
          <div className="relative">
            <Avatar
              src={investor.avatar_url}
              alt={investor.name}
              size="xl"
              className="ring-4 ring-zinc-950"
              fallback={investor.name.slice(0, 2)}
            />
            {investor.verified && (
              <div className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-blue-500 border-2 border-zinc-950 flex items-center justify-center">
                <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              </div>
            )}
          </div>
        </div>
        <div className="absolute top-4 right-4 flex gap-2">
          {!investor.claimed && !claimed && (
            <Button
              size="sm"
              onClick={() => setClaimed(true)}
              className="bg-indigo-600/90 hover:bg-indigo-500"
            >
              <Star className="w-3.5 h-3.5" />
              Claim Profile
            </Button>
          )}
          {(investor.claimed || claimed) && isOwner && (
            <Button size="sm" variant="outline">
              <Edit3 className="w-3.5 h-3.5" />
              Edit Profile
            </Button>
          )}
          <Button size="sm" variant="outline">
            <Share2 className="w-3.5 h-3.5" />
            Share
          </Button>
        </div>
      </div>

      {/* Identity */}
      <div className="mt-8 mb-6">
        <div className="flex items-center gap-3 flex-wrap mb-1">
          <h1 className="text-2xl font-bold text-white">{investor.name}</h1>
          {investor.badges.map((badge) =>
            BADGE_META[badge] ? (
              <span
                key={badge}
                className={cn(
                  'text-xs font-medium flex items-center gap-1',
                  BADGE_META[badge].color
                )}
              >
                {BADGE_META[badge].emoji} {BADGE_META[badge].label}
              </span>
            ) : null
          )}
        </div>
        <div className="flex items-center gap-4 text-sm text-zinc-500 flex-wrap">
          {investor.firm && (
            <span className="flex items-center gap-1.5">
              <Briefcase className="w-3.5 h-3.5" />
              {investor.firm}
            </span>
          )}
          <span className="flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            {investor.location}
          </span>
          <span className="flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" />
            {investor.deal_count} deals
          </span>
          {investor.total_deployed && (
            <span className="flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              {formatCurrency(investor.total_deployed)} deployed
            </span>
          )}
        </div>

        {/* Social links */}
        <div className="flex gap-3 mt-3">
          {investor.website && (
            <a href={investor.website} className="text-zinc-500 hover:text-zinc-300 transition-colors">
              <Globe className="w-4 h-4" />
            </a>
          )}
          {investor.twitter && (
            <a href={`https://twitter.com/${investor.twitter}`} className="text-zinc-500 hover:text-zinc-300">
              <AtSign className="w-4 h-4" />
            </a>
          )}
          {investor.linkedin && (
            <a href={investor.linkedin} className="text-zinc-500 hover:text-zinc-300">
              <Link2 className="w-4 h-4" />
            </a>
          )}
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Main */}
        <div className="col-span-2 space-y-5">
          {/* Bio */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-3">About</h2>
              <p className="text-sm text-zinc-300 leading-relaxed">{investor.ai_bio}</p>
              {investor.thesis && (
                <div className="mt-4 p-3 rounded-lg bg-indigo-950/20 border border-indigo-900/30">
                  <p className="text-xs font-semibold text-indigo-300 mb-1 uppercase tracking-wider">
                    Investment Thesis
                  </p>
                  <p className="text-sm text-zinc-400 italic">"{investor.thesis}"</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="font-semibold text-white">AI Intelligence</h2>
              </div>
              <div className="space-y-3">
                {investor.ai_insights.map((insight, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-5 h-5 rounded-full bg-indigo-600/20 flex items-center justify-center shrink-0 mt-0.5">
                      <span className="text-xs text-indigo-400 font-bold">{i + 1}</span>
                    </div>
                    <p className="text-sm text-zinc-400">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Portfolio */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-4">Portfolio</h2>
              <div className="grid grid-cols-2 gap-3">
                {investor.portfolio.map((company) => (
                  <div
                    key={company.id}
                    className="flex items-center gap-3 p-3 rounded-lg border border-zinc-800/60 hover:border-zinc-700 transition-colors"
                  >
                    <Avatar size="sm" fallback={company.name.slice(0, 2)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 font-medium truncate">{company.name}</p>
                      <p className="text-xs text-zinc-600">{company.sector}</p>
                    </div>
                    <span
                      className={cn(
                        'text-xs px-1.5 py-0.5 rounded font-medium',
                        company.status === 'active'
                          ? 'bg-emerald-900/40 text-emerald-400'
                          : 'bg-zinc-800 text-zinc-500'
                      )}
                    >
                      {company.status}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Recent deals */}
          <Card>
            <CardContent className="p-5">
              <h2 className="font-semibold text-white mb-4">Recent Deals</h2>
              <div className="space-y-3">
                {SEED_DEALS.filter((d) =>
                  d.all_investors.some((i) => i.includes(investor.firm ?? investor.name))
                ).map((deal) => (
                  <Link
                    key={deal.id}
                    href={`/deals/${deal.id}`}
                    className="flex items-center gap-3 p-3 rounded-lg hover:bg-zinc-900 transition-colors"
                  >
                    <Avatar
                      src={deal.company_logo}
                      alt={deal.company_name}
                      size="sm"
                      fallback={deal.company_name.slice(0, 2)}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 truncate">{deal.company_name}</p>
                      <p className="text-xs text-zinc-600">
                        {deal.amount_raised_display} · {getDealTypeLabel(deal.deal_type)}
                      </p>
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
          {/* Quick stats */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-3">
                {[
                  { label: 'Deals', value: investor.deal_count, icon: TrendingUp },
                  {
                    label: 'Deployed',
                    value: investor.total_deployed ? formatCurrency(investor.total_deployed) : '—',
                    icon: DollarSign,
                  },
                  {
                    label: 'Check Range',
                    value:
                      investor.check_size_min && investor.check_size_max
                        ? `${formatCurrency(investor.check_size_min)}–${formatCurrency(investor.check_size_max)}`
                        : '—',
                    icon: Briefcase,
                  },
                ].map(({ label, value, icon: Icon }) => (
                  <div key={label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-zinc-600">
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </div>
                    <span className="text-sm font-semibold text-zinc-200">{value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Focus */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Focus</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-xs text-zinc-600 mb-1.5">Sectors</p>
                  <div className="flex flex-wrap gap-1.5">
                    {investor.focus_sectors.map((s) => (
                      <Badge key={s} size="sm" variant="outline">{s}</Badge>
                    ))}
                  </div>
                </div>
                <div className="mt-3">
                  <p className="text-xs text-zinc-600 mb-1.5">Stages</p>
                  <div className="flex flex-wrap gap-1.5">
                    {investor.focus_stages.map((s) => (
                      <Badge key={s} size="sm">{getDealTypeLabel(s)}</Badge>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Connect */}
          <Card>
            <CardContent className="p-4">
              <h3 className="text-sm font-semibold text-white mb-3">Connect</h3>
              <div className="space-y-2">
                <Button size="sm" className="w-full">
                  <UserPlus className="w-3.5 h-3.5" />
                  Request Intro
                </Button>
                <Button size="sm" variant="outline" className="w-full">
                  <MessageSquare className="w-3.5 h-3.5" />
                  Message
                </Button>
              </div>
              <p className="text-xs text-zinc-600 mt-2 text-center">
                Mutual connections make intros 3x more likely
              </p>
            </CardContent>
          </Card>

          {/* Co-investors */}
          {investor.co_investors.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="text-sm font-semibold text-white mb-3">Frequent Co-Investors</h3>
                <div className="space-y-2">
                  {investor.co_investors.map((name) => (
                    <div key={name} className="flex items-center gap-2">
                      <Avatar size="xs" fallback={name.slice(0, 2)} />
                      <p className="text-xs text-zinc-400">{name}</p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
