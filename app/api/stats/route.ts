import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { Sport } from '@prisma/client'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const userId = searchParams.get('userId')
    const sport = searchParams.get('sport') as Sport

    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 })
    }

    const whereClause: any = { user_id: userId }
    if (sport) {
      whereClause.sport = sport
    }

    const stats = await prisma.playerStat.findMany({
      where: whereClause,
      orderBy: { id: 'desc' }
    })

    // Aggregate totals by sport
    const aggregatedStats = stats.reduce((acc, stat) => {
      if (!acc[stat.sport]) {
        acc[stat.sport] = {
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
          matches: 0,
        }
      }

      const sportStats = acc[stat.sport]
      sportStats.cricket_runs += stat.cricket_runs || 0
      sportStats.cricket_wickets += stat.cricket_wickets || 0
      sportStats.cricket_catches += stat.cricket_catches || 0
      sportStats.cricket_stumpings += stat.cricket_stumpings || 0
      sportStats.football_goals += stat.football_goals || 0
      sportStats.football_assists += stat.football_assists || 0
      sportStats.football_yellow_cards += stat.football_yellow_cards || 0
      sportStats.football_red_cards += stat.football_red_cards || 0
      sportStats.football_clean_sheets += stat.football_clean_sheets || 0
      sportStats.basketball_points += stat.basketball_points || 0
      sportStats.basketball_rebounds += stat.basketball_rebounds || 0
      sportStats.basketball_assists += stat.basketball_assists || 0
      sportStats.basketball_steals += stat.basketball_steals || 0
      sportStats.basketball_blocks += stat.basketball_blocks || 0
      sportStats.matches += 1

      return acc
    }, {} as any)

    return NextResponse.json({ data: aggregatedStats })
  } catch (error) {
    console.error('Stats fetch error:', error)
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

    const { userId, teamId, sport, matchId, ...sportStats } = await req.json()

    if (!userId || !teamId || !sport || !matchId) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
    }

    // Check if stats already exist for this user and match
    const existingStats = await prisma.playerStat.findFirst({
      where: {
        user_id: userId,
        match_id: matchId,
      }
    })

    let stats
    if (existingStats) {
      // Update existing stats
      stats = await prisma.playerStat.update({
        where: { id: existingStats.id },
        data: sportStats,
      })
    } else {
      // Create new stats
      stats = await prisma.playerStat.create({
        data: {
          user_id: userId,
          team_id: teamId,
          sport,
          match_id: matchId,
          ...sportStats,
        }
      })
    }

    return NextResponse.json({ data: stats })
  } catch (error) {
    console.error('Stats submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
