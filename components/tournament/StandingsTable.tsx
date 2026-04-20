'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { Avatar } from '@/components/ui/Avatar'

interface Standing {
  id: string
  points: number
  played: number
  won: number
  drawn: number
  lost: number
  goal_difference: number
  team: {
    id: string
    name: string
    logo_url?: string | null
    sport: string
  }
}

interface StandingsTableProps {
  standings: Standing[]
}

export default function StandingsTable({ standings }: StandingsTableProps) {
  if (standings.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-text-secondary">No standings data available</p>
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        {/* Header */}
        <thead>
          <tr className="border-b border-[#2A2A2A]">
            <th className="text-left py-2 px-2 text-[#888] text-xs uppercase tracking-widest font-medium">
              Pos
            </th>
            <th className="text-left py-2 px-2 text-[#888] text-xs uppercase tracking-widest font-medium">
              Team
            </th>
            <th className="text-center py-2 px-1 text-[#888] text-xs uppercase tracking-widest font-medium">
              P
            </th>
            <th className="text-center py-2 px-1 text-[#888] text-xs uppercase tracking-widest font-medium">
              W
            </th>
            <th className="text-center py-2 px-1 text-[#888] text-xs uppercase tracking-widest font-medium">
              D
            </th>
            <th className="text-center py-2 px-1 text-[#888] text-xs uppercase tracking-widest font-medium">
              L
            </th>
            <th className="text-center py-2 px-1 text-[#888] text-xs uppercase tracking-widest font-medium">
              GD
            </th>
            <th className="text-center py-2 px-1 text-[#888] text-xs uppercase tracking-widest font-medium">
              Pts
            </th>
          </tr>
        </thead>

        {/* Body */}
        <tbody>
          {standings.map((standing, index) => (
            <motion.tr
              key={standing.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`
                border-b border-[#2A2A2A] transition-colors
                ${index === 0 ? 'border-l-4 border-l-[#AAFF00]' : ''}
                ${index % 2 === 0 ? 'bg-[#141414]' : 'bg-[#1E1E1E]'}
              `}
            >
              {/* Position */}
              <td className="py-3 px-2 text-text-primary font-medium">
                {index + 1}
              </td>

              {/* Team */}
              <td className="py-3 px-2">
                <div className="flex items-center gap-2">
                  <Avatar
                    src={standing.team.logo_url}
                    name={standing.team.name}
                    size="sm"
                    sport={standing.team.sport as any}
                  />
                  <span className="text-text-primary text-sm font-medium truncate">
                    {standing.team.name}
                  </span>
                </div>
              </td>

              {/* Stats */}
              <td className="py-3 px-1 text-center text-text-primary text-sm">
                {standing.played}
              </td>
              <td className="py-3 px-1 text-center text-text-primary text-sm">
                {standing.won}
              </td>
              <td className="py-3 px-1 text-center text-text-primary text-sm">
                {standing.drawn}
              </td>
              <td className="py-3 px-1 text-center text-text-primary text-sm">
                {standing.lost}
              </td>
              <td className="py-3 px-1 text-center text-text-primary text-sm">
                {standing.goal_difference > 0 ? '+' : ''}{standing.goal_difference}
              </td>
              <td className="py-3 px-1 text-center">
                <span className="font-display text-lg font-bold text-text-primary">
                  {standing.points}
                </span>
              </td>
            </motion.tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
