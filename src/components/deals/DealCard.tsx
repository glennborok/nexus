'use client'

import { useState } from 'react'
import Link from 'next/link'
import {
  MessageSquare,
  Eye,
  Bookmark,
  Share2,
  Flame,
  ChevronRight,
  Sparkles,
  Users,
  UserPlus,
  Check,
} from 'lucide-react'
import { Card, CardContent, CardFooter } from '@/components/ui/card'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { ShareModal } from '@/components/deals/ShareModal'
import { useFollows } from '@/hooks/useFollows'
import {
  cn,
  formatCurrency,
  timeAgo,
  getDealTypeLabel,
  getDealTypeBadgeColor,
  getSectorColor,
} from '@/lib/utils/cn'
import type { Deal } from '@/lib/types'

const REACTIONS = ['🔥', '💡', '📈', '🤔', '👀']

interface DealCardProps {
  deal: Deal | Omit<Deal, 'reactions' | 'attribution'>
  compact?: boolean
}

export function DealCard({ deal, compact }: DealCardProps) {
  const [showInsights, setShowInsights] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showShare, setShowShare] = useState(false)
  const [localReactions, setLocalReactions] = useState<Record<string, number>>({
    '🔥': Math.floor(Math.random() * 20),
    '💡': Math.floor(Math.random() * 15),
    '📈': Math.floor(Math.random() * 10),
  })

  const { getFollowedInvestors, follow, isFollowing } = useFollows()
  const followedInDeal = getFollowedInvestors([...deal.lead_investors, ...deal.all_investors])

  function handleReact(emoji: string) {
    setLocalReactions((prev) => ({
      ...prev,
      [emoji]: (prev[emoji] ?? 0) + 1,
    }))
  }

  return (
    <>
      {showShare && <ShareModal deal={deal} onClose={() => setShowShare(false)} />}

      <Card hover className="animate-slide-up">
        <CardContent className="p-5">
          {/* Social graph callout */}
          {followedInDeal.length > 0 && (
            <div className="flex items-center gap-1.5 mb-3 px-2.5 py-1.5 rounded-lg bg-indigo-950/40 border border-indigo-800/30">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" />
              <p className="text-xs text-indigo-300">
                <span className="font-medium">{followedInDeal[0]}</span>
                {followedInDeal.length > 1 && ` +${followedInDeal.length - 1} more you follow`}
                {' '}
                <span className="text-indigo-500">
                  {deal.lead_investors.some((inv) => followedInDeal.includes(inv))
                    ? 'led'
                    : 'participated in'}{' '}
                  this round
                </span>
              </p>
            </div>
          )}

          {/* Header */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3">
              <div className="relative">
                <Avatar
                  src={deal.company_logo}
                  alt={deal.company_name}
                  size="lg"
                  fallback={deal.company_name.slice(0, 2)}
                  className="ring-zinc-700"
                />
                {deal.trending_score > 85 && (
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-orange-500 flex items-center justify-center">
                    <Flame className="w-3 h-3 text-white" />
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-semibold text-zinc-100 text-base">{deal.company_name}</h3>
                  {deal.status === 'announced' && (
                    <span className="text-[10px] bg-emerald-900/40 text-emerald-400 border border-emerald-700/30 px-1.5 py-0.5 rounded-full font-medium">
                      NEW
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                  {deal.amount_raised && (
                    <span className="text-lg font-bold text-white">
                      {deal.amount_raised_display ?? formatCurrency(deal.amount_raised)}
                    </span>
                  )}
                  <span
                    className={cn(
                      'text-xs px-2 py-0.5 rounded-md font-medium',
                      getDealTypeBadgeColor(deal.deal_type)
                    )}
                  >
                    {getDealTypeLabel(deal.deal_type)}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span
                className={cn(
                  'text-xs px-2 py-0.5 rounded-full font-medium border',
                  getSectorColor(deal.sector)
                )}
              >
                {deal.sector}
              </span>
              <span className="text-xs text-zinc-600">{timeAgo(deal.announced_at)}</span>
            </div>
          </div>

          {/* AI Summary */}
          <p className="text-sm text-zinc-300 leading-relaxed mb-3">{deal.ai_summary}</p>

          {/* Lead investors with follow buttons */}
          {deal.lead_investors.length > 0 && (
            <div className="flex items-center gap-2 mb-3 flex-wrap">
              <Users className="w-3.5 h-3.5 text-zinc-600 shrink-0" />
              <div className="flex items-center gap-1.5 flex-wrap">
                {deal.lead_investors.map((inv) => (
                  <div key={inv} className="flex items-center gap-1">
                    <span className="text-xs text-indigo-300 hover:text-indigo-200 cursor-pointer transition-colors">
                      {inv}
                    </span>
                    {!isFollowing(inv) ? (
                      <button
                        onClick={() => follow(inv)}
                        className="text-[10px] text-zinc-600 hover:text-indigo-400 transition-colors flex items-center gap-0.5"
                      >
                        <UserPlus className="w-2.5 h-2.5" />
                        <span>Follow</span>
                      </button>
                    ) : (
                      <span className="text-[10px] text-indigo-500 flex items-center gap-0.5">
                        <Check className="w-2.5 h-2.5" />
                        <span>Following</span>
                      </span>
                    )}
                  </div>
                ))}
                {deal.all_investors.length > deal.lead_investors.length && (
                  <span className="text-xs text-zinc-600">
                    +{deal.all_investors.length - deal.lead_investors.length} more
                  </span>
                )}
              </div>
            </div>
          )}

          {/* AI Insights expandable */}
          {!compact && deal.ai_insights && deal.ai_insights.length > 0 && (
            <div>
              <button
                onClick={() => setShowInsights(!showInsights)}
                className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors mb-2"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{showInsights ? 'Hide' : 'Show'} AI insights</span>
                <ChevronRight
                  className={cn('w-3 h-3 transition-transform', showInsights && 'rotate-90')}
                />
              </button>

              {showInsights && (
                <div className="space-y-2 mb-3 pl-5 border-l-2 border-indigo-800/50">
                  {deal.ai_insights.map((insight, i) => (
                    <p key={i} className="text-xs text-zinc-400 leading-relaxed">
                      {insight}
                    </p>
                  ))}
                  {deal.ai_why_it_matters && (
                    <div className="mt-2 p-2.5 rounded-lg bg-indigo-950/30 border border-indigo-800/30">
                      <p className="text-xs font-medium text-indigo-300 mb-1">Why it matters</p>
                      <p className="text-xs text-zinc-400">{deal.ai_why_it_matters}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Tags */}
          {deal.tags && deal.tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-1">
              {deal.tags.map((tag) => (
                <span
                  key={tag}
                  className="text-xs text-zinc-600 hover:text-zinc-400 cursor-pointer transition-colors"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </CardContent>

        <CardFooter className="flex items-center justify-between gap-3">
          {/* Reactions */}
          <div className="flex items-center gap-1">
            {REACTIONS.slice(0, 3).map((emoji) => (
              <button
                key={emoji}
                onClick={() => handleReact(emoji)}
                className="flex items-center gap-1 px-2 py-1 rounded-md hover:bg-zinc-800 transition-colors text-xs text-zinc-400 hover:text-zinc-200"
              >
                <span>{emoji}</span>
                {localReactions[emoji] ? (
                  <span className="text-zinc-600">{localReactions[emoji]}</span>
                ) : null}
              </button>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors text-xs">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{deal.comments_count}</span>
            </button>
            <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 transition-colors text-xs">
              <Eye className="w-3.5 h-3.5" />
              <span>{deal.views_count.toLocaleString()}</span>
            </button>
            <button
              onClick={() => setSaved(!saved)}
              className={cn(
                'p-1.5 rounded-lg hover:bg-zinc-800 transition-colors',
                saved ? 'text-indigo-400' : 'text-zinc-500 hover:text-zinc-300'
              )}
            >
              <Bookmark className={cn('w-3.5 h-3.5', saved && 'fill-current')} />
            </button>
            <button
              onClick={() => setShowShare(true)}
              className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-500 hover:text-indigo-400 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
            </button>
            <Link href={`/deals/${deal.id}`}>
              <Button size="sm" variant="outline" className="ml-1">
                View
                <ChevronRight className="w-3 h-3" />
              </Button>
            </Link>
          </div>
        </CardFooter>
      </Card>
    </>
  )
}
