import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const trainingSession = await prisma.trainingSession.findUnique({
      where: { id },
      include: {
        team: {
          select: {
            id: true,
            name: true,
            sport: true,
          }
        },
        creator: {
          select: {
            id: true,
            name: true,
            avatar_url: true,
          }
        },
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

    if (!trainingSession) {
      return NextResponse.json({ error: 'Training session not found' }, { status: 404 })
    }

    // Count RSVPs by response
    const rsvpCounts = trainingSession.rsvps.reduce(
      (acc, rsvp) => {
        acc[rsvp.response] = (acc[rsvp.response] || 0) + 1
        return acc
      },
      { GOING: 0, MAYBE: 0, NOT_GOING: 0 }
    )

    const result = {
      ...trainingSession,
      _count: {
        going: rsvpCounts.GOING,
        maybe: rsvpCounts.MAYBE,
        notGoing: rsvpCounts.NOT_GOING,
        total: trainingSession.rsvps.length,
      }
    }

    return NextResponse.json({ data: result })
  } catch (error) {
    console.error('Training session fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
