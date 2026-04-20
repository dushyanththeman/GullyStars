import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { generatePlayerInsight } from '@/lib/groq'

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { userId, sport, stats, playerName } = await req.json()

    if (!userId || !sport || !playerName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Generate AI insight
    const insight = await generatePlayerInsight({
      playerName,
      sport,
      stats: stats || {}
    })

    return NextResponse.json({
      data: { insight }
    })
  } catch (error) {
    console.error('Player insight error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
