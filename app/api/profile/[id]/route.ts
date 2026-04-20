import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (!id || id === 'undefined') {
      return NextResponse.json({ error: 'Valid user ID required' }, { status: 400 })
    }

    // Step 1: fetch just the user first (simplest possible query)
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        avatar_url: true,
        bio: true,
        created_at: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 })
    }

    // Step 2: fetch memberships separately (safer than nested include)
    let memberships: any[] = []
    try {
      memberships = await prisma.teamMembership.findMany({
        where: { user_id: id, status: 'APPROVED' },
        include: {
          team: {
            select: { id: true, name: true, sport: true, logo_url: true }
          },
        },
      })
    } catch (membershipError: any) {
      console.error('[profile] memberships query failed:', membershipError?.message)
    }

    // Step 3: fetch stats separately
    let stats: any[] = []
    try {
      stats = await prisma.playerStat.findMany({
        where: { user_id: id },
      })
    } catch (statsError: any) {
      console.error('[profile] stats query failed:', statsError?.message)
    }

    // Step 4: aggregate stats by sport
    const statsBySport: Record<string, any> = {}
    for (const stat of stats) {
      if (!statsBySport[stat.sport]) {
        statsBySport[stat.sport] = {
          sport: stat.sport,
          cricket_runs: 0,
          cricket_wickets: 0,
          cricket_catches: 0,
          cricket_stumpings: 0,
          football_goals: 0,
          football_assists: 0,
          football_yellow_cards: 0,
          football_red_cards: 0,
          football_clean_sheets: 0,
          basketball_points: 0,
          basketball_rebounds: 0,
          basketball_assists: 0,
          basketball_steals: 0,
          basketball_blocks: 0,
        }
      }
      const s = statsBySport[stat.sport]
      s.cricket_runs += stat.cricket_runs || 0
      s.cricket_wickets += stat.cricket_wickets || 0
      s.cricket_catches += stat.cricket_catches || 0
      s.cricket_stumpings += stat.cricket_stumpings || 0
      s.football_goals += stat.football_goals || 0
      s.football_assists += stat.football_assists || 0
      s.football_yellow_cards += stat.football_yellow_cards || 0
      s.football_red_cards += stat.football_red_cards || 0
      s.football_clean_sheets += stat.football_clean_sheets || 0
      s.basketball_points += stat.basketball_points || 0
      s.basketball_rebounds += stat.basketball_rebounds || 0
      s.basketball_assists += stat.basketball_assists || 0
      s.basketball_steals += stat.basketball_steals || 0
      s.basketball_blocks += stat.basketball_blocks || 0
    }

    return NextResponse.json({
      data: {
        ...user,
        teams: memberships,
        stats: Object.values(statsBySport),
      }
    })
  } catch (error: any) {
    console.error('[GET /api/profile/[id]] FULL ERROR:', {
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