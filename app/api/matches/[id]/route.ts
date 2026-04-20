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
    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        team_a: {
          select: {
            id: true,
            name: true,
            logo_url: true,
            sport: true,
            captain_id: true,
          }
        },
        team_b: {
          select: {
            id: true,
            name: true,
            logo_url: true,
            sport: true,
            captain_id: true,
          }
        },
        tournament: {
          select: {
            id: true,
            name: true,
            format: true,
          }
        },
        availability: {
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

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 })
    }

    return NextResponse.json({ data: match })
  } catch (error) {
    console.error('Match fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
