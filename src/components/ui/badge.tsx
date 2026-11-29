import { cn } from '@/lib/utils/cn'

interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'outline' | 'success' | 'warning' | 'danger'
  size?: 'sm' | 'md'
  className?: string
}

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full font-medium border',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-3 py-1 text-sm',
        variant === 'default' && 'bg-zinc-800 text-zinc-300 border-zinc-700',
        variant === 'outline' && 'bg-transparent text-zinc-400 border-zinc-700',
        variant === 'success' && 'bg-emerald-900/40 text-emerald-300 border-emerald-700/50',
        variant === 'warning' && 'bg-amber-900/40 text-amber-300 border-amber-700/50',
        variant === 'danger' && 'bg-red-900/40 text-red-300 border-red-700/50',
        className
      )}
    >
      {children}
    </span>
  )
}
