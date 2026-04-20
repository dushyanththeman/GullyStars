import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { formatDistanceToNow } from 'date-fns'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { ReactionBar } from './ReactionBar'
import { Post, Team } from '@/types'

interface PostCardProps {
  post: Post & {
    author: any
    team: Team
    _count: {
      reactions: number
    }
  }
  index: number
}

const PostCard: React.FC<PostCardProps> = ({ post, index }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  
  // Safety check at the top
  if (!post || !post.id) return null
  
  const timeAgo = formatDistanceToNow(new Date(post.created_at), { addSuffix: true })
  const shouldTruncate = post.caption?.length > 150
  const displayCaption = isExpanded || !shouldTruncate 
    ? post.caption 
    : post.caption?.slice(0, 150) + '...'

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className="bg-surface border border-border rounded-lg overflow-hidden"
    >
      {/* Header */}
      <div className="p-4">
        <div className="flex items-center space-x-3 mb-3">
          <Avatar
            src={post.author?.avatar_url}
            name={post.author?.name ?? 'Unknown'}
            size="sm"
          />
          <div className="flex-1">
            <div className="flex items-center space-x-2">
              <h4 className="font-semibold text-text-primary text-sm">
                {post.author?.name ?? 'Unknown'}
              </h4>
              <Badge sport={post.team?.sport ?? 'FOOTBALL'} size="sm" />
            </div>
            <div className="flex items-center space-x-2 text-xs text-text-secondary">
              <span>{post.team?.name ?? 'Unknown Team'}</span>
              <span>·</span>
              <span>{timeAgo}</span>
            </div>
          </div>
        </div>

        {/* Caption */}
        <div className="mb-3">
          <p className="text-text-primary text-sm leading-relaxed">
            {displayCaption}
            {shouldTruncate && (
              <button
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-accent-green hover:text-accent-green/80 ml-1 text-xs font-medium"
              >
                {isExpanded ? 'Show less' : 'Read more'}
              </button>
            )}
          </p>
        </div>

        {/* Media */}
        {(post.media_urls?.length ?? 0) > 0 && (
          <div className="mb-3">
            {post.media_type === 'IMAGE' ? (
              <img
                src={post.media_urls?.[0] ?? ''}
                alt="Post media"
                className="w-full rounded-lg object-cover"
                style={{ maxHeight: '300px', objectFit: 'cover' }}
              />
            ) : (
              <video
                controls
                className="w-full rounded-lg"
                style={{ maxHeight: '300px' }}
              >
                <source src={post.media_urls?.[0] ?? ''} type="video/mp4" />
                Your browser does not support the video tag.
              </video>
            )}
          </div>
        )}

        {/* Reactions */}
        <ReactionBar
          postId={post.id}
          initialCount={post._count?.reactions ?? post.reactions?.length ?? 0}
        />
      </div>
    </motion.div>
  )
}

export { PostCard }
