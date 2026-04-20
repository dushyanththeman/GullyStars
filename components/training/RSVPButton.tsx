'use client'
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { RSVPResponse } from '@prisma/client'

interface RSVPButtonProps {
  sessionId: string
  currentResponse: RSVPResponse | null
  onUpdate: (response: RSVPResponse) => void
}

const responseOptions = [
  { value: RSVPResponse.GOING, label: 'Going', color: '#AAFF00' },
  { value: RSVPResponse.MAYBE, label: 'Maybe', color: '#FF6B00' },
  { value: RSVPResponse.NOT_GOING, label: "Can't make it", color: '#EF4444' },
]

export default function RSVPButton({ sessionId, currentResponse, onUpdate }: RSVPButtonProps) {
  const [loading, setLoading] = useState(false)

  const handleResponse = async (response: RSVPResponse) => {
    if (response === currentResponse) return

    setLoading(true)
    try {
      const res = await fetch(`/api/training/${sessionId}/rsvp`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ response }),
      })

      if (res.ok) {
        onUpdate(response)
      }
    } catch (error) {
      console.error('Failed to update RSVP:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex gap-2">
      {responseOptions.map((option) => {
        const isSelected = currentResponse === option.value

        return (
          <motion.button
            key={option.value}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleResponse(option.value)}
            disabled={loading}
            className="flex-1 min-h-[44px] rounded-xl font-medium text-sm transition-all"
            style={{
              background: isSelected ? option.color : '#1E1E1E',
              color: isSelected ? '#000' : '#888',
              border: isSelected ? 'none' : '1px solid #2A2A2A',
            }}
          >
            {option.label}
          </motion.button>
        )
      })}
    </div>
  )
}
