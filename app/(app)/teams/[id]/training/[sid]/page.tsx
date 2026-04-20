'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { ArrowLeft, Calendar, MapPin, User } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { Avatar } from '@/components/ui/Avatar'
import RSVPButton from '@/components/training/RSVPButton'
import AttendanceCount from '@/components/training/AttendanceCount'
import { RSVPResponse } from '@prisma/client'

interface TrainingSession {
  id: string
  title: string
  date: string
  time: string
  location: string
  notes?: string | null
  team: {
    id: string
    name: string
    sport: string
  }
  creator: {
    id: string
    name: string
    avatar_url?: string | null
  }
  rsvps: Array<{
    user: {
      id: string
      name: string
      avatar_url?: string | null
    }
    response: RSVPResponse
  }>
  _count: {
    going: number
    maybe: number
    notGoing: number
    total: number
  }
}

export default function TrainingSessionDetailPage() {
  const { data: session } = useSession()
  const params = useParams()
  const router = useRouter()
  const [sessionData, setSessionData] = useState<TrainingSession | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (params.id && params.sid) {
      fetchSession()
    }
  }, [params.id, params.sid])

  const fetchSession = async () => {
    setLoading(true)
    try {
      const response = await fetch(`/api/training/${params.sid}`)
      if (response.ok) {
        const data = await response.json()
        setSessionData(data.data)
      }
    } catch (error) {
      console.error('Failed to fetch training session:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleRSVPUpdate = (response: RSVPResponse) => {
    if (sessionData) {
      // Update the current user's RSVP in the local state
      const updatedRsvps = sessionData.rsvps.map(rsvp => 
        rsvp.user.id === session?.user?.id 
          ? { ...rsvp, response }
          : rsvp
      )

      // If user didn't have an RSVP before, add one
      if (!updatedRsvps.some(rsvp => rsvp.user.id === session?.user?.id)) {
        updatedRsvps.push({
          user: { id: session?.user?.id || '', name: session?.user?.name || '', avatar_url: null },
          response
        })
      }

      setSessionData({
        ...sessionData,
        rsvps: updatedRsvps,
        _count: {
          ...sessionData._count,
          going: response === RSVPResponse.GOING ? sessionData._count.going + 1 : sessionData._count.going,
          maybe: response === RSVPResponse.MAYBE ? sessionData._count.maybe + 1 : sessionData._count.maybe,
          notGoing: response === RSVPResponse.NOT_GOING ? sessionData._count.notGoing + 1 : sessionData._count.notGoing,
        }
      })
    }
  }

  const formatDate = (dateString: string, timeString: string) => {
    const date = new Date(dateString)
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
    return `${date.toLocaleDateString('en-US', options)} at ${timeString}`
  }

  const currentResponse = sessionData?.rsvps.find(rsvp => rsvp.user.id === session?.user?.id)?.response || null

  if (loading) {
    return (
      <div className="p-4">
        <div className="skeleton h-8 w-32 rounded-lg mb-4" />
        <div className="skeleton h-32 w-full rounded-xl mb-4" />
        <div className="skeleton h-20 w-full rounded-xl mb-4" />
        <div className="space-y-2">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-12 w-full rounded-lg" />
          ))}
        </div>
      </div>
    )
  }

  if (!sessionData) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-text-secondary">Training session not found</p>
      </div>
    )
  }

  // Sort RSVPs by response
  const sortedRsvps = [...sessionData.rsvps].sort((a, b) => {
    const order = { GOING: 0, MAYBE: 1, NOT_GOING: 2 }
    const aOrder = a.user.id === session?.user?.id ? -1 : order[a.response] || 3
    const bOrder = b.user.id === session?.user?.id ? -1 : order[b.response] || 3
    return aOrder - bOrder
  })

  return (
    <div className="pb-24">
      <PageHeader
        title={sessionData.title}
        back
        actions={
          <button
            onClick={() => router.push(`/teams/${params.id}`)}
            className="p-2 rounded-lg hover:bg-surface-2 transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-text-primary" />
          </button>
        }
      />

      <div className="p-4 space-y-6">
        {/* Session Info Card */}
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
          <div className="space-y-3">
            <div className="flex items-center gap-2 text-text-primary">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(sessionData.date, sessionData.time)}</span>
            </div>
            
            <div className="flex items-center gap-2 text-text-primary">
              <MapPin className="w-4 h-4" />
              <span>{sessionData.location}</span>
            </div>

            {sessionData.notes && (
              <div className="text-text-secondary text-sm">
                <p>{sessionData.notes}</p>
              </div>
            )}

            <div className="flex items-center gap-2 text-[#888] text-sm">
              <User className="w-4 h-4" />
              <span>Created by {sessionData.creator.name}</span>
            </div>
          </div>
        </div>

        {/* Attendance Count */}
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
          <h3 className="font-display text-lg text-text-primary mb-3">Attendance</h3>
          <AttendanceCount
            going={sessionData._count.going}
            maybe={sessionData._count.maybe}
            notGoing={sessionData._count.notGoing}
          />
        </div>

        {/* RSVP Button */}
        {session && (
          <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
            <h3 className="font-display text-lg text-text-primary mb-3">Your Response</h3>
            <RSVPButton
              sessionId={sessionData.id}
              currentResponse={currentResponse}
              onUpdate={handleRSVPUpdate}
            />
          </div>
        )}

        {/* Player Responses */}
        <div className="bg-[#141414] border border-[#2A2A2A] rounded-xl p-4">
          <h3 className="font-display text-lg text-text-primary mb-3">Team Responses</h3>
          <div className="space-y-2">
            {sortedRsvps.map((rsvp) => {
              const responseColors = {
                GOING: 'bg-[#AAFF00]/20 text-[#AAFF00]',
                MAYBE: 'bg-[#FF6B00]/20 text-[#FF6B00]',
                NOT_GOING: 'bg-[#EF4444]/20 text-[#EF4444]',
              }

              return (
                <motion.div
                  key={rsvp.user.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="flex items-center justify-between p-2 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <Avatar
                      src={rsvp.user.avatar_url}
                      name={rsvp.user.name}
                      size="sm"
                    />
                    <span className="text-text-primary text-sm">
                      {rsvp.user.name}
                      {rsvp.user.id === session?.user?.id && ' (You)'}
                    </span>
                  </div>
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      rsvp.response === 'GOING' ? 'bg-[#AAFF00]/20 text-[#AAFF00]' :
                      rsvp.response === 'MAYBE' ? 'bg-[#FF6B00]/20 text-[#FF6B00]' :
                      'bg-[#EF4444]/20 text-[#EF4444]'
                    }`}
                  >
                    {rsvp.response === 'GOING' ? 'Going' :
                     rsvp.response === 'MAYBE' ? 'Maybe' : 'Out'}
                  </span>
                </motion.div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
