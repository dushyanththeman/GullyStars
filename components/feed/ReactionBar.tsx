import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { ReactionEmoji } from '@/types'

interface ReactionBarProps {
  postId: string
  initialCount?: number  // make optional with default
}

const ReactionBar: React.FC<ReactionBarProps> = ({ postId, initialCount = 0 }) => {
  // Safety check at the top
  if (!postId) return null
  
  const [selectedReaction, setSelectedReaction] = useState<ReactionEmoji | null>(null)
  const [count, setCount] = useState(initialCount)
  const [isLoading, setIsLoading] = useState(false)

  const reactions = [
    { emoji: '🔥', type: ReactionEmoji.FIRE, label: 'Fire' },
    { emoji: '❤️', type: ReactionEmoji.HEART, label: 'Heart' },
    { emoji: '👏', type: ReactionEmoji.CLAP, label: 'Clap' },
    { emoji: '🐐', type: ReactionEmoji.GOAT, label: 'GOAT' },
  ]

  const handleReaction = async (reactionType: ReactionEmoji) => {
    if (isLoading) return

    setIsLoading(true)

    try {
      const response = await fetch(`/api/posts/${postId}/react`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ emoji: reactionType }),
      })

      if (response.ok) {
        if (selectedReaction === reactionType) {
          // Remove reaction
          setSelectedReaction(null)
          setCount(count - 1)
        } else {
          // Add or change reaction
          setSelectedReaction(reactionType)
          if (selectedReaction) {
            // Changing reaction, count stays the same
          } else {
            // Adding new reaction
            setCount(count + 1)
          }
        }
      }
    } catch (error) {
      console.error('Failed to react to post:', error)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center justify-between pt-3 border-t border-border">
      <div className="flex items-center space-x-1">
        {reactions.map((reaction) => (
          <motion.button
            key={reaction.type}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleReaction(reaction.type)}
            disabled={isLoading}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg transition-colors ${
              selectedReaction === reaction.type
                ? 'bg-accent-green/20 text-accent-green'
                : 'bg-surface-2 text-text-secondary hover:text-text-primary'
            } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            <span className="text-sm">{reaction.emoji}</span>
          </motion.button>
        ))}
      </div>
      
      {count > 0 && (
        <span className="text-xs text-text-secondary">
          {count} {count === 1 ? 'reaction' : 'reactions'}
        </span>
      )}
    </div>
  )
}

export { ReactionBar }
