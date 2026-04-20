import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { MembershipStatus } from '@prisma/client'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'ORGANISER') {
      return NextResponse.json({ error: 'Only organisers can approve team applications' }, { status: 403 })
    }

    const { id, tid } = await params
    const { status } = await req.json()

    if (!Object.values(MembershipStatus).includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    // Verify tournament exists and user is organiser
    const tournament = await prisma.tournament.findUnique({
      where: { id }
    })

    if (!tournament || tournament.organiser_id !== session.user.id) {
      return NextResponse.json({ error: 'Only tournament organiser can approve applications' }, { status: 403 })
    }

    // Update tournament team status
    const tournamentTeam = await prisma.tournamentTeam.update({
      where: {
        tournament_id_team_id: {
          tournament_id: id,
          team_id: tid,
        }
      },
      data: { status },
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

    return NextResponse.json({ data: tournamentTeam })
  } catch (error) {
    console.error('Tournament team approval error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
