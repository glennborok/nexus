import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight, Zap, Sparkles, Users, TrendingUp, ExternalLink } from 'lucide-react'
import { SEED_DEALS } from '@/lib/data/seed'
import { formatCurrency, getDealTypeLabel, getSectorColor, getDealTypeBadgeColor, cn } from '@/lib/utils/cn'

export const dynamic = 'force-dynamic'

interface Props {
  params: Promise<{ id: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const deal = SEED_DEALS.find((d) => d.id === id) ?? SEED_DEALS[0]
  const title = `${deal.company_name} raised ${deal.amount_raised_display} ${getDealTypeLabel(deal.deal_type)}`
  const description = deal.ai_summary

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      siteName: 'Nexus',
      type: 'article',
      images: [
        {
          url: `/api/og/${deal.id}`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  }
}

export default async function SharePage({ params }: Props) {
  const { id } = await params
  const deal = SEED_DEALS.find((d) => d.id === id) ?? SEED_DEALS[0]

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col">
      {/* Header */}
      <header className="border-b border-zinc-800/60 px-4 py-3 flex items-center justify-between">
        <Link href="/feed" className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
            <Zap className="w-3.5 h-3.5 text-white" />
          </div>
          <span className="font-bold text-white text-base tracking-tight">Nexus</span>
        </Link>
        <Link
          href="/feed"
          className="text-xs text-zinc-400 hover:text-zinc-200 transition-colors flex items-center gap-1"
        >
          View all deals
          <ArrowRight className="w-3 h-3" />
        </Link>
      </header>

      <main className="flex-1 max-w-lg mx-auto w-full px-4 py-8">
        {/* Deal card */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 overflow-hidden mb-6">
          {/* Top gradient bar */}
          <div className="h-1 bg-gradient-to-r from-indigo-600 via-purple-600 to-indigo-400" />

          <div className="p-5">
            {/* Company header */}
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h1 className="text-2xl font-bold text-white">{deal.company_name}</h1>
                <div className="flex items-center gap-2 mt-1">
                  <span
                    className={cn(
                      'text-xs px-2 py-0.5 rounded-full font-medium border',
                      getSectorColor(deal.sector)
                    )}
                  >
                    {deal.sector}
                  </span>
                  <span className="text-xs text-zinc-500">{deal.geography}</span>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-bold text-white">
                  {deal.amount_raised_display ?? formatCurrency(deal.amount_raised ?? 0)}
                </p>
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

            {/* Summary */}
            <p className="text-sm text-zinc-300 leading-relaxed mb-4 border-l-2 border-indigo-700/50 pl-3">
              {deal.ai_summary}
            </p>

            {/* Lead investors */}
            {deal.lead_investors.length > 0 && (
              <div className="flex items-center gap-2 mb-4 text-sm">
                <Users className="w-4 h-4 text-zinc-500 shrink-0" />
                <span className="text-zinc-500">Led by</span>
                <span className="text-zinc-200 font-medium">{deal.lead_investors.join(', ')}</span>
              </div>
            )}

            {/* AI insights */}
            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-1.5 text-xs text-indigo-400 font-medium mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                AI Analysis
              </div>
              {deal.ai_insights.slice(0, 2).map((insight, i) => (
                <div key={i} className="flex gap-2 text-xs text-zinc-400 leading-relaxed">
                  <span className="text-indigo-500 shrink-0 mt-0.5">→</span>
                  <span>{insight}</span>
                </div>
              ))}
            </div>

            {/* Why it matters */}
            {deal.ai_why_it_matters && (
              <div className="p-3 rounded-xl bg-indigo-950/30 border border-indigo-800/30">
                <p className="text-xs font-semibold text-indigo-300 mb-1">Why it matters</p>
                <p className="text-xs text-zinc-400 leading-relaxed">{deal.ai_why_it_matters}</p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-zinc-800 px-5 py-3 flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs text-zinc-600">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>
                {deal.views_count.toLocaleString()} views · {deal.comments_count} comments
              </span>
            </div>
            <Link
              href={`/deals/${deal.id}`}
              className="flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
            >
              Full analysis
              <ExternalLink className="w-3 h-3" />
            </Link>
          </div>
        </div>

        {/* Attribution — who shared this */}
        <div className="flex items-center gap-2 mb-4 px-1">
          <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center shrink-0">
            <Zap className="w-3 h-3 text-white" />
          </div>
          <p className="text-xs text-zinc-500">
            Shared via <span className="text-zinc-300 font-medium">Nexus</span>
          </p>
        </div>

        {/* Follow investor CTA */}
        {deal.lead_investors.length > 0 && (
          <div className="rounded-xl border border-indigo-800/40 bg-indigo-950/30 p-4 mb-4">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-zinc-200 mb-0.5">
                  Follow {deal.lead_investors[0]}
                </p>
                <p className="text-xs text-zinc-500">
                  Get notified when they lead their next round
                </p>
              </div>
              <Link
                href="/investors"
                className="shrink-0 text-xs font-semibold text-indigo-300 border border-indigo-600/40 rounded-lg px-3 py-1.5 hover:bg-indigo-600/20 transition-colors"
              >
                + Follow
              </Link>
            </div>
          </div>
        )}

        {/* Join CTA */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-5 text-center">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center mx-auto mb-3">
            <Zap className="w-5 h-5 text-white" />
          </div>
          <h2 className="text-base font-bold text-white mb-1">Get your daily deal briefing</h2>
          <p className="text-sm text-zinc-500 mb-4">
            Follow the investors you care about and get personalized briefings delivered to your phone.
          </p>
          <Link
            href="/feed"
            className="block w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold transition-colors"
          >
            Set up my briefing — It&apos;s free
          </Link>
          <p className="text-xs text-zinc-600 mt-2">AI-native · iMessage-ready · Built for investors</p>
        </div>
      </main>
    </div>
  )
}
