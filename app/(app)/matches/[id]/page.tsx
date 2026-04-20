'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, Calendar, Users, Trophy, Zap } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import ScoreCard from '@/components/match/ScoreCard'
import AvailabilityPicker from '@/components/match/AvailabilityPicker'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { RSVPResponse } from '@prisma/client'
import { safeFetch } from '@/lib/utils'

interface Match {
  id: string
  team_a_id: string
  team_b_id: string
  date: string
  venue: string
  sport: string
  status: 'SCHEDULED' | 'LIVE' | 'COMPLETED'
  score_a?: number | null
  score_b?: number | null
  ai_summary?: string | null
  team_a: {
    id: string
    name: string
    logo_url?: string | null
    sport: string
    captain_id: string
  }
  team_b: {
    id: string
    name: string
    logo_url?: string | null
    sport: string
    captain_id: string
  }
  tournament?: {
    id: string
    name: string
    format: string
  } | null
  availability: Array<{
    user: {
      id: string
      name: string
      avatar_url?: string | null
    }
    available: RSVPResponse
  }>
}

export default function MatchDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [match, setMatch] = useState<Match | null>(null)
  const [loading, setLoading] = useState(true)
  const [showScoreSheet, setShowScoreSheet] = useState(false)
  const [scoreA, setScoreA] = useState('')
  const [scoreB, setScoreB] = useState('')
  const [submittingScore, setSubmittingScore] = useState(false)
  const [displayedSummary, setDisplayedSummary] = useState('')

  useEffect(() => {
    if (params.id) {
      fetchMatch()
    }
  }, [params.id])

  useEffect(() => {
    if (match?.ai_summary) {
      // Typewriter effect for AI summary
      let i = 0
      const interval = setInterval(() => {
        setDisplayedSummary(match.ai_summary?.slice(0, i) || '')
        i++
        if (i > (match.ai_summary?.length || 0)) {
          clearInterval(interval)
        }
      }, 25)
      return () => clearInterval(interval)
    }
  }, [match?.ai_summary])

  const fetchMatch = async () => {
    setLoading(true)
    const { data, error } = await safeFetch(`/api/matches/${params.id}`)
    if (error) {
      console.error('Failed to fetch match:', error)
    } else {
      setMatch(data)
    }
    setLoading(false)
  }

  const handleAvailabilityUpdate = (response: RSVPResponse) => {
    if (match) {
      const updatedAvailability = match.availability.map(avail =>
        avail.user.id === session?.user?.id
          ? { ...avail, available: response }
          : avail
      )

      // If user didn't have availability before, add one
      if (!updatedAvailability.some(avail => avail.user.id === session?.user?.id)) {
        updatedAvailability.push({
          user: { id: session?.user?.id || '', name: session?.user?.name || '', avatar_url: null },
          available: response
        })
      }

      setMatch({ ...match, availability: updatedAvailability })
    }
  }

  const handleScoreSubmit = async () => {
    if (!scoreA || !scoreB) return

    setSubmittingScore(true)
    try {
      const response = await fetch(`/api/matches/${params.id}/score`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scoreA: parseInt(scoreA),
          scoreB: parseInt(scoreB)
        }),
      })

      if (response.ok) {
        const data = await response.json()
        setMatch(data.data)
        setShowScoreSheet(false)
        setScoreA('')
        setScoreB('')
      }
    } catch (error) {
      console.error('Failed to submit score:', error)
    } finally {
      setSubmittingScore(false)
    }
  }

  const currentAvailability = match?.availability.find(avail => avail.user.id === session?.user?.id)?.available || null

  // Count availability by response
  const availabilityCounts = match?.availability.reduce((acc, avail) => {
    acc[avail.available] = (acc[avail.available] || 0) + 1
    return acc
  }, { going: 0, maybe: 0, notGoing: 0 } as Record<string, number>) || { going: 0, maybe: 0, notGoing: 0 }

  const isCaptain = session?.user?.id === match?.team_a.captain_id || session?.user?.id === match?.team_b.captain_id

  if (loading) {
    return (
      <div className="p-4">
        <div className="skeleton h-32 w-full rounded-xl mb-4" />
        <div className="skeleton h-20 w-full rounded-xl mb-4" />
        <div className="skeleton h-32 w-full rounded-xl mb-4" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (!match) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-text-secondary">Match not found</p>
      </div>
    )
  }

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  return (
    <div className="pb-24">
      <PageHeader
        title="Match Details"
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
        {/* Score Card */}
        <ScoreCard match={match as any} />

        {/* Match Info */}
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-text-primary">
              <MapPin className="w-4 h-4" />
              <span>{match.venue}</span>
            </div>
            
            <div className="flex items-center gap-2 text-text-primary">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(match.date)}</span>
            </div>

            <div className="flex items-center gap-2">
              <Badge sport={match.sport as any} size="sm" />
              {match.tournament && (
                <button
                  onClick={() => match.tournament && router.push(`/tournaments/${match.tournament.id}`)}
                  className="text-[#AAFF00] text-sm hover:underline"
                >
                  {match.tournament.name}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Availability Section */}
        {session && match.status !== 'COMPLETED' && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-2xl text-text-center text-text-primary mb-4">
              ARE YOU PLAYING?
            </h3>
            
            <AvailabilityPicker
              matchId={match.id}
              currentAvailability={currentAvailability}
              onUpdate={handleAvailabilityUpdate}
              counts={availabilityCounts as { going: number; maybe: number; notGoing: number }}
            />

            {/* Player Availability Summary */}
            <div className="mt-4 space-y-2">
              <div className="flex items-center gap-2 mb-2">
                <Users className="w-4 h-4 text-[#888]" />
                <span className="text-[#888] text-sm">Team Availability</span>
              </div>
              
              <div className="flex flex-wrap gap-2">
                {match.availability.map((avail) => (
                  <div key={avail.user.id} className="flex items-center gap-1">
                    <Avatar
                      src={avail.user.avatar_url}
                      name={avail.user.name}
                      size="sm"
                    />
                    <span className="text-xs text-text-primary">
                      {avail.user.name}
                    </span>
                    <span
                      className={`px-1 py-0.5 rounded text-xs ${
                        avail.available === RSVPResponse.GOING ? 'bg-[#AAFF00]/20 text-[#AAFF00]' :
                        avail.available === RSVPResponse.MAYBE ? 'bg-[#FF6B00]/20 text-[#FF6B00]' :
                        'bg-[#EF4444]/20 text-[#EF4444]'
                      }`}
                    >
                      {avail.available === RSVPResponse.GOING ? 'Going' :
                       avail.available === RSVPResponse.MAYBE ? 'Maybe' : 'Out'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Captain Score Submission */}
        {isCaptain && match.status !== 'COMPLETED' && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              SUBMIT SCORE
            </h3>
            <Button
              onClick={() => setShowScoreSheet(true)}
              variant="primary"
              size="lg"
              className="w-full min-h-[44px]"
            >
              Enter Score
            </Button>
          </div>
        )}

        {/* AI Summary */}
        {match.status === 'COMPLETED' && match.ai_summary && (
          <div className="bg-[#AAFF00]/5 border border-[#AAFF00]/30 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <Zap className="w-4 h-4 text-[#AAFF00]" />
              <span className="font-display text-sm text-[#AAFF00] uppercase tracking-wider">
                Match Summary
              </span>
            </div>
            <p className="text-text-primary text-sm leading-relaxed">
              {displayedSummary}
            </p>
          </div>
        )}

        {/* Tournament Standings Link */}
        {match.tournament && match.status === 'COMPLETED' && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4 text-[#AAFF00]" />
              <span className="font-display text-sm text-[#AAFF00]">
                Tournament Standings
              </span>
            </div>
            <Button
              onClick={() => match.tournament && router.push(`/tournaments/${match.tournament.id}`)}
              variant="secondary"
              size="sm"
              className="w-full"
            >
              View Standings
            </Button>
          </div>
        )}
      </div>

      {/* Score Sheet BottomSheet */}
      {showScoreSheet && (
        <div className="fixed inset-0 bg-black/50 flex items-end justify-center z-50">
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="bg-surface rounded-t-2xl p-4 w-full max-w-mobile"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-xl text-text-primary">Submit Score</h3>
              <button
                onClick={() => setShowScoreSheet(false)}
                className="p-2 rounded-lg hover:bg-surface-2 transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-text-secondary" />
              </button>
            </div>

            <div className="space-y-4">
              {/* Team Scores */}
              <div className="space-y-3">
                <div>
                  <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
                    {match.team_a.name}
                  </label>
                  <input
                    type="number"
                    value={scoreA}
                    onChange={(e) => setScoreA(e.target.value)}
                    placeholder="Score"
                    className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#AAFF00] transition-colors"
                  />
                </div>

                <div>
                  <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
                    {match.team_b.name}
                  </label>
                  <input
                    type="number"
                    value={scoreB}
                    onChange={(e) => setScoreB(e.target.value)}
                    placeholder="Score"
                    className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#AAFF00] transition-colors"
                  />
                </div>
              </div>

              <Button
                onClick={handleScoreSubmit}
                disabled={submittingScore || !scoreA || !scoreB}
                variant="primary"
                size="lg"
                className="w-full min-h-[44px]"
              >
                {submittingScore ? 'Submitting...' : 'Confirm Result'}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
