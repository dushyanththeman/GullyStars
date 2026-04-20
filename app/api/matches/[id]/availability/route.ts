import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { RSVPResponse } from '@prisma/client'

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
    const { available } = await req.json()

    if (!Object.values(RSVPResponse).includes(available)) {
      return NextResponse.json({ error: 'Invalid availability response' }, { status: 400 })
    }

    // Verify match exists
    const match = await prisma.match.findUnique({
      where: { id }
    })

    if (!match) {
      return NextResponse.json({ error: 'Match not found' }, { status: 404 })
    }

    // Upsert availability
    const availability = await prisma.matchAvailability.upsert({
      where: {
        match_id_user_id: {
          match_id: id,
          user_id: session.user.id,
        }
      },
      update: {
        available,
      },
      create: {
        match_id: id,
        user_id: session.user.id,
        available,
      }
    })

    return NextResponse.json({ data: availability })
  } catch (error) {
    console.error('Match availability error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
