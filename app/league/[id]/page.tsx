import prisma from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, MapPin, Users, Trophy } from 'lucide-react'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import StandingsTable from '@/components/tournament/StandingsTable'
import FixtureCard from '@/components/tournament/FixtureCard'
import BracketView from '@/components/tournament/BracketView'

// Server Component - no auth required
export default async function PublicLeaguePage({ params }: { params: { id: string } }) {
  const tournament = await prisma.tournament.findUnique({
    where: { id: params.id },
    include: {
      organiser: { select: { name: true } },
      teams: {
        where: { status: 'APPROVED' },
        include: { team: true }
      },
      standings: {
        include: { team: true },
        orderBy: { points: 'desc' }
      },
      matches: {
        include: { team_a: true, team_b: true },
        orderBy: { date: 'asc' }
      }
    }
  })

  if (!tournament) notFound()

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }

  const approvedTeams = tournament.teams.map((tt: any) => tt.team)

  return (
    <div className="min-h-screen bg-[#0A0A0A]">
      {/* Header */}
      <div className="bg-[#141414] border-b border-[#2A2A2A] p-4">
        <div className="max-w-mobile mx-auto flex items-center gap-3">
          <Link href="/" className="p-2 rounded-lg hover:bg-surface-2 transition-colors">
            <ArrowLeft className="w-5 h-5 text-text-primary" />
          </Link>
          <h1 className="font-display text-xl text-text-primary">GULLY STARS</h1>
        </div>
      </div>

      <div className="max-w-mobile mx-auto p-4 space-y-6">
        {/* Tournament Header */}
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
              <span>{formatDate(tournament.start_date.toISOString())} - {formatDate(tournament.end_date.toISOString())}</span>
            </div>
            
                        
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>{approvedTeams.length} Teams</span>
            </div>
            
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4" />
              <span>by {tournament.organiser.name}</span>
            </div>
          </div>

                  </div>

        {/* Participating Teams */}
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
          <h3 className="font-display text-lg text-text-primary mb-3">
            Participating Teams
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {approvedTeams.map((team) => (
              <div key={team.id} className="flex items-center gap-2 p-2 bg-[#1E1E1E] rounded-lg">
                <Avatar
                  src={team.logo_url}
                  name={team.name}
                  size="sm"
                  sport={team.sport as any}
                />
                <div>
                  <p className="text-text-primary text-sm font-medium">{team.name}</p>
                  <p className="text-[#888] text-xs">{team.city}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Standings */}
        {tournament.format === 'ROUND_ROBIN' && tournament.standings.length > 0 && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              Standings
            </h3>
            <StandingsTable standings={tournament.standings} />
          </div>
        )}

        {/* Bracket */}
        {tournament.format === 'KNOCKOUT' && tournament.matches.length > 0 && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              Tournament Bracket
            </h3>
            <BracketView
              matches={tournament.matches as any}
              teams={approvedTeams}
            />
          </div>
        )}

        {/* Fixtures */}
        {tournament.matches.length > 0 && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              Fixtures
            </h3>
            <div className="space-y-3">
              {tournament.matches.map((match) => (
                <FixtureCard
                  key={match.id}
                  match={match as any}
                />
              ))}
            </div>
          </div>
        )}

        {/* Recent Results */}
        {tournament.matches.filter(m => m.status === 'COMPLETED').length > 0 && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">
              Recent Results
            </h3>
            <div className="space-y-3">
              {tournament.matches
                .filter(m => m.status === 'COMPLETED')
                .slice(0, 5)
                .map((match) => (
                  <FixtureCard
                    key={match.id}
                    match={match as any}
                  />
                ))}
            </div>
          </div>
        )}

        {/* Login CTA */}
        <div className="bg-[#AAFF00]/10 border border-[#AAFF00]/30 rounded-xl p-6 text-center">
          <h3 className="font-display text-xl text-[#AAFF00] mb-2">
            Join the Action
          </h3>
          <p className="text-text-secondary mb-4">
            Login to follow teams, get notifications, and participate in tournaments
          </p>
          <Link
            href="/login"
            className="inline-block px-6 py-3 bg-[#AAFF00] text-black font-semibold rounded-xl min-h-[44px] hover:bg-[#AAFF00]/90 transition-colors"
          >
            Login to Follow
          </Link>
        </div>
      </div>
    </div>
  )
}
