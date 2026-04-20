'use client'
import React from 'react'

interface AttendanceCountProps {
  going: number
  maybe: number
  notGoing: number
}

export default function AttendanceCount({ going, maybe, notGoing }: AttendanceCountProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-[#AAFF00]" />
        <span className="font-display text-sm text-[#AAFF00]">
          {going} Going
        </span>
      </div>
      
      <span className="text-[#888]">·</span>
      
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-[#FF6B00]" />
        <span className="font-display text-sm text-[#FF6B00]">
          {maybe} Maybe
        </span>
      </div>
      
      <span className="text-[#888]">·</span>
      
      <div className="flex items-center gap-1">
        <div className="w-2 h-2 rounded-full bg-[#EF4444]" />
        <span className="font-display text-sm text-[#EF4444]">
          {notGoing} Out
        </span>
      </div>
    </div>
  )
}
