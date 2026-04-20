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
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    if (!id) {
      return NextResponse.json({ error: 'Team ID required' }, { status: 400 })
    }

    // Fetch team with NO includes first
    const team = await prisma.team.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        sport: true,
        description: true,
        logo_url: true,
        visibility: true,
        captain_id: true,
        city: true,
        created_at: true,
      },
    })

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    // Fetch captain separately
    let captain: any = null
    try {
      captain = await prisma.user.findUnique({
        where: { id: team.captain_id },
        select: { id: true, name: true, avatar_url: true },
      })
    } catch (e: any) {
      console.error('[team/[id]] captain fetch failed:', e?.message)
    }

    // Fetch members separately
    let members: any[] = []
    try {
      members = await prisma.teamMembership.findMany({
        where: { team_id: id },
        include: {
          user: {
            select: { id: true, name: true, role: true, avatar_url: true },
          },
        },
        orderBy: { joined_at: 'desc' },
      })
    } catch (e: any) {
      console.error('[team/[id]] members fetch failed:', e?.message)
    }

    // Fetch pending member requests
    const pendingMembers = members.filter(m => m.status === 'PENDING')
    const approvedMembers = members.filter(m => m.status === 'APPROVED')

    // Fetch recent posts for this team
    let posts: any[] = []
    try {
      posts = await prisma.post.findMany({
        where: { team_id: id },
        include: {
          author: { select: { id: true, name: true } },
          _count: { select: { reactions: true } },
        },
        orderBy: { created_at: 'desc' },
        take: 10,
      })
    } catch (e: any) {
      console.error('[team/[id]] posts fetch failed:', e?.message)
    }

    // Fetch upcoming matches
    let matches: any[] = []
    try {
      matches = await prisma.match.findMany({
        where: {
          OR: [
            { team_a_id: id },
            { team_b_id: id },
          ],
          status: { not: 'COMPLETED' },
        },
        include: {
          team_a: { select: { id: true, name: true } },
          team_b: { select: { id: true, name: true } },
        },
        orderBy: { date: 'asc' },
        take: 5,
      })
    } catch (e: any) {
      console.error('[team/[id]] matches fetch failed:', e?.message)
    }

    // Check if current user is a member
    const currentUserMembership = members.find(
      m => m.user_id === session.user.id
    )

    return NextResponse.json({
      data: {
        ...team,
        captain,
        members: approvedMembers,
        pendingMembers,
        posts,
        matches,
        memberCount: approvedMembers.length,
        currentUserMembership: currentUserMembership || null,
      }
    })
  } catch (error: any) {
    console.error('[GET /api/teams/[id]] ERROR:', {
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

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    const { name, sport, description, city, visibility } = await req.json()

    // Check if user is captain of the team
    const team = await prisma.team.findUnique({
      where: { id }
    })

    if (!team || team.captain_id !== session.user.id) {
      return NextResponse.json(
        { error: 'Only team captains can update teams' },
        { status: 403 }
      )
    }

    const updatedTeam = await prisma.team.update({
      where: { id },
      data: {
        name,
        sport,
        description,
        city,
        visibility,
      },
      include: {
        captain: {
          select: {
            id: true,
            name: true,
            avatar_url: true,
          }
        },
        _count: {
          select: {
            memberships: true,
          }
        }
      }
    })

    return NextResponse.json({ data: updatedTeam })
  } catch (error) {
    console.error('Team update error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id } = await params
    // Check if user is captain of the team
    const team = await prisma.team.findUnique({
      where: { id }
    })

    if (!team || team.captain_id !== session.user.id) {
      return NextResponse.json(
        { error: 'Only team captains can delete teams' },
        { status: 403 }
      )
    }

    await prisma.team.delete({
      where: { id }
    })

    return NextResponse.json({ message: 'Team deleted successfully' })
  } catch (error) {
    console.error('Team deletion error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
