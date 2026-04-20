'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { Crown } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { useRouter } from 'next/navigation'

interface RosterCardProps {
  membership: {
    id: string
    user: {
      id: string
      name: string
      avatar_url?: string | null
      role: 'PLAYER' | 'CAPTAIN' | 'ORGANISER' | 'FAN'
    }
    status: 'PENDING' | 'APPROVED' | 'REJECTED'
    joined_at?: string | null
  }
  topStat?: {
    value: number
    label: string
  }
  isCaptain?: boolean
}

const roleColors: Record<string, string> = {
  CAPTAIN: '#AAFF00',
  ORGANISER: '#8B5CF6',
  PLAYER: '#FF6B00',
  FAN: '#888888',
}

export default function RosterCard({ membership, topStat, isCaptain }: RosterCardProps) {
  const router = useRouter()
  const { user } = membership
  const roleColor = roleColors[user.role] || '#888888'

  const handleClick = () => {
    router.push(`/profile/${user.id}`)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileTap={{ scale: 0.98 }}
      onClick={handleClick}
      className="flex items-center gap-3 p-3 bg-[#141414] border border-[#2A2A2A] rounded-xl cursor-pointer hover:border-[#AAFF00]/30 transition-colors"
      style={{ minHeight: '64px' }}
    >
      {/* Avatar */}
      <Avatar
        src={user.avatar_url}
        name={user.name}
        size="md"
      />

      {/* Name and Role */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-semibold text-text-primary text-sm truncate">
            {user.name}
          </h3>
          {isCaptain && (
            <Crown className="w-3 h-3 text-[#AAFF00]" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span
            className="px-2 py-0.5 rounded-full text-xs font-semibold text-black"
            style={{ background: roleColor }}
          >
            {user.role}
          </span>
          {membership.status === 'PENDING' && (
            <span className="text-[#FF6B00] text-xs">Pending</span>
          )}
        </div>
      </div>

      {/* Top Stat */}
      {topStat && (
        <div className="text-right">
          <p className="font-display text-xl text-text-primary">
            {topStat.value}
          </p>
          <p className="text-[#888] text-xs uppercase tracking-wider">
            {topStat.label}
          </p>
        </div>
      )}
    </motion.div>
  )
}
