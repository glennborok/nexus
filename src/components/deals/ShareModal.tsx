'use client'

import { useState } from 'react'
import { X, Copy, Check, Share2 } from 'lucide-react'
import { cn, formatCurrency, getDealTypeLabel } from '@/lib/utils/cn'
import type { Deal } from '@/lib/types'

interface ShareModalProps {
  deal: Deal | Omit<Deal, 'reactions' | 'attribution'>
  onClose: () => void
}

export function ShareModal({ deal, onClose }: ShareModalProps) {
  const [copied, setCopied] = useState(false)

  const shareUrl = `${typeof window !== 'undefined' ? window.location.origin : 'https://nexus-five-brown-71.vercel.app'}/share/${deal.id}`

  async function handleCopy() {
    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleNativeShare() {
    if (navigator.share) {
      await navigator.share({
        title: `${deal.company_name} raised ${deal.amount_raised_display}`,
        text: deal.ai_summary,
        url: shareUrl,
      })
    } else {
      handleCopy()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4 sm:p-6">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-sm bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden shadow-2xl">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-zinc-800 text-zinc-500 hover:text-zinc-300 z-10 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Card Preview */}
        <div className="p-5 bg-gradient-to-br from-zinc-900 via-zinc-900 to-indigo-950/30">
          {/* Nexus branding */}
          <div className="flex items-center gap-1.5 mb-4">
            <div className="w-5 h-5 rounded bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="white">
                <path d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <span className="text-xs font-semibold text-zinc-400 tracking-wide">NEXUS</span>
            <span className="text-xs text-zinc-600">· Deal Intelligence</span>
          </div>

          {/* Company + amount */}
          <div className="mb-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-white leading-tight">{deal.company_name}</h2>
                <p className="text-sm text-zinc-500 mt-0.5">
                  {deal.sector} · {deal.geography}
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-2xl font-bold text-white">
                  {deal.amount_raised_display ?? formatCurrency(deal.amount_raised ?? 0)}
                </p>
                <span className="text-xs font-medium text-indigo-400 bg-indigo-900/40 px-2 py-0.5 rounded-md">
                  {getDealTypeLabel(deal.deal_type)}
                </span>
              </div>
            </div>
          </div>

          {/* AI Summary */}
          <p className="text-sm text-zinc-300 leading-relaxed mb-3 border-l-2 border-indigo-700/50 pl-3">
            {deal.ai_summary}
          </p>

          {/* Lead investors */}
          {deal.lead_investors.length > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-500">
              <span>Led by</span>
              <span className="text-zinc-200 font-medium">{deal.lead_investors.join(', ')}</span>
            </div>
          )}

          {/* Key insight */}
          {deal.ai_insights?.[0] && (
            <div className="mt-3 p-2.5 rounded-lg bg-zinc-800/60 border border-zinc-700/40">
              <p className="text-xs text-zinc-400 leading-relaxed">
                <span className="text-indigo-400 font-medium">Key insight: </span>
                {deal.ai_insights[0]}
              </p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="p-4 border-t border-zinc-800 space-y-2">
          <p className="text-xs text-zinc-600 text-center mb-3">Share this deal with your network</p>

          <button
            onClick={handleCopy}
            className={cn(
              'w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-all border',
              copied
                ? 'bg-emerald-900/30 border-emerald-700/50 text-emerald-400'
                : 'bg-zinc-800 border-zinc-700 text-zinc-200 hover:bg-zinc-700'
            )}
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Link copied!' : 'Copy link'}
          </button>

          <button
            onClick={handleNativeShare}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium bg-indigo-600 hover:bg-indigo-500 text-white transition-colors"
          >
            <Share2 className="w-4 h-4" />
            Share to Messages
          </button>
        </div>
      </div>
    </div>
  )
}
