'use client'

import React, { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Search, Plus, Filter } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Sport } from '@/types'
import { safeFetch } from '@/lib/utils'

export default function TeamsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [teams, setTeams] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [sportFilter, setSportFilter] = useState<Sport | 'all'>('all')
  const [followStates, setFollowStates] = useState<Record<string, boolean>>({})
  const [loadingTeamId, setLoadingTeamId] = useState<string | null>(null)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchTeams()
    }
  }, [status])

  const fetchTeams = async () => {
    setLoading(true)

    // Fetch teams and follows in parallel
    // Even if follows fails, teams should still show
    const [teamsResult, followsResult] = await Promise.allSettled([
      safeFetch('/api/teams'),
      safeFetch('/api/follows'),
    ])

    // Handle teams result
    if (teamsResult.status === 'fulfilled' && teamsResult.value.data) {
      setTeams(teamsResult.value.data || [])
    } else {
      console.error('Teams fetch failed:', 
        teamsResult.status === 'fulfilled' 
          ? teamsResult.value.error 
          : teamsResult.reason
      )
      setTeams([]) // Show empty state, don't crash
    }

    // Handle follows result — non-critical, degrade silently
    if (followsResult.status === 'fulfilled' && followsResult.value.data) {
      const follows = followsResult.value.data
      if (Array.isArray(follows)) {
        const map: Record<string, boolean> = {}
        follows.forEach((f: any) => {
          if (f?.entity_id && f?.entity_type === 'TEAM') map[f.entity_id] = true
        })
        setFollowStates(map)
      }
    }
    // If follows fails, followStates stays as {} — follow buttons just show "Follow"

    setLoading(false)
  }

  const toggleFollow = async (teamId: string) => {
    // Optimistic
    setFollowStates(prev => ({ ...prev, [teamId]: !prev[teamId] }))
    setLoadingTeamId(teamId)
    const { error } = await safeFetch('/api/follows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entityType: 'TEAM', entityId: teamId }),
    })
    if (error) {
      console.error('Failed to toggle follow:', error)
      // Revert optimistic update on error
      setFollowStates(prev => ({ ...prev, [teamId]: !prev[teamId] }))
    }
    setLoadingTeamId(null)
  }

  const filteredTeams = teams.filter((team) => {
    const matchesSearch = team.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         team.city.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesSport = sportFilter === 'all' || team.sport === sportFilter
    return matchesSearch && matchesSport
  })

  const sports: (Sport | 'all')[] = ['all', Sport.CRICKET, Sport.FOOTBALL, Sport.BASKETBALL]

  if (status === 'loading') {
    return (
      <div className="max-w-mobile mx-auto">
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-surface border border-border rounded-lg p-4 animate-pulse">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 bg-surface-2 rounded-full"></div>
                <div className="flex-1">
                  <div className="h-4 bg-surface-2 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-surface-2 rounded w-1/2"></div>
                </div>
              </div>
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
        title="TEAMS"
        actions={
          (session.user.role === 'CAPTAIN' || session.user.role === 'ORGANISER') && (
            <Button onClick={() => router.push('/teams/create')} size="sm">
              <Plus className="w-4 h-4 mr-1" />
              Create
            </Button>
          )
        }
      />

      {/* Search Bar */}
      <div className="p-4 pb-2">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-text-secondary" />
          <input
            type="text"
            placeholder="Search teams or cities..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-surface-2 border border-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-green transition-colors"
          />
        </div>
      </div>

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

      {/* Teams Grid */}
      <div className="px-4 pb-4">
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-surface border border-border rounded-lg p-4 animate-pulse">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-surface-2 rounded-full"></div>
                  <div className="flex-1">
                    <div className="h-4 bg-surface-2 rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-surface-2 rounded w-1/2"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="text-center py-8">
            <Filter className="w-12 h-12 text-text-secondary mx-auto mb-3" />
            <h3 className="font-display text-lg text-text-primary mb-2">No teams found</h3>
            <p className="text-text-secondary text-sm">
              {searchTerm || sportFilter !== 'all' 
                ? 'Try adjusting your filters' 
                : 'Be the first to create a team!'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTeams.map((team) => (
              <motion.div
                key={team.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
              >
                <Card
                  onClick={() => router.push(`/teams/${team.id}`)}
                  accent={team.sport.toLowerCase() as 'cricket' | 'football' | 'basketball'}
                >
                  <div className="flex items-center space-x-3">
                    <Avatar
                      src={team.logo_url}
                      name={team.name}
                      size="md"
                      sport={team.sport}
                    />
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h3 className="font-semibold text-text-primary">{team.name}</h3>
                        <Badge sport={team.sport} size="sm" />
                      </div>
                      <div className="flex items-center space-x-2 text-sm text-text-secondary">
                        <span>{team.city}</span>
                        <span>·</span>
                        <span>{team._count?.memberships || 0} members</span>
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleFollow(team.id) }}
                      disabled={loadingTeamId === team.id}
                      className="px-3 py-1.5 rounded-lg text-xs font-semibold min-h-[44px]
                                 border transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        background: followStates[team.id] ? 'transparent' : '#AAFF00',
                        color: followStates[team.id] ? '#AAFF00' : '#000',
                        borderColor: followStates[team.id] ? '#AAFF00' : 'transparent',
                      }}
                    >
                      {followStates[team.id] ? '✓ Following' : '+ Follow'}
                    </button>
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
