'use client'

export const dynamic = 'force-dynamic'

import { useState } from 'react'
import { useParams } from 'next/navigation'
import {
  ArrowLeft,
  Globe,
  Calendar,
  Users,
  DollarSign,
  Sparkles,
  MessageSquare,
  Share2,
  Bookmark,
  CheckCircle2,
  Plus,
  Eye,
  Flame,
  ChevronRight,
  Send,
  Bot,
} from 'lucide-react'
import Link from 'next/link'
import { Avatar } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  cn,
  formatCurrency,
  timeAgo,
  getDealTypeLabel,
  getDealTypeBadgeColor,
  getSectorColor,
} from '@/lib/utils/cn'
import { SEED_DEALS } from '@/lib/data/seed'

const ATTRIBUTION_ROLES = [
  { value: 'founder', label: 'Founder / Co-Founder' },
  { value: 'lead_investor', label: 'Lead Investor' },
  { value: 'co_investor', label: 'Co-Investor' },
  { value: 'advisor', label: 'Advisor' },
  { value: 'operator', label: 'Operator / Team Member' },
  { value: 'sourced', label: 'Sourced the Deal' },
]

const MOCK_COMMENTS = [
  {
    id: '1',
    user_name: 'Sarah Chen',
    user_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=sarah',
    user_title: 'GP @ a16z',
    content: 'This is a space we\'ve been watching carefully. The regulatory tailwinds from Basel IV are real and the team has the right background to navigate procurement cycles at tier-1 banks.',
    likes: 24,
    time: '2h ago',
  },
  {
    id: '2',
    user_name: 'Marcus Rivera',
    user_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=marcus',
    user_title: 'Staff Eng @ Scale AI',
    content: 'The technical moat here is in the training data quality. Compliance documentation is not in pre-training corpora — whoever builds the proprietary dataset wins.',
    likes: 18,
    time: '3h ago',
  },
  {
    id: '3',
    user_name: 'Jordan Kim',
    user_avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=jordan',
    user_title: 'Head of Risk @ JP Morgan (fmr.)',
    content: 'Having worked inside a tier-1 bank compliance function for 8 years — the status quo is 500-person teams doing this manually. The ROI story essentially sells itself to CFOs.',
    likes: 31,
    time: '4h ago',
  },
]

