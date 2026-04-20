'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { Users, Lock, Crown } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sport } from '@/types'

interface TeamHeaderProps {
  team: {
    id: string
    name: string
    sport: Sport
    city: string
    logo_url?: string | null
    captain_id: string
    visibility: 'PUBLIC' | 'INVITE_ONLY'
    _count?: {
      memberships: number
    }
  }
  isMember: boolean
  isFollowing: boolean
  onJoin?: () => void
  onFollow?: () => void
  currentUserId?: string
}

const sportColors: Record<Sport, string> = {
  CRICKET: '#AAFF00',
  FOOTBALL: '#FF6B00',
  BASKETBALL: '#8B5CF6',
}

export default function TeamHeader({
  team,
  isMember,
  isFollowing,
  onJoin,
  onFollow,
  currentUserId,
}: TeamHeaderProps) {
  const isCaptain = currentUserId === team.captain_id
  const sportColor = sportColors[team.sport]

  return (
    <div className="relative">
      {/* Banner */}
      <div
        className="h-32 relative"
        style={{ background: `linear-gradient(135deg, ${sportColor}22, #0A0A0A)` }}
      />

      {/* Team Info */}
      <div className="px-4 -mt-12 relative z-10">
        <div className="flex items-end justify-between mb-4">
          <div className="flex items-center gap-4">
            <Avatar
              src={team.logo_url}
              name={team.name}
              size="xl"
              sport={team.sport}
            />
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="font-display text-2xl text-text-primary">{team.name}</h1>
                {team.visibility === 'INVITE_ONLY' && (
                  <Lock className="w-4 h-4 text-text-secondary" />
                )}
              </div>
              <div className="flex items-center gap-2 mb-1">
                <Badge sport={team.sport} size="sm" />
                <span className="text-text-secondary text-sm">{team.city}</span>
              </div>
              <p className="text-text-secondary text-sm">
                {team._count?.memberships || 0} members
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {!isCaptain && (
              <>
                {!isMember && (
                  <Button
                    onClick={onJoin}
                    variant="primary"
                    size="sm"
                    className="min-h-[44px]"
                  >
                    Join Team
                  </Button>
                )}
                <Button
                  onClick={onFollow}
                  variant={isFollowing ? "ghost" : "secondary"}
                  size="sm"
                  className="min-h-[44px]"
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </Button>
              </>
            )}
            
            {isCaptain && (
              <div className="flex items-center gap-2 px-3 py-2 bg-[#AAFF00]/20 rounded-lg">
                <Crown className="w-4 h-4 text-[#AAFF00]" />
                <span className="text-[#AAFF00] text-sm font-semibold">CAPTAIN</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
