'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { Badge } from '@/components/ui/Badge'
import { Sport } from '@/types'

interface FixtureCardProps {
  match: {
    id: string
    team_a: {
      id: string
      name: string
    }
    team_b: {
      id: string
      name: string
    }
    date: string
    venue: string
    score_a?: number | null
    score_b?: number | null
    status: 'SCHEDULED' | 'LIVE' | 'COMPLETED'
    sport: Sport
  }
  onClick?: () => void
}

const sportColors: Record<Sport, string> = {
  CRICKET: '#AAFF00',
  FOOTBALL: '#FF6B00',
  BASKETBALL: '#8B5CF6',
}

const statusColors: Record<string, string> = {
  SCHEDULED: '#888888',
  LIVE: '#10B981',
  COMPLETED: '#AAFF00',
}

export default function FixtureCard({ match, onClick }: FixtureCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const renderScore = () => {
    if (match.status === 'SCHEDULED') {
      return <span className="text-[#888]">vs</span>
    }
    
    return (
      <span className="font-display">
        {match.score_a || 0} - {match.score_b || 0}
      </span>
    )
  }

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-3 cursor-pointer hover:border-[#AAFF00]/30 transition-colors"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-2">
        <Badge sport={match.sport} size="sm" />
        <span 
          className="text-xs font-medium px-2 py-1 rounded-full"
          style={{ 
            background: `${statusColors[match.status]}20`,
            color: statusColors[match.status]
          }}
        >
          {match.status}
        </span>
      </div>

      {/* Teams and Score */}
      <div className="flex items-center justify-between mb-2">
        {/* Team A */}
        <div className="flex-1 text-right">
          <span className="text-text-primary text-sm font-medium">
            {match.team_a.name}
          </span>
          {match.status === 'COMPLETED' && (
            <span className="ml-2 font-display text-lg">
              {match.score_a || 0}
            </span>
          )}
        </div>

        {/* Center */}
        <div className="flex-1 text-center">
          {renderScore()}
        </div>

        {/* Team B */}
        <div className="flex-1">
          <span className="text-text-primary text-sm font-medium">
            {match.team_b.name}
          </span>
          {match.status === 'COMPLETED' && (
            <span className="ml-2 font-display text-lg">
              {match.score_b || 0}
            </span>
          )}
        </div>
      </div>

      {/* Date and Venue */}
      <div className="flex items-center justify-between text-[#888] text-xs">
        <span>{formatDate(match.date)}</span>
        <span>{match.venue}</span>
      </div>
    </motion.div>
  )
}
