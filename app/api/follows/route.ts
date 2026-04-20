import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      // Return empty array instead of 401 so pages don't crash
      return NextResponse.json({ data: [] })
    }

    const { searchParams } = new URL(req.url)
    const entityType = searchParams.get('entityType')
    const entityId = searchParams.get('entityId')

    // Single follow check
    if (entityType && entityId) {
      const follow = await prisma.follow.findFirst({
        where: {
          follower_id: session.user.id,
          entity_type: entityType as any,
          entity_id: entityId,
        },
      })
      return NextResponse.json({ data: { following: !!follow } })
    }

    // All follows for current user
    const follows = await prisma.follow.findMany({
      where: { follower_id: session.user.id },
    })

    return NextResponse.json({ data: follows })
  } catch (error: any) {
    console.error('[GET /api/follows] ERROR:', {
      message: error?.message,
      code: error?.code,
      meta: error?.meta,
    })
    // Return empty array — never crash the page over follows
    return NextResponse.json({ data: [] })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await req.json()
    const { entityType, entityId } = body

    if (!entityType || !entityId) {
      return NextResponse.json(
        { error: 'entityType and entityId are required' },
        { status: 400 }
      )
    }

    const validEntityTypes = ['TEAM', 'TOURNAMENT']
    if (!validEntityTypes.includes(entityType)) {
      return NextResponse.json({ error: 'Invalid entityType' }, { status: 400 })
    }

    // Check if already following
    const existing = await prisma.follow.findFirst({
      where: {
        follower_id: session.user.id,
        entity_type: entityType as any,
        entity_id: entityId,
      },
    })

    if (existing) {
      // Unfollow
      await prisma.follow.delete({ where: { id: existing.id } })
      return NextResponse.json({ data: { following: false } })
    }

    // Follow
    await prisma.follow.create({
      data: {
        follower_id: session.user.id,
        entity_type: entityType as any,
        entity_id: entityId,
      },
    })

    return NextResponse.json({ data: { following: true } })
  } catch (error: any) {
    console.error('[POST /api/follows] ERROR:', {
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
