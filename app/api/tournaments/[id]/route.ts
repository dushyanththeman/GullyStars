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
    const tournament = await prisma.tournament.findUnique({
      where: { id },
      include: {
        organiser: {
          select: {
            id: true,
            name: true,
            avatar_url: true,
          }
        },
        teams: {
          include: {
            team: {
              select: {
                id: true,
                name: true,
                logo_url: true,
                sport: true,
                city: true,
              }
            }
          }
        },
        standings: {
          include: {
            team: {
              select: {
                id: true,
                name: true,
                logo_url: true,
                sport: true,
              }
            }
          },
          orderBy: { points: 'desc' }
        },
        matches: {
          include: {
            team_a: {
              select: {
                id: true,
                name: true,
                logo_url: true,
              }
            },
            team_b: {
              select: {
                id: true,
                name: true,
                logo_url: true,
              }
            }
          },
          orderBy: { date: 'asc' }
        }
      }
    })

    if (!tournament) {
      return NextResponse.json({ error: 'Tournament not found' }, { status: 404 })
    }

    return NextResponse.json({ data: tournament })
  } catch (error) {
    console.error('Tournament fetch error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'ORGANISER') {
      return NextResponse.json({ error: 'Only organisers can update tournaments' }, { status: 403 })
    }

    const { id } = await params
    const { status } = await req.json()

    if (!status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 })
    }

    // Verify user is the organiser
    const tournament = await prisma.tournament.findUnique({
      where: { id }
    })

    if (!tournament || tournament.organiser_id !== session.user.id) {
      return NextResponse.json({ error: 'Only tournament organiser can update tournament' }, { status: 403 })
    }

    const updatedTournament = await prisma.tournament.update({
      where: { id },
      data: { status },
      include: {
        organiser: {
          select: {
            id: true,
            name: true,
            avatar_url: true,
          }
        }
      }
    })

    return NextResponse.json({ data: updatedTournament })
  } catch (error) {
    console.error('Tournament update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
