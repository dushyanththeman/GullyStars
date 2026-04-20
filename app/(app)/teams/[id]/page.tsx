'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Users, Calendar, Trophy } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Sport } from '@/types'
import { safeFetch } from '@/lib/utils'

export default function TeamDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [team, setTeam] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'feed' | 'roster' | 'fixtures' | 'stats'>('feed')
  const [following, setFollowing] = useState(false)
  const [isMember, setIsMember] = useState(false)
  const [followLoading, setFollowLoading] = useState(false)
  const [joinError, setJoinError] = useState<string | null>(null)
  const [pendingMembers, setPendingMembers] = useState<any[]>([])

  const fetchTeam = async () => {
    setLoading(true)
    setError(null)
    const { data, error: fetchError } = await safeFetch(`/api/teams/${params.id}`)
    if (fetchError) {
      setError(fetchError)
      setTeam(null)
    } else if (data) {
      setTeam(data)
      setIsMember(data.members?.some((m: any) => m.user_id === session?.user?.id && m.status === 'APPROVED') || false)
      
      // If captain, fetch pending members
      if (session?.user?.id === data.captain_id) {
        const pendingData = await safeFetch(`/api/teams/${params.id}/members`)
        if (pendingData.data) {
          setPendingMembers(pendingData.data?.filter((m: any) => m.status === 'PENDING') || [])
        } else if (pendingData.error) {
          console.error('Failed to fetch pending members:', pendingData.error)
        }
      }
    } else {
      setError('Team not found')
      setTeam(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    fetchTeam()
  }, [params.id])

  useEffect(() => {
    if (!team) return
    const checkFollowStatus = async () => {
      const { data, error: followError } = await safeFetch(`/api/follows?entityType=TEAM&entityId=${team.id}`)
      if (data) {
        setFollowing(data?.following || false)
      } else if (followError) {
        console.error('Failed to check follow status:', followError)
      }
    }
    checkFollowStatus()
  }, [team])

  const handleMemberAction = async (
    membershipId: string, 
    userId: string, 
    action: 'APPROVED' | 'REJECTED'
  ) => {
    const { error } = await safeFetch(`/api/teams/${params.id}/members/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: action }),
    })
    if (error) {
      console.error('Failed to update member:', error)
    } else {
      fetchTeam() // Refresh team data
    }
  }

  const handleFollow = async () => {
    setFollowLoading(true)
    const { data, error: followError } = await safeFetch('/api/follows', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entityType: 'TEAM', entityId: team.id }),
    })
    if (data) {
      setFollowing(data.following)
    } else if (followError) {
      console.error('Failed to toggle follow:', followError)
    }
    setFollowLoading(false)
  }

  const handleJoin = async () => {
    if (followLoading) return
    setFollowLoading(true)
    setJoinError(null)
    const { data, error: joinError } = await safeFetch(`/api/teams/${params.id}/join`, {
      method: 'POST'
    })
    if (joinError) {
      setJoinError(joinError)
    } else if (data) {
      setIsMember(data.membership?.status === 'APPROVED' || false)
      if (data.membership?.status === 'PENDING') {
        setJoinError(null) // Clear any previous error
      }
      fetchTeam() // Refresh to get updated membership status
    }
    setFollowLoading(false)
  }

  if (loading) {
    return (
      <div className="p-4 pb-24">
        <div className="skeleton h-32 w-full rounded-xl mb-4" />
        <div className="flex items-center gap-4 mb-4">
          <div className="skeleton w-20 h-20 rounded-full" />
          <div className="flex-1">
            <div className="skeleton h-6 w-32 rounded mb-2" />
            <div className="skeleton h-4 w-24 rounded" />
          </div>
        </div>
        <div className="skeleton h-8 w-full rounded mb-4" />
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3].map(i => <div key={i} className="skeleton h-16 rounded" />)}
        </div>
      </div>
    )
  }

  if (error || !team) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center pb-24">
        <div className="text-4xl mb-4">⚠️</div>
        <h3 className="font-['Bebas_Neue'] text-xl text-white mb-2">
          COULDN'T LOAD TEAM
        </h3>
        <p className="text-[#888] text-sm mb-6">{error || 'This team could not be loaded.'}</p>
        <button
          onClick={fetchTeam}
          className="px-6 py-3 bg-[#AAFF00] text-black rounded-xl 
                     font-semibold text-sm min-h-[44px]"
        >
          Try Again
        </button>
      </div>
    )
  }

  // NOW it's safe to access team.sport (after null guard)
  const sportColor = team.sport === 'CRICKET' ? '#AAFF00' : team.sport === 'FOOTBALL' ? '#FF6B00' : '#8B5CF6'

  return (
    <div className="pb-24">
      {/* Banner */}
      <div
        className="h-32 relative"
        style={{ background: `linear-gradient(135deg, ${sportColor}22, #0A0A0A)` }}
      >
        <div className="absolute top-4 left-4">
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg bg-surface/80 backdrop-blur-sm"
          >
            <ArrowLeft className="w-5 h-5 text-text-primary" />
          </button>
        </div>
      </div>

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
              <h1 className="font-display text-2xl text-text-primary">{team.name}</h1>
              <div className="flex items-center gap-2 mt-1">
                <Badge sport={team.sport} size="sm" />
                <span className="text-text-secondary text-sm">{team.city}</span>
              </div>
            </div>
          </div>
          
          {!isMember && (
            <Button
              onClick={handleJoin}
              disabled={followLoading}
              size="sm"
              variant="primary"
            >
              {followLoading ? 'Joining...' : 'Join Team'}
            </Button>
          )}
          {following && (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              className="px-4 py-2 rounded-xl text-sm font-semibold min-h-[44px] 
                         border transition-all border-[#AAFF00] text-[#AAFF00]"
            >
              {followLoading ? '...' : 'Following ✓'}
            </button>
          )}
          {!following && !isMember && (
            <button
              onClick={handleFollow}
              disabled={followLoading}
              className="px-4 py-2 rounded-xl text-sm font-semibold min-h-[44px] 
                         border transition-all bg-[#AAFF00] text-black"
            >
              {followLoading ? '...' : '+ Follow'}
            </button>
          )}
        </div>

        {/* Error Message */}
        {joinError && (
          <div className="mb-4 px-4 py-3 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400 text-sm">{joinError}</p>
          </div>
        )}

        {team.description && (
          <p className="text-text-secondary text-sm mb-4">{team.description}</p>
        )}

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          <div className="bg-surface border border-border rounded-lg p-3 text-center">
            <p className="font-display text-xl text-text-primary">{team._count?.memberships || 0}</p>
            <p className="text-text-secondary text-xs">Members</p>
          </div>
          <div className="bg-surface border border-border rounded-lg p-3 text-center">
            <p className="font-display text-xl text-text-primary">{team._count?.posts || 0}</p>
            <p className="text-text-secondary text-xs">Posts</p>
          </div>
          <div className="bg-surface border border-border rounded-lg p-3 text-center">
            <p className="font-display text-xl text-text-primary">{team._count?.training_sessions || 0}</p>
            <p className="text-text-secondary text-xs">Sessions</p>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-border mb-4">
          {[
            { id: 'feed', label: 'Feed', icon: Trophy },
            { id: 'roster', label: 'Roster', icon: Users },
            { id: 'fixtures', label: 'Fixtures', icon: Calendar },
            { id: 'stats', label: 'Stats', icon: Trophy },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as any)}
              className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-accent-green text-accent-green'
                  : 'border-transparent text-text-secondary'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[200px]">
          {activeTab === 'feed' && (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 text-text-secondary mx-auto mb-3" />
              <p className="text-text-secondary">No posts yet</p>
            </div>
          )}

          {activeTab === 'roster' && (
            <>
              {session?.user?.id === team.captain_id && pendingMembers.length > 0 && (
                <div className="mb-6">
                  <p className="text-[#888] text-xs uppercase tracking-widest mb-3">
                    Join Requests ({pendingMembers.length})
                  </p>
                  {pendingMembers.map(m => (
                    <div key={m.id} 
                         className="flex items-center gap-3 p-4 bg-[#141414] 
                                    border border-[#AAFF00]/20 rounded-xl mb-3">
                      <div className="w-10 h-10 rounded-full bg-[#AAFF00] flex items-center 
                                      justify-center text-black font-semibold text-sm">
                        {m.user.name?.[0]?.toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="font-medium text-text-primary text-sm">{m.user.name}</p>
                        <p className="text-[#888] text-xs">Wants to join</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleMemberAction(m.id, m.user.id, 'APPROVED')}
                          className="px-3 py-1.5 bg-[#AAFF00] text-black text-xs 
                                     font-semibold rounded-lg min-h-[44px]"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleMemberAction(m.id, m.user.id, 'REJECTED')}
                          className="px-3 py-1.5 border border-red-500 text-red-500 
                                     text-xs font-semibold rounded-lg min-h-[44px]"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                {team.memberships?.filter((m: any) => m.status === 'APPROVED').map((membership: any) => (
                  <motion.div
                    key={membership.user.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-surface border border-border rounded-lg p-3 text-center"
                  >
                    <Avatar
                      src={membership.user.avatar_url}
                      name={membership.user.name}
                      size="md"
                      sport={team.sport}
                    />
                    <p className="font-medium text-text-primary text-sm mt-2">{membership.user.name}</p>
                    <p className="text-text-secondary text-xs">{membership.user.role}</p>
                  </motion.div>
                ))}
              </div>
            </>
          )}

          {activeTab === 'fixtures' && (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-text-secondary mx-auto mb-3" />
              <p className="text-text-secondary">No fixtures scheduled</p>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="text-center py-8">
              <Trophy className="w-12 h-12 text-text-secondary mx-auto mb-3" />
              <p className="text-text-secondary">Team statistics coming soon</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
