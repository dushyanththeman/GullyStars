import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { RSVPResponse } from '@prisma/client'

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
    const { response } = await req.json()

    if (!Object.values(RSVPResponse).includes(response)) {
      return NextResponse.json({ error: 'Invalid response' }, { status: 400 })
    }

    // Verify training session exists
    const trainingSession = await prisma.trainingSession.findUnique({
      where: { id }
    })

    if (!trainingSession) {
      return NextResponse.json({ error: 'Training session not found' }, { status: 404 })
    }

    // Upsert RSVP
    const rsvp = await prisma.trainingRSVP.upsert({
      where: {
        session_id_user_id: {
          session_id: id,
          user_id: session.user.id,
        }
      },
      update: {
        response,
      },
      create: {
        session_id: id,
        user_id: session.user.id,
        response,
      }
    })

    return NextResponse.json({ data: rsvp })
  } catch (error) {
    console.error('Training RSVP error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
