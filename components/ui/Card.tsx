import React from 'react'
import { cn } from '@/lib/utils'

interface CardProps {
  children: React.ReactNode
  className?: string
  accent?: 'cricket' | 'football' | 'basketball'
  onClick?: () => void
}

const Card: React.FC<CardProps> = ({
  children,
  className,
  accent,
  onClick,
}) => {
  const accentColors = {
    cricket: 'border-l-sport-cricket',
    football: 'border-l-sport-football',
    basketball: 'border-l-sport-basketball',
  }

  return (
    <div
      className={cn(
        'bg-surface border border-border rounded-lg p-4 transition-all duration-200',
        accent && accentColors[accent],
        onClick && 'cursor-pointer hover:bg-surface-2',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )
}

export { Card }
