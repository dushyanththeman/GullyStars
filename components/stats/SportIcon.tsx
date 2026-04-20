import React from 'react'
import { cn } from '@/lib/utils'
import { Sport } from '@/types'

interface SportIconProps {
  sport: Sport
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

const SportIcon: React.FC<SportIconProps> = ({ sport, size = 'md', className }) => {
  const sportConfig = {
    CRICKET: {
      emoji: ' cricket',
      color: 'bg-sport-cricket',
    },
    FOOTBALL: {
      emoji: ' football',
      color: 'bg-sport-football',
    },
    BASKETBALL: {
      emoji: ' basketball',
      color: 'bg-sport-basketball',
    },
  }

  const sizes = {
    sm: 'w-8 h-8 text-sm',
    md: 'w-10 h-10 text-base',
    lg: 'w-12 h-12 text-lg',
  }

  const config = sportConfig[sport]

  return (
    <div
      className={cn(
        'rounded-full flex items-center justify-center text-white',
        sizes[size],
        config.color,
        className
      )}
    >
      <span>{config.emoji}</span>
    </div>
  )
}

export { SportIcon }
