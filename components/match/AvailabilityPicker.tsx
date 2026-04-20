'use client'
import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { RSVPResponse } from '@prisma/client'

interface AvailabilityPickerProps {
  matchId: string
  currentAvailability: RSVPResponse | null
  onUpdate: (response: RSVPResponse) => void
  counts?: {
    going: number
    maybe: number
    notGoing: number
  }
}

const availabilityOptions = [
  { value: RSVPResponse.GOING as string, label: 'Going', emoji: 'Going', color: '#AAFF00' },
  { value: RSVPResponse.MAYBE as string, label: 'Maybe', emoji: 'Maybe', color: '#FF6B00' },
  { value: RSVPResponse.NOT_GOING as string, label: "Can't make it", emoji: "Out", color: '#EF4444' },
]

export default function AvailabilityPicker({
  matchId,
  currentAvailability,
  onUpdate,
  counts = { going: 0, maybe: 0, notGoing: 0 }
}: AvailabilityPickerProps) {
  const [loading, setLoading] = useState(false)

  const handleAvailabilityChange = async (response: RSVPResponse) => {
    if (response === currentAvailability) return

    setLoading(true)
    try {
      const res = await fetch(`/api/matches/${matchId}/availability`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ available: response }),
      })

      if (res.ok) {
        onUpdate(response)
      }
    } catch (error) {
      console.error('Failed to update availability:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Title */}
      <h3 className="font-display text-2xl text-text-primary text-center">
        ARE YOU PLAYING?
      </h3>

      {/* Options */}
      <div className="flex gap-2">
        {availabilityOptions.map((option) => {
          const isSelected = currentAvailability === option.value
          const count = option.value === RSVPResponse.GOING ? counts.going :
                        option.value === RSVPResponse.MAYBE ? counts.maybe :
                        counts.notGoing

          return (
            <motion.button
              key={option.value}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleAvailabilityChange(option.value as RSVPResponse)}
              disabled={loading}
              className="flex-1 min-h-[44px] rounded-xl border-2 font-medium text-sm transition-all"
              style={{
                borderColor: isSelected ? option.color : '#2A2A2A',
                background: isSelected ? option.color : '#1E1E1E',
                color: isSelected ? '#000' : '#888',
              }}
            >
              <div className="text-center">
                <div className="text-lg mb-1">
                  {option.value === RSVPResponse.GOING ? 'Going' :
                   option.value === RSVPResponse.MAYBE ? 'Maybe' : "Out"}
                </div>
                <div className="text-xs opacity-75">
                  {count} {count === 1 ? 'person' : 'people'}
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>

      {/* Counts Summary */}
      <div className="flex justify-center gap-4 text-xs">
        <span className="text-[#AAFF00]">{counts.going} Going</span>
        <span className="text-[#FF6B00]">{counts.maybe} Maybe</span>
        <span className="text-[#EF4444]">{counts.notGoing} Out</span>
      </div>
    </div>
  )
}
