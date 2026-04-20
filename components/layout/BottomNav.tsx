import React from 'react'
import { useRouter, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import {
  Home,
  Users,
  Trophy,
  Bell,
  User,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useNotificationsStore } from '@/store'
import { useSession } from 'next-auth/react'

const BottomNav: React.FC = () => {
  const router = useRouter()
  const pathname = usePathname()
  const { data: session } = useSession()
  const { unreadCount } = useNotificationsStore()

  const tabs = [
    { id: 'feed', label: 'Feed', icon: Home, href: '/feed' },
    { id: 'teams', label: 'Teams', icon: Users, href: '/teams' },
    { id: 'tournaments', label: 'Tournaments', icon: Trophy, href: '/tournaments' },
    { id: 'notifications', label: 'Notifications', icon: Bell, href: '/notifications' },
    { id: 'profile', label: 'Profile', icon: User, href: `/profile/${session?.user?.id || ''}` },
  ]

  const handleTabClick = (href: string) => {
    router.push(href)
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-surface border-t border-border z-40">
      <div className="max-w-mobile mx-auto">
        <div className="flex items-center justify-around py-2">
          {tabs.map((tab) => {
            const isActive = pathname === tab.href
            const Icon = tab.icon
            const hasUnread = tab.id === 'notifications' && unreadCount > 0

            return (
              <motion.button
                key={tab.id}
                whileTap={{ scale: 0.9 }}
                onClick={() => handleTabClick(tab.href)}
                className={cn(
                  'flex flex-col items-center justify-center py-2 px-3 rounded-lg transition-colors relative',
                  isActive ? 'text-accent-green' : 'text-text-secondary'
                )}
              >
                <div className="relative">
                  <Icon className="w-5 h-5" />
                  {hasUnread && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 bg-accent-orange rounded-full" />
                  )}
                </div>
                <span className="text-xs mt-1 font-medium">{tab.label}</span>
              </motion.button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export { BottomNav }
