'use client'
import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Image, Video, Send } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useSession } from 'next-auth/react'
import { safeFetch } from '@/lib/utils'

interface CreatePostProps {
  onClose: () => void
  onSuccess: () => void
}

export default function CreatePost({ onClose, onSuccess }: CreatePostProps) {
  const { data: session } = useSession()
  const [caption, setCaption] = useState('')
  const [mediaFile, setMediaFile] = useState<File | null>(null)
  const [mediaPreview, setMediaPreview] = useState<string>('')
  const [selectedTeamId, setSelectedTeamId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [teams, setTeams] = useState<any[]>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  React.useEffect(() => {
    // Fetch captain's teams
    if (session?.user?.role === 'CAPTAIN') {
      fetch('/api/teams')
        .then(res => res.json())
        .then(data => {
          const captainTeams = data.data?.filter((team: any) => team.captain_id === session.user.id) || []
          setTeams(captainTeams)
          if (captainTeams.length > 0) {
            setSelectedTeamId(captainTeams[0].id)
          }
        })
        .catch(console.error)
    }
  }, [session])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        setError('Please select an image or video file')
        return
      }

      // Check file size (10MB max)
      if (file.size > 10 * 1024 * 1024) {
        setError('File size must be less than 10MB')
        return
      }

      setMediaFile(file)
      setError('')

      // Create preview
      const reader = new FileReader()
      reader.onload = (e) => {
        setMediaPreview(e.target?.result as string)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async () => {
    if (!selectedTeamId) {
      setError('Please select a team')
      return
    }

    if (!caption.trim() && !mediaFile) {
      setError('Please add a caption or media')
      return
    }

    if (loading) return // Prevent double submit
    setLoading(true)
    setError('')

    try {
      let mediaUrl = ''

      // Upload media if present
      if (mediaFile) {
        const formData = new FormData()
        formData.append('file', mediaFile)

        const uploadRes = await fetch('/api/upload', {
          method: 'POST',
          body: formData,
        })

        if (!uploadRes.ok) {
          const errorData = await uploadRes.json()
          setError(errorData.error || 'Failed to upload media')
          setLoading(false)
          return
        }

        const uploadData = await uploadRes.json()
        mediaUrl = uploadData.data?.url || ''
      }

      // Create post
      const { data, error: postError } = await safeFetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          team_id: selectedTeamId,
          caption: caption.trim(),
          media_urls: mediaUrl ? [mediaUrl] : [],
          media_type: mediaFile?.type.startsWith('image/') ? 'IMAGE' : mediaFile?.type.startsWith('video/') ? 'VIDEO' : 'IMAGE',
        }),
      })

      if (postError) {
        setError(postError)
        setLoading(false)
        return
      }

      onSuccess()
      onClose()
    } catch (error: any) {
      setError(error?.message || 'Failed to create post. Please try again.')
      setLoading(false)
    }
  }

  const removeMedia = () => {
    setMediaFile(null)
    setMediaPreview('')
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="bg-surface rounded-t-2xl p-4 max-h-[80vh] overflow-y-auto"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-display text-2xl text-text-primary">Create Post</h2>
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-surface-2 transition-colors"
        >
          <X className="w-5 h-5 text-text-secondary" />
        </button>
      </div>

      {/* Team Selector */}
      <div className="mb-4">
        <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
          Team *
        </label>
        {teams.length > 0 ? (
          <select
            value={selectedTeamId}
            onChange={(e) => setSelectedTeamId(e.target.value)}
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#AAFF00] transition-colors"
          >
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        ) : (
          <p className="text-[#888] text-sm">No teams found</p>
        )}
      </div>

      {/* Caption */}
      <div className="mb-4">
        <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
          Caption
        </label>
        <textarea
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          placeholder="What's happening with your team?"
          maxLength={280}
          rows={3}
          className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white placeholder-[#444] focus:outline-none focus:border-[#AAFF00] transition-colors resize-none"
        />
        <div className="text-right mt-1">
          <span className="text-[#888] text-xs">{caption.length}/280</span>
        </div>
      </div>

      {/* Media Upload */}
      <div className="mb-4">
        <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
          Media
        </label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          onClick={() => fileInputRef.current?.click()}
          className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white hover:border-[#AAFF00]/30 transition-colors flex items-center justify-center gap-2"
        >
          <Image className="w-5 h-5" />
          <span>Add Photo/Video</span>
        </button>
      </div>

      {/* Media Preview */}
      <AnimatePresence>
        {mediaPreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="mb-4 relative"
          >
            <div className="relative rounded-xl overflow-hidden">
              {mediaFile?.type.startsWith('image/') ? (
                <img src={mediaPreview} alt="Preview" className="w-full h-48 object-cover" />
              ) : (
                <video src={mediaPreview} className="w-full h-48 object-cover" controls={false} />
              )}
              <button
                onClick={removeMedia}
                className="absolute top-2 right-2 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Error */}
      {error && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-xl">
          <p className="text-red-500 text-sm">{error}</p>
        </div>
      )}

      {/* Submit Button */}
      <Button
        onClick={handleSubmit}
        disabled={loading || !selectedTeamId || (!caption.trim() && !mediaFile)}
        variant="primary"
        size="lg"
        className="w-full min-h-[44px]"
      >
        {loading ? (
          'Posting...'
        ) : (
          <span className="flex items-center justify-center gap-2">
            <Send className="w-4 h-4" />
            Post
          </span>
        )}
      </Button>
    </motion.div>
  )
}
