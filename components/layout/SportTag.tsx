import React from 'react'
import { cn } from '@/lib/utils'
import { Sport } from '@/types'

interface SportTagProps {
  sport: Sport
  className?: string
}

const SportTag: React.FC<SportTagProps> = ({ sport, className }) => {
  const sportConfig = {
    CRICKET: {
      emoji: ' cricket',
      color: 'bg-sport-cricket text-black',
    },
    FOOTBALL: {
      emoji: ' football',
      color: 'bg-sport-football text-black',
    },
    BASKETBALL: {
      emoji: ' basketball',
      color: 'bg-sport-basketball text-white',
    },
  }

  const config = sportConfig[sport]

  return (
    <span
      className={cn(
        'inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-display font-semibold',
        config.color,
        className
      )}
    >
      <span>{config.emoji}</span>
      <span>{sport}</span>
    </span>
  )
}

export { SportTag }
