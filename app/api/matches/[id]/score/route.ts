import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { generateMatchSummary } from '@/lib/groq'

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { scoreA, scoreB } = await req.json()

    if (typeof scoreA !== 'number' || typeof scoreB !== 'number') {
      return NextResponse.json({ error: 'Invalid scores' }, { status: 400 })
    }

    // Get match and verify captain
    const match = await prisma.match.findUnique({
      where: { id },
      include: {
        team_a: { select: { captain_id: true } },
        team_b: { select: { captain_id: true } },
        tournament: true,
      }
    })

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 })
    }

    // Only captains can submit scores
    if (session.user.id !== match.team_a.captain_id && session.user.id !== match.team_b.captain_id) {
      return NextResponse.json({ error: 'Only team captains can submit scores' }, { status: 403 })
    }

    // Update match with scores and status
    const updatedMatch = await prisma.match.update({
      where: { id },
      data: {
        score_a: scoreA,
        score_b: scoreB,
        status: 'COMPLETED',
      },
      include: {
        team_a: { select: { id: true, name: true } },
        team_b: { select: { id: true, name: true } },
        tournament: true,
      }
    })

    // Update standings if this is a tournament match
    if (match.tournament_id && match.tournament?.format === 'ROUND_ROBIN') {
      // Update or create standings for both teams
      const teamAStanding = await prisma.standing.upsert({
        where: {
          tournament_id_team_id: {
            tournament_id: match.tournament_id,
            team_id: match.team_a_id,
          }
        },
        update: {
          played: { increment: 1 },
          won: scoreA > scoreB ? { increment: 1 } : undefined,
          lost: scoreA < scoreB ? { increment: 1 } : undefined,
          drawn: scoreA === scoreB ? { increment: 1 } : undefined,
          points: scoreA > scoreB ? { increment: 3 } : scoreA === scoreB ? { increment: 1 } : undefined,
          goal_difference: { increment: scoreA - scoreB },
        },
        create: {
          tournament_id: match.tournament_id,
          team_id: match.team_a_id,
          played: 1,
          won: scoreA > scoreB ? 1 : 0,
          lost: scoreA < scoreB ? 1 : 0,
          drawn: scoreA === scoreB ? 1 : 0,
          points: scoreA > scoreB ? 3 : scoreA === scoreB ? 1 : 0,
          goal_difference: scoreA - scoreB,
        }
      })

      const teamBStanding = await prisma.standing.upsert({
        where: {
          tournament_id_team_id: {
            tournament_id: match.tournament_id,
            team_id: match.team_b_id,
          }
        },
        update: {
          played: { increment: 1 },
          won: scoreB > scoreA ? { increment: 1 } : undefined,
          lost: scoreB < scoreA ? { increment: 1 } : undefined,
          drawn: scoreA === scoreB ? { increment: 1 } : undefined,
          points: scoreB > scoreA ? { increment: 3 } : scoreA === scoreB ? { increment: 1 } : undefined,
          goal_difference: { increment: scoreB - scoreA },
        },
        create: {
          tournament_id: match.tournament_id,
          team_id: match.team_b_id,
          played: 1,
          won: scoreB > scoreA ? 1 : 0,
          lost: scoreB < scoreA ? 1 : 0,
          drawn: scoreA === scoreB ? 1 : 0,
          points: scoreB > scoreA ? 3 : scoreA === scoreB ? 1 : 0,
          goal_difference: scoreB - scoreA,
        }
      })
    }

    // Generate AI summary
    const summary = await generateMatchSummary({
      teamA: updatedMatch.team_a.name,
      teamB: updatedMatch.team_b.name,
      scoreA: scoreA,
      scoreB: scoreB,
      sport: updatedMatch.sport,
      venue: updatedMatch.venue,
    })

    // Save AI summary to match
    const finalMatch = await prisma.match.update({
      where: { id },
      data: { ai_summary: summary }
    })

    return NextResponse.json({ 
      data: { 
        ...finalMatch,
        ai_summary: summary 
      }
    })
  } catch (error) {
    console.error('Match score submission error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
