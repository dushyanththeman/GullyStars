import React from 'react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { Sport } from '@/types'

interface AvatarProps {
  src?: string | null
  name: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
  sport?: Sport
}

const Avatar: React.FC<AvatarProps> = ({
  src,
  name,
  size = 'md',
  className,
  sport,
}) => {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-12 h-12 text-base',
    xl: 'w-16 h-16 text-lg',
  }

  const sportColors = {
    CRICKET: 'bg-sport-cricket',
    FOOTBALL: 'bg-sport-football',
    BASKETBALL: 'bg-sport-basketball',
  }

  const initials = name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const backgroundColor = sport && sportColors[sport] || 'bg-surface-2'

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={cn(
        'rounded-full flex items-center justify-center font-semibold text-white overflow-hidden',
        sizes[size],
        backgroundColor,
        className
      )}
    >
      {src ? (
        <img
          src={src}
          alt={name}
          className="w-full h-full object-cover"
        />
      ) : (
        <span>{initials}</span>
      )}
    </motion.div>
  )
}

export { Avatar }
