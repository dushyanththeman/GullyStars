'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, MapPin, Users, Trophy, Plus, Check, X } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import StandingsTable from '@/components/tournament/StandingsTable'
import FixtureCard from '@/components/tournament/FixtureCard'
import BracketView from '@/components/tournament/BracketView'
import { BottomSheet } from '@/components/ui/BottomSheet'
import CreatePost from '@/components/feed/CreatePost'
import { MembershipStatus } from '@prisma/client'

interface Tournament {
  id: string
  name: string
  sport: string
  format: 'ROUND_ROBIN' | 'KNOCKOUT'
  status: 'OPEN' | 'IN_PROGRESS' | 'COMPLETED'
  start_date: string
  end_date: string
  venue?: string | null
  description?: string | null
  max_teams?: number | null
  entry_fee?: number | null
  prize_pool?: number | null
  organiser: {
    id: string
    name: string
    avatar_url?: string | null
  }
  teams: Array<{
    id: string
    status: MembershipStatus
    team: {
      id: string
      name: string
      logo_url?: string | null
      sport: string
      city: string
    }
  }>
  standings: Array<{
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
  }>
  matches: Array<{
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
    sport: string
  }>
}

export default function TournamentDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [tournament, setTournament] = useState<Tournament | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'fixtures' | 'standings' | 'bracket'>('fixtures')
  const [showApplySheet, setShowApplySheet] = useState(false)
  const [showFixtureSheet, setShowFixtureSheet] = useState(false)
  const [myTeams, setMyTeams] = useState<any[]>([])
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    if (params.id) {
      fetchTournament()
    }
  }, [params.id])

  useEffect(() => {
    if (session?.user?.role === 'CAPTAIN') {
      fetchMyTeams()
    }
  }, [session])

  const fetchTournament = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/tournaments/${params.id}`)
      if (response.ok) {
        const data = await response.json()
        setTournament(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch tournament:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchMyTeams = async () => {
    try {
      const response = await fetch('/api/teams')
      if (response.ok) {
        const data = await response.json()
        const captainTeams = data.data?.filter((team: any) => team.captain_id === session?.user?.id) || []
        setMyTeams(captainTeams)
      }
    } catch (error) {
      console.error('Failed to fetch teams:', error)
    }
  }

  const handleApply = async () => {
    if (!selectedTeamId) return

    setApplying(true)
    try {
      const response = await fetch(`/api/tournaments/${params.id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ teamId: selectedTeamId }),
      })

      if (response.ok) {
        setShowApplySheet(false)
        fetchTournament()
      }
    } catch (error) {
      console.error('Failed to apply:', error)
    } finally {
      setApplying(false)
    }
  }

  const handleTeamApproval = async (teamId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      const response = await fetch(`/api/tournaments/${params.id}/teams/${teamId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        fetchTournament()
      }
    } catch (error) {
      console.error('Failed to update team status:', error)
    }
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const isOrganiser = session?.user?.id === tournament?.organiser.id
  const canApply = tournament?.status === 'OPEN' && session?.user?.role === 'CAPTAIN'
  const hasApplied = tournament?.teams.some(t => t.team.id === myTeams.find(mt => mt.id === selectedTeamId)?.id)

  if (loading) {
    return (
      <div className="p-4">
        <div className="skeleton h-8 w-32 rounded-lg mb-4" />
        <div className="skeleton h-32 w-full rounded-xl mb-4" />
        <div className="skeleton h-20 w-full rounded-xl mb-4" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (!tournament) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-text-secondary">Tournament not found</p>
      </div>
    )
  }

  const approvedTeams = tournament.teams.filter(t => t.status === MembershipStatus.APPROVED)
  const pendingTeams = tournament.teams.filter(t => t.status === MembershipStatus.PENDING)

  return (
    <div className="pb-24">
      <PageHeader
        title={tournament.name}
        back
        actions={
          <button
            onClick={() => router.back()}
            className="p-2 rounded-lg hover:bg-surface-2 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-text-primary" />
          </button>
        }
      />

      <div className="p-4 space-y-6">
        {/* Header Section */}
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
          <h1 className="font-display text-3xl text-text-primary mb-3">
            {tournament.name}
          </h1>
          
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <Badge sport={tournament.sport as any} size="sm" />
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#8B5CF6]/20 text-[#8B5CF6]">
              {tournament.format}
            </span>
            <span
              className={`px-3 py-1 rounded-full text-xs font-semibold ${
                tournament.status === 'OPEN' ? 'bg-[#AAFF00]/20 text-[#AAFF00]' :
                tournament.status === 'IN_PROGRESS' ? 'bg-[#FF6B00]/20 text-[#FF6B00]' :
                'bg-[#888]/20 text-[#888]'
              }`}
            >
              {tournament.status}
            </span>
          </div>

          <div className="space-y-2 text-[#888] text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(tournament.start_date)} - {formatDate(tournament.end_date)}</span>
            </div>
            
            {tournament.venue && (
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                <span>{tournament.venue}</span>
              </div>
            )}
            
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{approvedTeams.length} Teams</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>by {tournament.organiser.name}</span>
            </div>
          </div>

          {tournament.description && (
            <p className="text-text-secondary text-sm mt-3">{tournament.description}</p>
          )}
        </div>

        {/* Apply Section */}
        {canApply && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              APPLY WITH YOUR TEAM
            </h3>
            <Button
              onClick={() => setShowApplySheet(true)}
              variant="primary"
              size="lg"
              className="w-full min-h-[44px]"
            >
              Apply to Tournament
            </Button>
          </div>
        )}

        {/* Organiser Section */}
        {isOrganiser && pendingTeams.length > 0 && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              Pending Applications
            </h3>
            <div className="space-y-2">
              {pendingTeams.map(({ team }) => (
                <div key={team.id} className="flex items-center justify-between p-2 bg-[#1E1E1E] rounded-lg">
                  <div className="flex items-center gap-2">
                    <Avatar
                      src={team.logo_url}
                      name={team.name}
                      size="sm"
                      sport={team.sport as any}
                    />
                    <span className="text-text-primary text-sm">{team.name}</span>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      onClick={() => handleTeamApproval(team.id, 'APPROVED')}
                      variant="primary"
                      size="sm"
                      className="min-h-[36px]"
                    >
                      <Check className="w-4 h-4" />
                    </Button>
                    <Button
                      onClick={() => handleTeamApproval(team.id, 'REJECTED')}
                      variant="ghost"
                      size="sm"
                      className="min-h-[36px] text-red-400"
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex border-b border-[#2A2A2A]">
          {[
            { id: 'fixtures', label: 'Fixtures' },
            { id: 'standings', label: 'Standings' },
            { id: 'bracket', label: 'Bracket' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-[#AAFF00] text-[#AAFF00]'
                  : 'border-transparent text-[#888]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div>
          {activeTab === 'fixtures' && (
            <div className="space-y-3">
              {isOrganiser && tournament.status === 'IN_PROGRESS' && (
                <Button
                  onClick={() => setShowFixtureSheet(true)}
                  variant="secondary"
                  size="sm"
                  className="w-full min-h-[44px]"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Fixture
                </Button>
              )}
              
              {tournament.matches.length > 0 ? (
                tournament.matches.map((match) => (
                  <FixtureCard
                    key={match.id}
                    match={match as any}
                    onClick={() => router.push(`/matches/${match.id}`)}
                  />
                ))
              ) : (
                <div className="text-center py-8">
                  <p className="text-[#888]">No fixtures scheduled yet</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'standings' && (
            <>
              {tournament.format === 'ROUND_ROBIN' ? (
                <StandingsTable standings={tournament.standings} />
              ) : (
                <div className="text-center py-8">
                  <p className="text-[#888]">
                    Standings-based format - no standings available
                  </p>
                </div>
              )}
            </>
          )}

          {activeTab === 'bracket' && (
            <>
              {tournament.format === 'KNOCKOUT' ? (
                <BracketView
                  matches={tournament.matches as any}
                  teams={approvedTeams.map(t => t.team)}
                />
              ) : (
                <div className="text-center py-8">
                  <p className="text-[#888]">
                    Round-robin tournament - no bracket available
                  </p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Apply BottomSheet */}
      <BottomSheet isOpen={showApplySheet} onClose={() => setShowApplySheet(false)}>
        <div className="p-4">
          <h3 className="font-display text-xl text-text-primary mb-4">
            Select Team to Apply
          </h3>
          
          <div className="space-y-2 mb-4">
            {myTeams.map((team) => (
              <button
                key={team.id}
                onClick={() => setSelectedTeamId(team.id)}
                className={`w-full p-3 rounded-xl border transition-colors text-left ${
                  selectedTeamId === team.id
                    ? 'border-[#AAFF00] bg-[#AAFF00]/10'
                    : 'border-[#2A2A2A] bg-[#141414]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar
                    src={team.logo_url}
                    name={team.name}
                    size="sm"
                    sport={team.sport}
                  />
                  <div>
                    <p className="text-text-primary font-medium">{team.name}</p>
                    <p className="text-[#888] text-xs">{team.city}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          <Button
            onClick={handleApply}
            disabled={!selectedTeamId || applying || hasApplied}
            variant="primary"
            size="lg"
            className="w-full min-h-[44px]"
          >
            {applying ? 'Applying...' : hasApplied ? 'Already Applied' : 'Apply'}
          </Button>
        </div>
      </BottomSheet>
    </div>
  )
}
