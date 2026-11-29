import { cn } from '@/lib/utils/cn'
import { forwardRef } from 'react'

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ children, variant = 'primary', size = 'md', className, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex items-center justify-center rounded-lg font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed',
          size === 'sm' && 'px-3 py-1.5 text-sm gap-1.5',
          size === 'md' && 'px-4 py-2 text-sm gap-2',
          size === 'lg' && 'px-6 py-3 text-base gap-2',
          variant === 'primary' &&
            'bg-indigo-600 hover:bg-indigo-500 text-white shadow-sm shadow-indigo-500/20',
          variant === 'secondary' &&
            'bg-zinc-800 hover:bg-zinc-700 text-zinc-100 border border-zinc-700',
          variant === 'ghost' && 'hover:bg-zinc-800 text-zinc-400 hover:text-zinc-100',
          variant === 'outline' &&
            'border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white bg-transparent',
          variant === 'danger' &&
            'bg-red-900/40 hover:bg-red-900/60 text-red-300 border border-red-800/50',
          className
        )}
        {...props}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
