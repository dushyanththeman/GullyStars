'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Sport } from '@/types'

interface ScoreCardProps {
  match: {
    id: string
    team_a: {
      id: string
      name: string
      logo_url?: string | null
      sport: Sport
    }
    team_b: {
      id: string
      name: string
      logo_url?: string | null
      sport: Sport
    }
    score_a?: number | null
    score_b?: number | null
    status: 'SCHEDULED' | 'LIVE' | 'COMPLETED'
    date: string
    venue: string
    sport: Sport
    tournament?: {
      id: string
      name: string
    } | null
  }
  onClick?: () => void
}

const sportColors: Record<Sport, string> = {
  CRICKET: '#AAFF00',
  FOOTBALL: '#FF6B00',
  BASKETBALL: '#8B5CF6',
}

export default function ScoreCard({ match, onClick }: ScoreCardProps) {
  const sportColor = sportColors[match.sport]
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
      return (
        <div className="text-center">
          <p className="font-display text-2xl" style={{ color: sportColor }}>
            VS
          </p>
        </div>
      )
    }

    if (match.status === 'LIVE') {
      return (
        <div className="text-center">
          <div className="flex items-center justify-center gap-2 mb-1">
            <motion.div
              className="w-2 h-2 rounded-full bg-green-500"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
            />
            <span className="text-green-500 text-sm font-semibold">LIVE</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-display text-4xl text-text-primary">
              {match.score_a || 0}
            </span>
            <span className="text-text-secondary">-</span>
            <span className="font-display text-4xl text-text-primary">
              {match.score_b || 0}
            </span>
          </div>
        </div>
      )
    }

    return (
      <div className="flex items-center gap-4">
        <span className="font-display text-5xl text-text-primary">
          {match.score_a || 0}
        </span>
        <span className="text-text-secondary">-</span>
        <span className="font-display text-5xl text-text-primary">
          {match.score_b || 0}
        </span>
      </div>
    )
  }

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4 cursor-pointer hover:border-[#AAFF00]/30 transition-colors"
    >
      {/* Sport Badge */}
      <div className="flex justify-end mb-2">
        <Badge sport={match.sport} size="sm" />
      </div>

      {/* Teams and Score */}
      <div className="flex items-center justify-between mb-3">
        {/* Team A */}
        <div className="flex items-center gap-2 flex-1">
          <Avatar
            src={match.team_a.logo_url}
            name={match.team_a.name}
            size="sm"
            sport={match.team_a.sport}
          />
          <span className="text-text-primary text-sm font-medium truncate">
            {match.team_a.name}
          </span>
        </div>

        {/* Score */}
        <div className="flex-1 flex justify-center">
          {renderScore()}
        </div>

        {/* Team B */}
        <div className="flex items-center gap-2 flex-1 justify-end">
          <span className="text-text-primary text-sm font-medium truncate text-right">
            {match.team_b.name}
          </span>
          <Avatar
            src={match.team_b.logo_url}
            name={match.team_b.name}
            size="sm"
            sport={match.team_b.sport}
          />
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
