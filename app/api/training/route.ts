import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const teamId = searchParams.get('teamId')

    if (!teamId) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 })
    }

    const sessions = await prisma.trainingSession.findMany({
      where: { team_id: teamId },
      include: {
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar_url: true,
              }
            }
          }
        },
        creator: { select: { id: true, name: true } },
      },
      orderBy: { date: 'asc' },
    })

    // Attach counts and current user RSVP to each session
    const enriched = sessions.map((s: any) => ({
      ...s,
      counts: {
        going: s.rsvps?.filter((r: any) => r.response === 'GOING').length || 0,
        maybe: s.rsvps?.filter((r: any) => r.response === 'MAYBE').length || 0,
        notGoing: s.rsvps?.filter((r: any) => r.response === 'NOT_GOING').length || 0,
      },
      myResponse: s.rsvps?.find((r: any) => r.user_id === session.user.id)?.response || null,
    }))

    return NextResponse.json({ data: enriched })
  } catch (error) {
    console.error('Training sessions fetch error:', error)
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

    if (session.user.role !== 'CAPTAIN') {
      return NextResponse.json({ error: 'Only captains can create training sessions' }, { status: 403 })
    }

    const { teamId, title, date, time, location, notes } = await req.json()

    if (!teamId || !title || !date || !time || !location) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if user is captain of the team
    const team = await prisma.team.findUnique({
      where: { id: teamId }
    })

    if (!team || team.captain_id !== session.user.id) {
      return NextResponse.json({ error: 'Only team captains can create training sessions' }, { status: 403 })
    }

    const sessionDate = new Date(`${date}T${time}`)

    const trainingSession = await prisma.trainingSession.create({
      data: {
        team_id: teamId,
        title,
        date: sessionDate,
        time,
        location,
        notes,
        created_by: session.user.id,
      },
      include: {
        rsvps: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatar_url: true,
              }
            }
          }
        }
      }
    })

    return NextResponse.json({ data: trainingSession })
  } catch (error) {
    console.error('Training session creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
