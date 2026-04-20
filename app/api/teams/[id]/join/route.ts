import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { MembershipStatus } from '@/types'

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
    const teamId = id

    // Check if team exists and get visibility
    const team = await prisma.team.findUnique({
      where: { id: teamId },
      include: {
        _count: { select: { memberships: true } }
      }
    })

    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }

    // Captain cannot join their own team via this route
    if (team.captain_id === session.user.id) {
      return NextResponse.json({ error: 'You are the captain of this team' }, { status: 400 })
    }

    // Check if already a member or has pending request
    const existing = await prisma.teamMembership.findFirst({
      where: { team_id: teamId, user_id: session.user.id },
    })

    if (existing) {
      if (existing.status === 'APPROVED') {
        return NextResponse.json({ error: 'Already a member' }, { status: 400 })
      }
      if (existing.status === 'PENDING') {
        return NextResponse.json({ error: 'Request already pending' }, { status: 400 })
      }
      // If REJECTED, allow re-request
    }

    // KEY FIX: visibility check
    // PUBLIC team → auto-approve
    // INVITE_ONLY team → set PENDING, captain must approve
    const status = team.visibility === 'PUBLIC' ? 'APPROVED' : 'PENDING'

    const membership = existing
      ? await prisma.teamMembership.update({
          where: { id: existing.id },
          data: { status, joined_at: new Date() },
        })
      : await prisma.teamMembership.create({
          data: {
            team_id: teamId,
            user_id: session.user.id,
            status,
            joined_at: new Date(),
          },
        })

    // If INVITE_ONLY, create a notification for the captain
    if (team.visibility === 'INVITE_ONLY') {
      await prisma.notification.create({
        data: {
          user_id: team.captain_id,
          type: 'JOIN_REQUEST',
          title: 'New Join Request',
          body: `${session.user.name} wants to join ${team.name}`,
          link: `/teams/${team.id}`,
          read: false,
        },
      })
    }

    return NextResponse.json({
      data: {
        membership,
        message: status === 'APPROVED'
          ? 'Joined team successfully'
          : 'Join request sent — waiting for captain approval',
        status,
      }
    })
  } catch (error) {
    console.error('Team join error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