export default function DealDetailPage() {
  const params = useParams()
  const deal = SEED_DEALS.find((d) => d.id === params.id) ?? SEED_DEALS[0]
  const [comment, setComment] = useState('')
  const [aiQuestion, setAiQuestion] = useState('')
  const [aiAnswer, setAiAnswer] = useState('')
  const [aiLoading, setAiLoading] = useState(false)
  const [showAttributionModal, setShowAttributionModal] = useState(false)
  const [selectedRole, setSelectedRole] = useState('')

  async function askAI(question: string) {
    if (!question.trim()) return
    setAiLoading(true)
    setAiAnswer('')
    try {
      const response = await fetch('/api/agents/deal-insight', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dealId: deal.id, question }),
      })
      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) return
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        setAiAnswer((prev) => prev + decoder.decode(value))
      }
    } finally {
      setAiLoading(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      {/* Back */}
      <Link
        href="/feed"
        className="flex items-center gap-2 text-sm text-zinc-500 hover:text-zinc-300 mb-6 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to feed
      </Link>

      <div className="grid grid-cols-3 gap-6">
        {/* Main content */}
        <div className="col-span-2 space-y-5">
          {/* Deal header */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-start gap-4 mb-5">
                <Avatar
                  src={deal.company_logo}
                  alt={deal.company_name}
                  size="xl"
                  fallback={deal.company_name.slice(0, 2)}
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h1 className="text-2xl font-bold text-white">{deal.company_name}</h1>
                    <span
                      className={cn(
                        'text-sm px-2 py-0.5 rounded-md font-medium',
                        getDealTypeBadgeColor(deal.deal_type)
                      )}
                    >
                      {getDealTypeLabel(deal.deal_type)}
                    </span>
                  </div>
                  {deal.amount_raised && (
                    <div className="text-3xl font-bold text-white mb-2">
                      {deal.amount_raised_display ?? formatCurrency(deal.amount_raised)}
                      {deal.valuation_display && (
                        <span className="text-lg text-zinc-500 font-normal ml-2">
                          @ {deal.valuation_display}
                        </span>
                      )}
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-sm text-zinc-500">
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded-full font-medium border',
                        getSectorColor(deal.sector)
                      )}
                    >
                      {deal.sector}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {timeAgo(deal.announced_at)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {deal.views_count.toLocaleString()} views
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button className="p-2 rounded-lg border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
                    <Bookmark className="w-4 h-4" />
                  </button>
                  <button className="p-2 rounded-lg border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 transition-colors">
                    <Share2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Description */}
              <p className="text-zinc-300 leading-relaxed">{deal.description}</p>
            </CardContent>
          </Card>

          {/* AI Intelligence */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                <h2 className="font-semibold text-white">AI Intelligence</h2>
              </div>

              <p className="text-sm text-zinc-300 leading-relaxed mb-4">{deal.ai_summary}</p>

              {deal.ai_insights?.map((insight, i) => (
                <div
                  key={i}
                  className="flex gap-3 mb-3 pb-3 border-b border-zinc-800/60 last:border-0 last:mb-0 last:pb-0"
                >
                  <div className="w-5 h-5 rounded-full bg-indigo-600/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs text-indigo-400 font-bold">{i + 1}</span>
                  </div>
                  <p className="text-sm text-zinc-400">{insight}</p>
                </div>
              ))}

              {deal.ai_why_it_matters && (
                <div className="mt-4 p-3 rounded-lg bg-indigo-950/30 border border-indigo-800/30">
                  <p className="text-xs font-semibold text-indigo-300 mb-1 uppercase tracking-wider">
                    Why it matters
                  </p>
                  <p className="text-sm text-zinc-300">{deal.ai_why_it_matters}</p>
                </div>
              )}

              {/* Ask AI */}
              <div className="mt-5 pt-4 border-t border-zinc-800/60">
                <div className="flex items-center gap-2 mb-3">
                  <Bot className="w-4 h-4 text-indigo-400" />
                  <span className="text-sm font-medium text-zinc-300">Ask AI about this deal</span>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. What are the key risks? Who are the competitors?"
                    value={aiQuestion}
                    onChange={(e) => setAiQuestion(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && askAI(aiQuestion)}
                  />
                  <Button
                    onClick={() => askAI(aiQuestion)}
                    disabled={aiLoading || !aiQuestion}
                    size="md"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
                {(aiLoading || aiAnswer) && (
                  <div className="mt-3 p-3 rounded-lg bg-zinc-900 border border-zinc-800 text-sm text-zinc-300 leading-relaxed">
                    {aiLoading && !aiAnswer ? (
                      <div className="flex items-center gap-2 text-zinc-500">
                        <div className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
                        Analyzing...
                      </div>
                    ) : (
                      aiAnswer
                    )}
                  </div>
                )}
                <div className="flex gap-2 mt-2 flex-wrap">
                  {['What are the key risks?', 'Who are the main competitors?', 'What\'s the exit scenario?'].map((q) => (
                    <button
                      key={q}
                      onClick={() => { setAiQuestion(q); askAI(q) }}
                      className="text-xs px-2.5 py-1 rounded-full border border-zinc-800 text-zinc-500 hover:text-zinc-300 hover:border-zinc-700 transition-colors"
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-white flex items-center gap-2">
                  <MessageSquare className="w-4 h-4 text-zinc-500" />
                  Discussion
                  <span className="text-sm text-zinc-600 font-normal">({MOCK_COMMENTS.length})</span>
                </h2>
              </div>

              {/* Comment input */}
              <div className="flex gap-3 mb-5">
                <Avatar size="sm" fallback="YO" />
                <div className="flex-1 flex gap-2">
                  <Input
                    placeholder="Add your take — insider perspective welcomed"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <Button disabled={!comment}>
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              {/* Comments list */}
              <div className="space-y-5">
                {MOCK_COMMENTS.map((c) => (
                  <div key={c.id} className="flex gap-3">
                    <Avatar src={c.user_avatar} alt={c.user_name} size="sm" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium text-zinc-200">{c.user_name}</span>
                        <span className="text-xs text-zinc-600">{c.user_title}</span>
                        <span className="text-xs text-zinc-700">· {c.time}</span>
                      </div>
                      <p className="text-sm text-zinc-400 leading-relaxed">{c.content}</p>
                      <button className="mt-1.5 text-xs text-zinc-600 hover:text-zinc-400 transition-colors">
                        {c.likes} likes
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Attribution */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-sm text-white">Attribution</h3>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowAttributionModal(true)}
                >
                  <Plus className="w-3 h-3" />
                  Claim
                </Button>
              </div>
              <p className="text-xs text-zinc-600 mb-3">
                Were you involved in this deal? Claim attribution to build your track record.
              </p>

              {/* Existing attributions (placeholder) */}
              <div className="space-y-2">
                {deal.lead_investors.map((inv) => (
                  <div key={inv} className="flex items-center gap-2">
                    <Avatar size="xs" fallback={inv.slice(0, 2)} />
                    <div>
                      <p className="text-xs text-zinc-300">{inv}</p>
                      <p className="text-xs text-zinc-600">Lead Investor</p>
                    </div>
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 ml-auto" />
                  </div>
                ))}
              </div>

              {/* Claim modal */}
              {showAttributionModal && (
                <div className="mt-4 pt-4 border-t border-zinc-800/60">
                  <p className="text-xs font-medium text-zinc-300 mb-2">Your role in this deal:</p>
                  <div className="space-y-1">
                    {ATTRIBUTION_ROLES.map((role) => (
                      <button
                        key={role.value}
                        onClick={() => setSelectedRole(role.value)}
                        className={cn(
                          'w-full text-left text-xs px-3 py-2 rounded-lg transition-colors',
                          selectedRole === role.value
                            ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-600/30'
                            : 'text-zinc-500 hover:text-zinc-300 hover:bg-zinc-800'
                        )}
                      >
                        {role.label}
                      </button>
                    ))}
                  </div>
                  {selectedRole && (
                    <Button size="sm" className="w-full mt-3">
                      Claim Attribution
                      <ChevronRight className="w-3 h-3" />
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Deal details */}
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-sm text-white mb-3">Deal Details</h3>
              <dl className="space-y-2.5">
                {[
                  { label: 'Round', value: getDealTypeLabel(deal.deal_type) },
                  { label: 'Amount', value: deal.amount_raised_display },
                  { label: 'Valuation', value: deal.valuation_display },
                  { label: 'Sector', value: deal.sector },
                  { label: 'Geography', value: deal.geography },
                  { label: 'Status', value: deal.status },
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
              <h3 className="font-semibold text-sm text-white mb-3">Investors</h3>
              <div className="space-y-2">
                {deal.all_investors.map((inv, i) => (
                  <div key={inv} className="flex items-center gap-2">
                    <Avatar size="xs" fallback={inv.slice(0, 2)} />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-zinc-300 truncate">{inv}</p>
                      <p className="text-xs text-zinc-600">
                        {i === 0 ? 'Lead' : 'Co-Investor'}
                      </p>
                    </div>
                    <Link href="/investors/1" className="text-xs text-indigo-400 hover:text-indigo-300">
                      View →
                    </Link>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          {deal.tags.length > 0 && (
            <Card>
              <CardContent className="p-4">
                <h3 className="font-semibold text-sm text-white mb-3">Tags</h3>
                <div className="flex flex-wrap gap-1.5">
                  {deal.tags.map((tag) => (
                    <Badge key={tag} variant="outline">#{tag}</Badge>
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
