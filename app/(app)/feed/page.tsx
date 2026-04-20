'use client'

import React, { useEffect, useState, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Plus, Bell } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { PostCard } from '@/components/feed/PostCard'
import CreatePost from '@/components/feed/CreatePost'
import { SkeletonPost } from '@/components/ui/Skeleton'
import { BottomSheet } from '@/components/ui/BottomSheet'
import { Button } from '@/components/ui/Button'
import { useFeedStore } from '@/store'
import { Users } from 'lucide-react'
import { safeFetch } from '@/lib/utils'

export default function FeedPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const { posts, loading, setPosts, setLoading } = useFeedStore()
  const [showCreatePost, setShowCreatePost] = useState(false)

  const fetchPosts = useCallback(async () => {
    setLoading(true)
    const { data, error } = await safeFetch('/api/posts')
    if (error) {
      console.error('Failed to fetch feed:', error)
    } else {
      setPosts(data || [])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status === 'authenticated') {
      fetchPosts()
    }
  }, [fetchPosts])

  const handleCreatePost = () => {
    setShowCreatePost(true)
  }

  if (status === 'loading') {
    return (
      <div className="max-w-mobile mx-auto">
        <div className="p-4 space-y-4">
          {[1, 2, 3].map((i) => (
            <SkeletonPost key={i} />
          ))}
        </div>
      </div>
    )
  }

  if (!session) {
    return null
  }

  return (
    <div className="max-w-mobile mx-auto">
      <PageHeader
        title="GULLY STARS"
        actions={
          <button
            onClick={() => router.push('/notifications')}
            className="p-2 rounded-lg hover:bg-surface-2 transition-colors"
          >
            <Bell className="w-5 h-5 text-text-primary" />
          </button>
        }
      />

      <div className="p-4">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <SkeletonPost key={i} />
            ))}
          </div>
        ) : posts.length === 0 && !loading ? (
          <div className="flex flex-col items-center justify-center mt-24 px-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#1E1E1E] flex items-center 
                            justify-center mb-4 text-3xl">
              ⚽
            </div>
            <h3 className="font-['Bebas_Neue'] text-2xl text-white mb-2">
              NO POSTS YET
            </h3>
            <p className="text-[#888] text-sm mb-6">
              Be the first to post, or explore teams to follow.
            </p>
            <button
              onClick={() => router.push('/teams')}
              className="px-6 py-3 rounded-xl font-semibold text-black min-h-[44px]"
              style={{ background: '#AAFF00' }}
            >
              Explore Teams
            </button>
            {/* Show create post for captains even in empty state */}
            {session?.user?.role === 'CAPTAIN' && (
              <button
                onClick={() => setShowCreatePost(true)}
                className="mt-3 px-6 py-3 rounded-xl font-semibold border 
                           border-[#2A2A2A] text-white min-h-[44px]"
              >
                + Create Post
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post: any, index: number) => (
              <PostCard key={post.id} post={post} index={index} />
            ))}
          </div>
        )}
      </div>

      {/* Floating Action Button */}
      {session.user.role === 'CAPTAIN' && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed bottom-20 right-4 z-30"
        >
          <Button
            onClick={handleCreatePost}
            variant="primary"
            size="lg"
            className="rounded-full w-14 h-14 p-0 flex items-center justify-center"
          >
            <Plus className="w-6 h-6" />
          </Button>
        </motion.div>
      )}

      {/* Create Post BottomSheet */}
      <BottomSheet isOpen={showCreatePost} onClose={() => setShowCreatePost(false)}>
        <CreatePost 
          onClose={() => setShowCreatePost(false)} 
          onSuccess={() => { setShowCreatePost(false); fetchPosts() }}
        />
      </BottomSheet>
    </div>
  )
}
