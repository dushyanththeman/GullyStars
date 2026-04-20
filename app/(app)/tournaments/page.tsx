'use client'

import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Plus, Trophy, Calendar, MapPin } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sport, TournamentFormat, TournamentStatus } from '@/types'
import { safeFetch } from '@/lib/utils'

export default function TournamentsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [tournaments, setTournaments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [sportFilter, setSportFilter] = useState<Sport | 'all'>('all')

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchTournaments()
    }
  }, [status])

  const fetchTournaments = async () => {
    setLoading(true)
    const { data, error } = await safeFetch('/api/tournaments')
    if (error) {
      console.error('Failed to fetch tournaments:', error)
    } else {
      setTournaments(data || [])
    }
    setLoading(false)
  }

  const filteredTournaments = tournaments.filter((tournament) => {
    return sportFilter === 'all' || tournament.sport === sportFilter
  })

  const sports: (Sport | 'all')[] = ['all', Sport.CRICKET, Sport.FOOTBALL, Sport.BASKETBALL]

  const getStatusColor = (status: TournamentStatus) => {
    switch (status) {
      case TournamentStatus.DRAFT:
        return 'bg-gray-500 text-white'
      case TournamentStatus.OPEN:
        return 'bg-accent-green text-black'
      case TournamentStatus.IN_PROGRESS:
        return 'bg-accent-orange text-white'
      case TournamentStatus.COMPLETED:
        return 'bg-sport-basketball text-white'
      default:
        return 'bg-surface-2 text-text-primary'
    }
  }

  const getFormatColor = (format: TournamentFormat) => {
    return format === TournamentFormat.ROUND_ROBIN ? 'bg-blue-500 text-white' : 'bg-purple-500 text-white'
  }

  if (status === 'loading') {
    return (
      <div className="max-w-mobile mx-auto">
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-lg p-4 animate-pulse">
              <div className="h-4 bg-surface-2 rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-surface-2 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-surface-2 rounded w-2/3"></div>
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="max-w-mobile mx-auto">
      <PageHeader
        title="TOURNAMENTS"
        actions={
          session.user.role === 'ORGANISER' && (
            <Button onClick={() => router.push('/tournaments/create')} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Create
            </Button>
          )
        }
      />

      {/* Sport Filter Tabs */}
      <div className="px-4 pb-4">
        <div className="flex space-x-2 overflow-x-auto">
          {sports.map((sport) => (
            <button
              key={sport}
              onClick={() => setSportFilter(sport)}
              className={`px-4 py-2 rounded-lg font-display font-semibold text-sm whitespace-nowrap transition-colors ${
                sportFilter === sport
                  ? 'bg-accent-green text-black'
                  : 'bg-surface-2 text-text-secondary hover:text-text-primary'
              }`}
            >
              {sport === 'all' ? 'All' : sport}
            </button>
          ))}
        </div>
      </div>

      {/* Tournaments List */}
      <div className="px-4 pb-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-surface border border-border rounded-lg p-4 animate-pulse">
                <div className="h-4 bg-surface-2 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-surface-2 rounded w-1/2 mb-2"></div>
                <div className="h-3 bg-surface-2 rounded w-2/3"></div>
              </div>
            ))}
          </div>
        ) : filteredTournaments.length === 0 ? (
          <div className="text-center py-8">
            <Trophy className="w-12 h-12 text-text-secondary mx-auto mb-3" />
            <h3 className="font-display text-lg text-text-primary mb-2">No tournaments found</h3>
            <p className="text-text-secondary text-sm">
              {sportFilter !== 'all' 
                ? 'Try selecting "All" to see more tournaments' 
                : session.user.role === 'ORGANISER' 
                  ? 'Create the first tournament!' 
                  : 'No tournaments available yet'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTournaments.map((tournament) => (
              <motion.div
                key={tournament.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card
                  onClick={() => router.push(`/tournaments/${tournament.id}`)}
                  accent={tournament.sport.toLowerCase() as 'cricket' | 'football' | 'basketball'}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-text-primary text-lg mb-1">
                          {tournament.name}
                        </h3>
                        <div className="flex items-center space-x-2 mb-2">
                          <Badge sport={tournament.sport} size="sm" />
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${getFormatColor(tournament.format)}`}>
                            {tournament.format}
                          </span>
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${getStatusColor(tournament.status)}`}>
                            {tournament.status}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1 text-sm text-text-secondary">
                      <div className="flex items-center space-x-2">
                        <MapPin className="w-4 h-4" />
                        <span>{tournament.city}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {new Date(tournament.start_date).toLocaleDateString()} - {new Date(tournament.end_date).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm">
                      <span className="text-text-secondary">
                        {tournament._count?.teams || 0} teams
                      </span>
                      <span className="text-text-secondary">
                        Organised by {tournament.organiser.name}
                      </span>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
