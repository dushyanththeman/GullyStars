import React from 'react'
import { cn } from '@/lib/utils'
import { Sport } from '@/types'

interface BadgeProps {
  sport?: Sport
  label?: string
  size?: 'sm' | 'md'
  className?: string
}

const Badge: React.FC<BadgeProps> = ({
  sport,
  label,
  size = 'md',
  className,
}) => {
  const sportColors = {
    CRICKET: 'bg-sport-cricket text-black',
    FOOTBALL: 'bg-sport-football text-black',
    BASKETBALL: 'bg-sport-basketball text-white',
  }

  const sizes = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-1 text-sm',
  }

  const badgeContent = label || sport
  const badgeColor = sport && sportColors[sport]

  return (
    <span
      className={cn(
        'inline-block font-display font-semibold rounded-full uppercase',
        sizes[size],
        badgeColor,
        !badgeColor && 'bg-surface-2 text-text-primary',
        className
      )}
    >
      {badgeContent}
    </span>
  )
}

export { Badge }
