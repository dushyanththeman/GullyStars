'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { EmptyState } from '@/components/ui/EmptyState'
import { Trophy } from 'lucide-react'

interface Match {
  id: string
  team_a_id: string
  team_b_id: string
  round?: number
  team_a: {
    id: string
    name: string
  }
  team_b: {
    id: string
    name: string
  }
  score_a?: number | null
  score_b?: number | null
  status: 'SCHEDULED' | 'LIVE' | 'COMPLETED'
}

interface Team {
  id: string
  name: string
}

interface BracketViewProps {
  matches: Match[]
  teams: Team[]
}

export default function BracketView({ matches, teams }: BracketViewProps) {
  // Group matches by round (if round field exists, otherwise infer)
  const matchesByRound = React.useMemo(() => {
    const rounds: { [key: number]: Match[] } = {}
    
    matches.forEach((match, index) => {
      const round = match.round || Math.floor(Math.log2(index + 1)) + 1
      if (!rounds[round]) {
        rounds[round] = []
      }
      rounds[round].push(match)
    })

    return rounds
  }, [matches])

  const roundNumbers = Object.keys(matchesByRound)
    .map(Number)
    .sort((a, b) => a - b)

  if (matches.length === 0) {
    return (
      <EmptyState
        icon={Trophy}
        title="No bracket yet"
        subtitle="Bracket will appear once matches are scheduled"
      />
    )
  }

  return (
    <div className="overflow-x-auto pb-4">
      <div className="flex gap-6 min-w-max px-4">
        {roundNumbers.map((roundNumber, roundIndex) => (
          <motion.div
            key={roundNumber}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: roundIndex * 0.1 }}
            className="flex-shrink-0"
          >
            {/* Round Header */}
            <div className="text-center mb-4">
              <h3 className="font-display text-lg text-text-primary mb-1">
                Round {roundNumber}
              </h3>
              <p className="text-[#888] text-xs">
                {matchesByRound[roundNumber].length} matches
              </p>
            </div>

            {/* Matches in this round */}
            <div className="space-y-4">
              {matchesByRound[roundNumber].map((match, matchIndex) => (
                <motion.div
                  key={match.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: roundIndex * 0.1 + matchIndex * 0.05 }}
                  className="relative"
                >
                  {/* Match Node */}
                  <div className="bg-[#141414] border border-[#2A2A2A] rounded-lg p-3 min-w-[200px]">
                    {/* Team A */}
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-text-primary text-sm truncate">
                        {match.team_a.name}
                      </span>
                      {match.status === 'COMPLETED' && (
                        <span className="font-display text-sm">
                          {match.score_a || 0}
                        </span>
                      )}
                    </div>

                    {/* Team B */}
                    <div className="flex items-center justify-between">
                      <span className="text-text-primary text-sm truncate">
                        {match.team_b.name}
                      </span>
                      {match.status === 'COMPLETED' && (
                        <span className="font-display text-sm">
                          {match.score_b || 0}
                        </span>
                      )}
                    </div>

                    {/* Status */}
                    {match.status === 'SCHEDULED' && (
                      <div className="text-center mt-2 text-[#888] text-xs">
                        Scheduled
                      </div>
                    )}
                    {match.status === 'LIVE' && (
                      <div className="text-center mt-2">
                        <div className="flex items-center justify-center gap-1">
                          <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                          <span className="text-green-500 text-xs">LIVE</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Connector Line (to next round) */}
                  {roundIndex < roundNumbers.length - 1 && (
                    <div className="absolute top-1/2 -right-6 w-6 h-0.5 bg-[#2A2A2A]" />
                  )}
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
