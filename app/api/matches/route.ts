import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { MatchStatus } from '@prisma/client'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const teamId = searchParams.get('teamId')
    const tournamentId = searchParams.get('tournamentId')
    const status = searchParams.get('status')

    const whereClause: any = {}
    if (teamId) {
      whereClause.OR = [
        { team_a_id: teamId },
        { team_b_id: teamId }
      ]
    }
    if (tournamentId) {
      whereClause.tournament_id = tournamentId
    }
    if (status) {
      whereClause.status = status as MatchStatus
    }

    const matches = await prisma.match.findMany({
      where: whereClause,
      include: {
        team_a: {
          select: {
            id: true,
            name: true,
            logo_url: true,
            sport: true,
          }
        },
        team_b: {
          select: {
            id: true,
            name: true,
            logo_url: true,
            sport: true,
          }
        },
        tournament: {
          select: {
            id: true,
            name: true,
          }
        }
      },
      orderBy: { date: 'asc' }
    })

    return NextResponse.json({ data: matches })
  } catch (error) {
    console.error('Matches fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'CAPTAIN' && session.user.role !== 'ORGANISER') {
      return NextResponse.json({ error: 'Only captains and organisers can create matches' }, { status: 403 })
    }

    const { teamAId, teamBId, tournamentId, date, venue, sport } = await req.json()

    if (!teamAId || !teamBId || !date || !venue || !sport) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // If creating for a team, verify user is captain of at least one team
    if (session.user.role === 'CAPTAIN') {
      const teamACaptain = await prisma.team.findUnique({
        where: { id: teamAId, captain_id: session.user.id }
      })
      const teamBCaptain = await prisma.team.findUnique({
        where: { id: teamBId, captain_id: session.user.id }
      })

      if (!teamACaptain && !teamBCaptain) {
        return NextResponse.json({ error: 'You can only create matches for your team' }, { status: 403 })
      }
    }

    const matchDate = new Date(date)

    const match = await prisma.match.create({
      data: {
        team_a_id: teamAId,
        team_b_id: teamBId,
        tournament_id: tournamentId || null,
        date: matchDate,
        venue,
        sport,
      },
      include: {
        team_a: {
          select: {
            id: true,
            name: true,
            logo_url: true,
            sport: true,
          }
        },
        team_b: {
          select: {
            id: true,
            name: true,
            logo_url: true,
            sport: true,
          }
        },
        tournament: {
          select: {
            id: true,
            name: true,
          }
        }
      }
    })

    return NextResponse.json({ data: match })
  } catch (error) {
    console.error('Match creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
