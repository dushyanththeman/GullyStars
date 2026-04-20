'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Edit2, Zap } from 'lucide-react'
import { useCountUp } from '@/hooks/useCountUp'
import { safeFetch } from '@/lib/utils'

// Sport-specific stat configs
const STAT_CONFIGS = {
  CRICKET: [
    { key: 'cricket_runs', label: 'RUNS' },
    { key: 'cricket_wickets', label: 'WICKETS' },
    { key: 'cricket_catches', label: 'CATCHES' },
  ],
  FOOTBALL: [
    { key: 'football_goals', label: 'GOALS' },
    { key: 'football_assists', label: 'ASSISTS' },
    { key: 'football_yellow_cards', label: 'YELLOWS' },
  ],
  BASKETBALL: [
    { key: 'basketball_points', label: 'POINTS' },
    { key: 'basketball_rebounds', label: 'REBOUNDS' },
    { key: 'basketball_assists', label: 'ASSISTS' },
  ],
}

const SPORT_COLORS: Record<string, string> = {
  CRICKET: '#AAFF00',
  FOOTBALL: '#FF6B00',
  BASKETBALL: '#8B5CF6',
}

const ROLE_LABELS: Record<string, string> = {
  PLAYER: 'Player',
  CAPTAIN: 'Captain',
  ORGANISER: 'Organiser',
  FAN: 'Fan',
}

function StatCell({ value, label }: { value: number, label: string }) {
  const { count } = useCountUp({ target: value, duration: 1200 })
  return (
    <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4 text-center">
      <p className="font-['Bebas_Neue'] text-4xl text-white">{count}</p>
      <p className="text-[#888] text-xs mt-1 tracking-widest">{label}</p>
    </div>
  )
}

