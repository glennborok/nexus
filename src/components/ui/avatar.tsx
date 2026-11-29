import { cn } from '@/lib/utils/cn'

interface AvatarProps {
  src?: string
  alt?: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  fallback?: string
}

const sizeMap = {
  xs: 'w-6 h-6 text-xs',
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
}

export function Avatar({ src, alt, size = 'md', className, fallback }: AvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt ?? ''}
        className={cn(
          'rounded-full object-cover ring-2 ring-zinc-800',
          sizeMap[size],
          className
        )}
      />
    )
  }

  return (
    <div
      className={cn(
        'rounded-full bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-semibold text-white ring-2 ring-zinc-800',
        sizeMap[size],
        className
      )}
    >
      {fallback?.slice(0, 2).toUpperCase() ?? '?'}
    </div>
  )
}
