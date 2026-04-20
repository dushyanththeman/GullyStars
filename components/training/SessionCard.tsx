'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { MapPin, Calendar } from 'lucide-react'
import { RSVPResponse } from '@prisma/client'

interface SessionCardProps {
  session: {
    id: string
    title: string
    date: string
    time: string
    location: string
    notes?: string | null
    team: {
      id: string
      name: string
      sport: string
    }
    _count?: {
      going: number
      maybe: number
      notGoing: number
      total: number
    }
  }
  showTeamName?: boolean
  currentResponse?: RSVPResponse | null
  onClick?: () => void
}

const responseColors: Record<string, string> = {
  GOING: '#AAFF00',
  MAYBE: '#FF6B00',
  NOT_GOING: '#EF4444',
}

export default function SessionCard({ 
  session, 
  showTeamName = false, 
  currentResponse,
  onClick 
}: SessionCardProps) {
  const formatDate = (dateString: string, timeString: string) => {
    const date = new Date(dateString)
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    }
    const dateStr = date.toLocaleDateString('en-US', options)
    return `${dateStr} · ${timeString}`
  }

  return (
    <motion.div
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4 cursor-pointer hover:border-[#AAFF00]/30 transition-colors"
    >
      {/* Header */}
      <div className="flex justify-between items-start mb-3">
        <div className="flex-1">
          <h3 className="font-semibold text-text-primary text-lg mb-1">
            {session.title}
          </h3>
          {showTeamName && (
            <p className="text-[#888] text-sm mb-2">{session.team.name}</p>
          )}
        </div>
        
        {/* Response Status Pill */}
        {currentResponse && (
          <span
            className="px-2 py-1 rounded-full text-xs font-semibold text-black"
            style={{ background: responseColors[currentResponse] }}
          >
            {currentResponse === 'GOING' ? 'Going' :
             currentResponse === 'MAYBE' ? 'Maybe' : 'Out'}
          </span>
        )}
      </div>

      {/* Date and Time */}
      <div className="flex items-center gap-2 text-[#888] text-sm mb-2">
        <Calendar className="w-4 h-4" />
        <span>{formatDate(session.date, session.time)}</span>
      </div>

      {/* Location */}
      <div className="flex items-center gap-2 text-[#888] text-sm mb-3">
        <MapPin className="w-4 h-4" />
        <span>{session.location}</span>
      </div>

      {/* Notes */}
      {session.notes && (
        <p className="text-[#888] text-sm mb-3">{session.notes}</p>
      )}

      {/* Attendance Count */}
      {session._count && (
        <div className="flex items-center gap-3 text-xs">
          <span className="text-[#AAFF00]">
            {session._count.going} Going
          </span>
          <span className="text-[#FF6B00]">
            {session._count.maybe} Maybe
          </span>
          <span className="text-[#EF4444]">
            {session._count.notGoing} Out
          </span>
        </div>
      )}
    </motion.div>
  )
}
