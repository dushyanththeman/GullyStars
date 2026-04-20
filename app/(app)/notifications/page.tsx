'use client'
import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Bell, Trophy, Users, Calendar, CheckCheck } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageHeader } from '@/components/layout/PageHeader'
import { safeFetch } from '@/lib/utils'

interface Notification {
  id: string
  type: string
  title: string
  body: string
  read: boolean
  created_at: string
  link?: string
}

const notificationIcon = (type: string) => {
  switch (type) {
    case 'MATCH_RESULT': return <Trophy size={18} className="text-[#AAFF00]" />
    case 'TRAINING': return <Calendar size={18} className="text-[#FF6B00]" />
    case 'JOIN_REQUEST': return <Users size={18} className="text-[#8B5CF6]" />
    default: return <Bell size={18} className="text-[#888]" />
  }
}

const timeAgo = (date: string) => {
  const diff = Date.now() - new Date(date).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago` 
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago` 
  return `${Math.floor(hrs / 24)}d ago` 
}

const isToday = (date: string) => {
  const d = new Date(date)
  const now = new Date()
  return d.getDate() === now.getDate() && d.getMonth() === now.getMonth()
}

export default function NotificationsPage() {
  const { data: session } = useSession()
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchNotifications = async () => {
      const { data, error: fetchError } = await safeFetch('/api/notifications')
      if (fetchError) {
        setError(fetchError)
      } else {
        setNotifications(data || [])
      }
      setLoading(false)
    }
    fetchNotifications()
  }, [])

  const markAllRead = async () => {
    const { error } = await safeFetch('/api/notifications', { method: 'PUT' })
    if (!error) {
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    }
  }

  const today = notifications.filter(n => isToday(n.created_at))
  const earlier = notifications.filter(n => !isToday(n.created_at))
  const unreadCount = notifications.filter(n => !n.read).length

  if (loading) {
    return (
      <div className="p-4">
        <div className="flex justify-between items-center mb-6">
          <div className="skeleton h-8 w-40 rounded-lg" />
          <div className="skeleton h-8 w-24 rounded-lg" />
        </div>
        {[...Array(5)].map((_, i) => (
          <div key={i} className="skeleton h-20 w-full rounded-xl mb-3" />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="pb-24">
        <PageHeader title="NOTIFICATIONS" />
        <div className="p-4">
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mt-4">
            <p className="text-red-400 text-sm">Failed to load notifications</p>
            <button
              onClick={() => {
                setError(null)
                setLoading(true)
                const fetchNotifications = async () => {
                  const { data, error: fetchError } = await safeFetch('/api/notifications')
                  if (fetchError) {
                    setError(fetchError)
                  } else {
                    setNotifications(data || [])
                  }
                  setLoading(false)
                }
                fetchNotifications()
              }}
              className="mt-3 px-4 py-2 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-sm font-medium"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="pb-24">
      <div className="px-4 pt-4 flex items-center justify-between mb-6">
        <div>
          <h1 className="font-['Bebas_Neue'] text-3xl text-white tracking-wide">
            NOTIFICATIONS
          </h1>
          {unreadCount > 0 && (
            <p className="text-[#888] text-sm">{unreadCount} unread</p>
          )}
        </div>
        {unreadCount > 0 && (
          <button
            onClick={markAllRead}
            className="flex items-center gap-1.5 text-[#AAFF00] text-sm font-medium"
          >
            <CheckCheck size={16} />
            Mark all read
          </button>
        )}
      </div>

      {notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center mt-24 px-8 text-center">
          <div className="w-16 h-16 rounded-full bg-[#1E1E1E] flex items-center justify-center mb-4">
            <Bell size={28} className="text-[#444]" />
          </div>
          <h3 className="font-['Bebas_Neue'] text-xl text-white mb-2">
            YOU'RE ALL CAUGHT UP
          </h3>
          <p className="text-[#888] text-sm">
            No notifications yet. Follow teams to stay in the loop.
          </p>
        </div>
      ) : (
        <div className="px-4">
          {today.length > 0 && (
            <>
              <p className="text-[#888] text-xs uppercase tracking-widest mb-3 font-medium">
                Today
              </p>
              <AnimatePresence>
                {today.map((n, i) => (
                  <NotificationItem key={n.id} notification={n} index={i} />
                ))}
              </AnimatePresence>
            </>
          )}
          {earlier.length > 0 && (
            <>
              <p className="text-[#888] text-xs uppercase tracking-widest mb-3 mt-6 font-medium">
                Earlier
              </p>
              {earlier.map((n, i) => (
                <NotificationItem key={n.id} notification={n} index={i} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

function NotificationItem({ notification: n, index }: { notification: Notification, index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -10 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`flex items-start gap-3 p-4 rounded-xl mb-3 border transition-colors ${
        n.read
          ? 'bg-[#141414] border-[#2A2A2A]'
          : 'bg-[#1a1f14] border-[#AAFF00]/20'
      }`}
    >
      <div className="w-9 h-9 rounded-full bg-[#1E1E1E] flex items-center justify-center flex-shrink-0 mt-0.5">
        {notificationIcon(n.type)}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${n.read ? 'text-white' : 'text-[#AAFF00]'}`}>
          {n.title}
        </p>
        <p className="text-[#888] text-xs mt-0.5 leading-relaxed">{n.body}</p>
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="text-[#555] text-xs">
          {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
        {!n.read && (
          <div className="w-2 h-2 rounded-full bg-[#AAFF00]" />
        )}
      </div>
    </motion.div>
  )
}
