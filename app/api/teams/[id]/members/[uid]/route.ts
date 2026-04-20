import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string; uid: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { id, uid } = await params
    // Verify requester is the team captain
    const team = await prisma.team.findUnique({ where: { id } })
    if (!team) {
      return NextResponse.json({ error: 'Team not found' }, { status: 404 })
    }
    if (team.captain_id !== session.user.id) {
      return NextResponse.json({ error: 'Only the captain can approve members' }, { status: 403 })
    }

    const { status } = await req.json()
    if (!['APPROVED', 'REJECTED'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })
    }

    const membership = await prisma.teamMembership.updateMany({
      where: { team_id: id, user_id: uid },
      data: { status },
    })

    // Notify the user of decision
    await prisma.notification.create({
      data: {
        user_id: uid,
        type: 'JOIN_REQUEST',
        title: status === 'APPROVED' ? 'Join Request Approved! \ud83c\udf89' : 'Join Request Declined',
        body: status === 'APPROVED'
          ? `You've been approved to join ${team.name}` 
          : `Your request to join ${team.name} was declined`,
        link: status === 'APPROVED' ? `/teams/${id}` : '/teams',
        read: false,
      },
    })

    return NextResponse.json({ data: { success: true, status } })
  } catch (error) {
    console.error('Member approval error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
