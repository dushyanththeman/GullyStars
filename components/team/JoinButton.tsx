'use client'
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { Button } from '@/components/ui/Button'

interface JoinButtonProps {
  teamId: string
  currentStatus: 'PENDING' | 'APPROVED' | null
  onStatusChange?: (newStatus: 'PENDING' | 'APPROVED' | null) => void
}

export default function JoinButton({ teamId, currentStatus, onStatusChange }: JoinButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleJoin = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/teams/${teamId}/join`, {
        method: 'POST'
      })
      
      if (response.ok) {
        const data = await response.json()
        onStatusChange?.(data.data?.status || 'PENDING')
      }
    } catch (error) {
      console.error('Failed to join team:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLeave = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/teams/${teamId}/leave`, {
        method: 'POST'
      })
      
      if (response.ok) {
        onStatusChange?.(null)
      }
    } catch (error) {
      console.error('Failed to leave team:', error)
    } finally {
      setLoading(false)
    }
  }

  if (currentStatus === 'PENDING') {
    return (
      <Button
        disabled
        variant="secondary"
        size="sm"
        className="min-h-[44px]"
      >
        {loading ? 'Sending...' : 'Request Sent'}
      </Button>
    )
  }

  if (currentStatus === 'APPROVED') {
    return (
      <Button
        onClick={handleLeave}
        disabled={loading}
        variant="ghost"
        size="sm"
        className="min-h-[44px] text-red-400 hover:text-red-300 hover:bg-red-400/10"
      >
        {loading ? 'Leaving...' : 'Leave Team'}
      </Button>
    )
  }

  return (
    <motion.div
      whileTap={{ scale: 0.95 }}
    >
      <Button
        onClick={handleJoin}
        disabled={loading}
        variant="primary"
        size="sm"
        className="min-h-[44px]"
      >
        {loading ? 'Joining...' : 'Join Team'}
      </Button>
    </motion.div>
  )
}