export default function ProfilePage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [profile, setProfile] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [insight, setInsight] = useState<string>('')
  const [insightLoading, setInsightLoading] = useState(false)
  const [activeSport, setActiveSport] = useState<string>('')
  const [loading, setLoading] = useState(true)

  const fetchProfile = async () => {
    if (!params?.id || params.id === 'undefined') {
      setError('Invalid user ID')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    const { data, error: fetchError } = await safeFetch(`/api/profile/${params.id}`)

    if (fetchError) {
      setError(fetchError)
      setProfile(null)
    } else if (data) {
      setProfile(data)
      if (data?.stats?.length > 0) {
        const sport = data.stats[0].sport
        setActiveSport(sport)
        fetchInsight(params.id as string, sport, data.stats[0], data.name)
      }
    } else {
      setError('Profile not found')
    }

    setLoading(false)
  }

  useEffect(() => {
    fetchProfile()
  }, [params.id])

  const fetchInsight = async (userId: string, sport: string, stats: any, playerName: string) => {
    setInsightLoading(true)
    const { data, error: insightError } = await safeFetch('/api/ai/player-insight', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, sport, stats, playerName: playerName || 'Player' }),
    })
    if (data) {
      setInsight(data.insight)
    } else if (insightError) {
      console.error('Failed to fetch insight:', insightError)
    }
    setInsightLoading(false)
  }

  if (loading) {
    return (
      <div className="p-4 pb-24">
        <div className="flex flex-col items-center gap-4 mt-8">
          <div className="skeleton w-24 h-24 rounded-full" />
          <div className="skeleton h-8 w-48 rounded-lg" />
          <div className="skeleton h-4 w-32 rounded-lg" />
        </div>
        <div className="grid grid-cols-3 gap-3 mt-8">
          {[...Array(3)].map((_, i) => <div key={i} className="skeleton h-24 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (error || !profile) {
    return (
      <div className="flex flex-col items-center justify-center h-64 px-8 text-center">
        <div className="text-4xl mb-4">👤</div>
        <h3 className="font-['Bebas_Neue'] text-xl text-white mb-2">
          PROFILE UNAVAILABLE
        </h3>
        <p className="text-[#888] text-sm mb-6">
          {error || 'This profile could not be loaded.'}
        </p>
        <button
          onClick={fetchProfile}
          className="px-6 py-3 bg-[#AAFF00] text-black rounded-xl font-semibold text-sm min-h-[44px]"
        >
          Try Again
        </button>
      </div>
    )
  }

  const availableSports = Array.from(new Set(profile.stats?.map((s: any) => s.sport))) as string[]
  const activeStats = profile.stats?.find((s: any) => s.sport === activeSport)
  const statConfig = STAT_CONFIGS[activeSport as keyof typeof STAT_CONFIGS] || []
  const isOwnProfile = session?.user?.id === params.id

  const initials = profile.name?.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)

  return (
    <div className="pb-24">
      {/* Header */}
      <div
        className="h-32 relative"
        style={{ background: `linear-gradient(135deg, ${SPORT_COLORS[activeSport] || '#AAFF00'}22, #0A0A0A)` }}
      />

      {/* Avatar + Info */}
      <div className="px-4 -mt-12 relative z-10">
        <div className="flex items-end justify-between mb-4">
          <div
            className="w-24 h-24 rounded-full border-4 border-[#0A0A0A] flex items-center justify-center text-black font-['Bebas_Neue'] text-2xl"
            style={{ background: SPORT_COLORS[activeSport] || '#AAFF00' }}
          >
            {profile.avatar_url
              ? <img src={profile.avatar_url} className="w-full h-full rounded-full object-cover" />
              : initials
            }
          </div>
          {isOwnProfile && (
            <button
              onClick={() => {}}
              className="flex items-center gap-2 px-4 py-2 bg-[#1E1E1E] border border-[#2A2A2A] rounded-xl text-white text-sm"
            >
              <Edit2 size={14} />
              Edit
            </button>
          )}
        </div>

        <h1 className="font-['Bebas_Neue'] text-3xl text-white tracking-wide">{profile.name}</h1>
        <div className="flex items-center gap-2 mt-1 mb-3">
          <span
            className="px-2 py-0.5 rounded-full text-xs font-semibold text-black"
            style={{ background: '#AAFF00' }}
          >
            {ROLE_LABELS[profile.role]}
          </span>
          {profile.teams?.slice(0, 2).map((m: any) => (
            <span key={m.team.id} className="text-[#888] text-xs">· {m.team.name}</span>
          ))}
        </div>

        {profile.bio && (
          <p className="text-[#888] text-sm leading-relaxed mb-4">{profile.bio}</p>
        )}

        {/* Sport tabs */}
        {availableSports.length > 1 && (
          <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
            {availableSports.map(sport => (
              <button
                key={sport}
                onClick={() => {
                  setActiveSport(sport)
                  const sportStats = profile.stats.find((s: any) => s.sport === sport)
                  if (sportStats) {
                    fetchInsight(params.id as string, sport, sportStats, profile.name)
                  }
                }}
                className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all"
                style={{
                  background: activeSport === sport ? SPORT_COLORS[sport] : '#1E1E1E',
                  color: activeSport === sport ? '#000' : '#888',
                }}
              >
                {sport}
              </button>
            ))}
          </div>
        )}

        {/* Stats Grid */}
        {activeStats && statConfig.length > 0 && (
          <div className="grid grid-cols-3 gap-3 mb-4">
            {statConfig.map(({ key, label }) => (
              <StatCell key={key} value={activeStats[key] || 0} label={label} />
            ))}
          </div>
        )}

        {/* AI Insight */}
        {(insight || insightLoading) && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 rounded-xl border border-[#AAFF00]/30 bg-[#AAFF00]/5 mb-4"
          >
            <div className="flex items-center gap-2 mb-2">
              <Zap size={14} className="text-[#AAFF00]" />
              <span className="text-[#AAFF00] text-xs font-semibold uppercase tracking-wider">
                Form Insight
              </span>
            </div>
            {insightLoading
              ? <div className="skeleton h-4 w-3/4 rounded" />
              : <p className="text-white text-sm leading-relaxed">{insight}</p>
            }
          </motion.div>
        )}

        {/* Teams */}
        {profile.teams?.length > 0 && (
          <div className="mb-4">
            <p className="text-[#888] text-xs uppercase tracking-widest mb-3">Teams</p>
            <div className="flex gap-2 flex-wrap">
              {profile.teams.map((m: any) => (
                <button
                  key={m.team.id}
                  onClick={() => router.push(`/teams/${m.team.id}`)}
                  className="px-3 py-1.5 bg-[#1E1E1E] border border-[#2A2A2A] rounded-full text-white text-sm"
                >
                  {m.team.name}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
