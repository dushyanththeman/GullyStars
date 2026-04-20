'use client'

import React from 'react'
import { BottomNav } from '@/components/layout/BottomNav'
import Navbar from '@/components/layout/Navbar' // optional but recommended

export default function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="min-h-screen bg-bg pb-16">
      <Navbar /> {/* optional */}
      {children}
      <BottomNav />
    </div>
  )
}