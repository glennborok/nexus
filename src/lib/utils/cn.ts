import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number): string {
  if (amount >= 1_000_000_000) {
    return `$${(amount / 1_000_000_000).toFixed(1)}B`
  }
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(0)}M`
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`
  }
  return `$${amount}`
}

export function timeAgo(date: string): string {
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d ago`
  return new Date(date).toLocaleDateString()
}

export function getDealTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    pre_seed: 'Pre-Seed',
    seed: 'Seed',
    series_a: 'Series A',
    series_b: 'Series B',
    series_c: 'Series C',
    series_d_plus: 'Series D+',
    bridge: 'Bridge',
    growth: 'Growth',
    ipo: 'IPO',
    acquisition: 'Acquisition',
    spac: 'SPAC',
  }
  return labels[type] ?? type
}

export function getSectorColor(sector: string): string {
  const colors: Record<string, string> = {
    'AI/ML': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    'Fintech': 'bg-green-500/20 text-green-300 border-green-500/30',
    'HealthTech': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    'SaaS': 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
    'Web3': 'bg-orange-500/20 text-orange-300 border-orange-500/30',
    'Consumer': 'bg-pink-500/20 text-pink-300 border-pink-500/30',
    'DevTools': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
    'Climate': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    'Security': 'bg-red-500/20 text-red-300 border-red-500/30',
  }
  return colors[sector] ?? 'bg-zinc-500/20 text-zinc-300 border-zinc-500/30'
}

export function getDealTypeBadgeColor(type: string): string {
  const colors: Record<string, string> = {
    pre_seed: 'bg-zinc-700 text-zinc-300',
    seed: 'bg-blue-900/60 text-blue-300',
    series_a: 'bg-indigo-900/60 text-indigo-300',
    series_b: 'bg-violet-900/60 text-violet-300',
    series_c: 'bg-purple-900/60 text-purple-300',
    series_d_plus: 'bg-fuchsia-900/60 text-fuchsia-300',
    bridge: 'bg-amber-900/60 text-amber-300',
    growth: 'bg-emerald-900/60 text-emerald-300',
    ipo: 'bg-yellow-900/60 text-yellow-300',
    acquisition: 'bg-orange-900/60 text-orange-300',
    spac: 'bg-red-900/60 text-red-300',
  }
  return colors[type] ?? 'bg-zinc-700 text-zinc-300'
}
