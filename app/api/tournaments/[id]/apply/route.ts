import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { MembershipStatus } from '@prisma/client'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'CAPTAIN') {
      return NextResponse.json({ error: 'Only captains can apply to tournaments' }, { status: 403 })
    }

    const { id } = await params
    const { teamId } = await req.json()

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID is required' }, { status: 400 })
    }

    // Verify tournament exists
    const tournament = await prisma.tournament.findUnique({
      where: { id }
    })

    if (!tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 })
    }

    // Verify user is captain of the team
    const team = await prisma.team.findUnique({
      where: { id: teamId }
    })

    if (!team || team.captain_id !== session.user.id) {
      return NextResponse.json({ error: 'You can only apply with teams you captain' }, { status: 403 })
    }

    // Check if team already applied
    const existingApplication = await prisma.tournamentTeam.findUnique({
      where: {
        tournament_id_team_id: {
          tournament_id: id,
          team_id: teamId,
        }
      }
    })

    if (existingApplication) {
      return NextResponse.json({ error: 'Team has already applied to this tournament' }, { status: 400 })
    }

    // Create tournament team application
    const tournamentTeam = await prisma.tournamentTeam.create({
      data: {
        tournament_id: id,
        team_id: teamId,
        status: MembershipStatus.PENDING,
      },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            sport: true,
            logo_url: true,
          }
        }
      }
    })

    // Create standing record for round-robin tournaments
    if (tournament.format === 'ROUND_ROBIN') {
      await prisma.standing.create({
        data: {
          tournament_id: id,
          team_id: teamId,
          played: 0,
          won: 0,
          lost: 0,
          drawn: 0,
          points: 0,
          goal_difference: 0,
        }
      })
    }

    return NextResponse.json({ data: tournamentTeam })
  } catch (error) {
    console.error('Tournament application error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
