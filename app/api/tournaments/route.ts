import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const sport = searchParams.get('sport')

    const where: any = {}
    if (sport && sport !== 'ALL') {
      where.sport = sport
    }

    // Read your schema.prisma first and match relation names EXACTLY
    // Common mistake: using 'tournamentTeams' when schema says 'TournamentTeam'
    const tournaments = await prisma.tournament.findMany({
      where,
      include: {
        organiser: {
          select: { id: true, name: true, avatar_url: true }
        },
        _count: {
          select: {
            // Use correct relation names from schema.prisma
            teams: true,
            matches: true,
          }
        }
      },
      orderBy: { created_at: 'desc' },
    })

    return NextResponse.json({ data: tournaments })
  } catch (error: any) {
    // Print FULL error to terminal so we can see what's wrong
    console.error('[GET /api/tournaments] FULL ERROR:', error)
    console.error('[GET /api/tournaments] Error message:', error?.message)
    console.error('[GET /api/tournaments] Error code:', error?.code)
    return NextResponse.json(
      { error: 'Internal server error', detail: error?.message },
      { status: 500 }
    )
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    if (session.user.role !== 'ORGANISER') {
      return NextResponse.json(
        { error: 'Only organisers can create tournaments' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { name, sport, format, city, startDate, endDate } = body

    if (!name || !sport || !format || !city) {
      return NextResponse.json(
        { error: 'name, sport, format, and city are required' },
        { status: 400 }
      )
    }

    const tournament = await prisma.tournament.create({
      data: {
        name,
        sport,
        format,
        city,
        start_date: startDate ? new Date(startDate) : new Date(),
        end_date: endDate ? new Date(endDate) : new Date(),
        organiser_id: session.user.id,
        status: 'OPEN',
      },
    })

    return NextResponse.json({ data: tournament }, { status: 201 })
  } catch (error: any) {
    console.error('[POST /api/tournaments] FULL ERROR:', error)
    console.error('[POST /api/tournaments] Error message:', error?.message)
    return NextResponse.json(
      { error: 'Internal server error', detail: error?.message },
      { status: 500 }
    )
  }
}
