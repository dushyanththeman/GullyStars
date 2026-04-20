import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const sport = searchParams.get('sport')
    const captainId = searchParams.get('captainId')
    const search = searchParams.get('search')

    const where: any = {}
    if (sport && sport !== 'ALL') where.sport = sport
    if (captainId) where.captain_id = captainId
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { city: { contains: search, mode: 'insensitive' } },
      ]
    }

    // Fetch teams without includes first
    const teams = await prisma.team.findMany({
      where,
      select: {
        id: true,
        name: true,
        sport: true,
        description: true,
        logo_url: true,
        city: true,
        visibility: true,
        captain_id: true,
        created_at: true,
      },
      orderBy: {
        created_at: 'desc'
      }
    })

    // Fetch captain and member counts separately
    const teamsWithCounts = await Promise.all(
      teams.map(async (team) => {
        try {
          const captain = await prisma.user.findUnique({
            where: { id: team.captain_id },
            select: { id: true, name: true, avatar_url: true },
          })

          const memberCount = await prisma.teamMembership.count({
            where: {
              team_id: team.id,
              status: 'APPROVED',
            },
          })

          return { ...team, captain, memberCount }
        } catch (e: any) {
          return { ...team, captain: null, memberCount: 0 }
        }
      })
    )

    return NextResponse.json({ data: teamsWithCounts })
  } catch (error: any) {
    console.error('[GET /api/teams] ERROR:', {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
    })
    return NextResponse.json(
      { error: 'Internal server error' },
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

    if (session.user.role !== 'CAPTAIN' && session.user.role !== 'ORGANISER') {
      return NextResponse.json(
        { error: 'Only captains and organisers can create teams' },
        { status: 403 }
      )
    }

    const body = await req.json()
    const { name, sport, city, description, visibility } = body

    if (!name || !sport || !city) {
      return NextResponse.json(
        { error: 'name, sport, and city are required' },
        { status: 400 }
      )
    }

    // Validate enum values match schema exactly
    const validSports = ['CRICKET', 'FOOTBALL', 'BASKETBALL']
    const validVisibility = ['PUBLIC', 'INVITE_ONLY']

    if (!validSports.includes(sport)) {
      return NextResponse.json({ error: 'Invalid sport' }, { status: 400 })
    }

    const teamVisibility = validVisibility.includes(visibility)
      ? visibility
      : 'PUBLIC'

    // Create team - use EXACT field names from schema.prisma
    const team = await prisma.team.create({
      data: {
        name,
        sport,
        city,
        description: description || null,
        visibility: teamVisibility,
        captain_id: session.user.id,
      },
    })

    // Auto-approve captain as member
    await prisma.teamMembership.create({
      data: {
        team_id: team.id,
        user_id: session.user.id,
        status: 'APPROVED',
        joined_at: new Date(),
      },
    })

    return NextResponse.json({ data: team }, { status: 201 })
  } catch (error: any) {
    console.error('[POST /api/teams] FULL ERROR:', error)
    console.error('[POST /api/teams] message:', error?.message)
    console.error('[POST /api/teams] code:', error?.code)

    // Common Prisma errors
    if (error?.code === 'P2002') {
      return NextResponse.json(
        { error: 'A team with this name already exists' },
        { status: 400 }
      )
    }
    if (error?.code === 'P2003') {
      return NextResponse.json(
        { error: 'Invalid reference - check captainId' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error', detail: error?.message },
      { status: 500 }
    )
  }
}
