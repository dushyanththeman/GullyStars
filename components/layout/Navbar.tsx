'use client'

import { signOut, useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function Navbar() {
  const { data: session } = useSession()
  const router = useRouter()

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push('/login')
  }

  return (
    <div className="w-full h-14 bg-surface border-b border-border flex items-center justify-between px-4">
      
      {/* LEFT - APP NAME */}
      <h1 
        onClick={() => router.push('/feed')}
        className="text-lg font-semibold text-accent-green cursor-pointer"
      >
        Gully Stars
      </h1>

      {/* RIGHT - USER + LOGOUT */}
      <div className="flex items-center gap-3">
        
        {/* User Email (optional) */}
        {session?.user?.email && (
          <span className="text-sm text-text-secondary hidden sm:block">
            {session.user.email}
          </span>
        )}

        {/* Avatar */}
        <div className="w-8 h-8 rounded-full bg-accent-green flex items-center justify-center text-black text-sm font-bold">
          {session?.user?.email?.[0]?.toUpperCase() || 'U'}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="text-xs text-red-500 hover:text-red-400 transition"
        >
          Logout
        </button>
      </div>
    </div>
  )
}