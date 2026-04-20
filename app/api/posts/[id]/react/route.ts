import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'
import { ReactionEmoji } from '@/types'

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
    const { emoji } = await req.json()
    const postId = id

    if (!emoji || !Object.values(ReactionEmoji).includes(emoji)) {
      return NextResponse.json(
        { error: 'Invalid emoji' },
        { status: 400 }
      )
    }

    // Check if user already reacted to this post
    const existingReaction = await prisma.reaction.findUnique({
      where: {
        post_id_user_id: {
          post_id: postId,
          user_id: session.user.id,
        }
      }
    })

    if (existingReaction) {
      if (existingReaction.emoji === emoji) {
        // Remove reaction if same emoji
        await prisma.reaction.delete({
          where: {
            id: existingReaction.id
          }
        })
        return NextResponse.json({ 
          message: 'Reaction removed',
          action: 'removed'
        })
      } else {
        // Update reaction if different emoji
        await prisma.reaction.update({
          where: {
            id: existingReaction.id
          },
          data: {
            emoji: emoji as ReactionEmoji
          }
        })
        return NextResponse.json({ 
          message: 'Reaction updated',
          action: 'updated'
        })
      }
    } else {
      // Add new reaction
      await prisma.reaction.create({
        data: {
          post_id: postId,
          user_id: session.user.id,
          emoji: emoji as ReactionEmoji,
        }
      })
      return NextResponse.json({ 
        message: 'Reaction added',
        action: 'added'
      })
    }
  } catch (error) {
    console.error('Reaction error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
