import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import prisma from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const feed = searchParams.get('feed') === 'true'

    let posts

    if (feed) {
      // Get posts from teams the user follows OR is a member of
      const [follows, memberships] = await Promise.all([
        prisma.follow.findMany({
          where: {
            follower_id: session.user.id,
            entity_type: 'TEAM',
          },
          select: {
            entity_id: true,
          }
        }),
        prisma.teamMembership.findMany({
          where: {
            user_id: session.user.id,
            status: 'APPROVED',
          },
          select: {
            team_id: true,
          }
        })
      ])

      const followTeamIds = follows.map((f: any) => f.entity_id)
      const memberTeamIds = memberships.map((m: any) => m.team_id)
      const teamIds = [...new Set([...followTeamIds, ...memberTeamIds])]

      // If user has no follows AND no memberships, show all posts (discovery mode)
      const where = teamIds.length > 0
        ? { team_id: { in: teamIds } }
        : {}

      posts = await prisma.post.findMany({
        where,
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar_url: true,
            }
          },
          team: {
            select: {
              id: true,
              name: true,
              sport: true,
              logo_url: true,
            }
          },
          _count: {
            select: {
              reactions: true,
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        },
        take: 30,
      })
    } else {
      // Get all posts (or add other filters as needed)
      posts = await prisma.post.findMany({
        include: {
          author: {
            select: {
              id: true,
              name: true,
              avatar_url: true,
            }
          },
          team: {
            select: {
              id: true,
              name: true,
              sport: true,
              logo_url: true,
            }
          },
          reactions: true,
          _count: {
            select: {
              reactions: true,
            }
          }
        },
        orderBy: {
          created_at: 'desc'
        }
      })
    }

    return NextResponse.json({ data: posts })
  } catch (error) {
    console.error('Posts fetch error:', error)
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

    const { team_id, caption, media_urls, media_type } = await req.json()

    if (!team_id || !caption) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Check if user is captain of the team
    const team = await prisma.team.findUnique({
      where: { id: team_id }
    })

    if (!team || team.captain_id !== session.user.id) {
      return NextResponse.json(
        { error: 'Only team captains can create posts' },
        { status: 403 }
      )
    }

    const post = await prisma.post.create({
      data: {
        team_id,
        caption,
        media_urls: media_urls || [],
        media_type: media_type || 'IMAGE',
        author_id: session.user.id,
      },
      include: {
        author: {
          select: {
            id: true,
            name: true,
            avatar_url: true,
          }
        },
        team: {
          select: {
            id: true,
            name: true,
            sport: true,
          }
        },
        _count: {
          select: {
            reactions: true,
          }
        }
      }
    })

    return NextResponse.json({ data: post })
  } catch (error) {
    console.error('Post creation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
