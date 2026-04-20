'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { PageHeader } from '@/components/layout/PageHeader'
import { safeFetch } from '@/lib/utils'

const SPORTS = [
  { value: 'CRICKET', emoji: ' cricket', color: '#AAFF00' },
  { value: 'FOOTBALL', emoji: ' football', color: '#FF6B00' },
  { value: 'BASKETBALL', emoji: ' basketball', color: '#8B5CF6' },
]

export default function CreateTeamPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [form, setForm] = useState({
    name: '', sport: '', city: '', description: '', visibility: 'PUBLIC'
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const canCreate = session?.user?.role === 'CAPTAIN' || session?.user?.role === 'ORGANISER'

  if (!canCreate) {
    return (
      <div className="p-4">
        <PageHeader title="Create Team" back />
        <div className="mt-16 text-center px-8">
          <div className="w-16 h-16 rounded-full bg-[#1E1E1E] flex items-center justify-center mx-auto mb-4 text-3xl"> locked</div>
          <h2 className="font-['Bebas_Neue'] text-2xl text-white mb-2">CAPTAINS ONLY</h2>
          <p className="text-[#888] text-sm">Only captains and organisers can create teams.</p>
        </div>
      </div>
    )
  }

  const handleSubmit = async () => {
    if (!form.name || !form.sport || !form.city) {
      setError('Please fill in all required fields.')
      return
    }
    setLoading(true)
    setError('')
    const { data, error: apiError } = await safeFetch('/api/teams', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (apiError) {
      setError(apiError)
      setLoading(false)
      return
    }
    router.push(`/teams/${data.id}`)
  }

  return (
    <div className="pb-24">
      <PageHeader title="Create Team" back />
      <div className="px-4 pt-4 space-y-5">

        {/* Team Name */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            Team Name *
          </label>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. FC Dharavi"
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white placeholder-[#444] focus:outline-none focus:border-[#AAFF00] transition-colors"
          />
        </div>

        {/* Sport */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            Sport *
          </label>
          <div className="grid grid-cols-3 gap-3">
            {SPORTS.map(s => (
              <motion.button
                key={s.value}
                whileTap={{ scale: 0.95 }}
                onClick={() => setForm(f => ({ ...f, sport: s.value }))}
                className="py-4 rounded-xl border-2 flex flex-col items-center gap-2 transition-all"
                style={{
                  borderColor: form.sport === s.value ? s.color : '#2A2A2A',
                  background: form.sport === s.value ? `${s.color}15` : '#141414',
                }}
              >
                <span className="text-2xl">{s.emoji}</span>
                <span
                  className="text-xs font-semibold"
                  style={{ color: form.sport === s.value ? s.color : '#888' }}
                >
                  {s.value}
                </span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* City */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            City *
          </label>
          <input
            value={form.city}
            onChange={e => setForm(f => ({ ...f, city: e.target.value }))}
            placeholder="e.g. Mumbai"
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white placeholder-[#444] focus:outline-none focus:border-[#AAFF00] transition-colors"
          />
        </div>

        {/* Description */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            About the Team
          </label>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="What's your team's story?"
            rows={3}
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl px-4 py-3 text-white placeholder-[#444] focus:outline-none focus:border-[#AAFF00] transition-colors resize-none"
          />
        </div>

        {/* Visibility */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            Who can join?
          </label>
          <div className="grid grid-cols-2 gap-3">
            {['PUBLIC', 'INVITE_ONLY'].map(v => (
              <button
                key={v}
                onClick={() => setForm(f => ({ ...f, visibility: v }))}
                className="py-3 rounded-xl border-2 text-sm font-medium transition-all"
                style={{
                  borderColor: form.visibility === v ? '#AAFF00' : '#2A2A2A',
                  background: form.visibility === v ? '#AAFF0015' : '#141414',
                  color: form.visibility === v ? '#AAFF00' : '#888',
                }}
              >
                {v === 'PUBLIC' ? ' Public' : ' Invite Only'}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <p className="text-red-400 text-sm bg-red-400/10 px-4 py-3 rounded-xl">{error}</p>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 rounded-xl font-semibold text-black text-base disabled:opacity-50"
          style={{ background: '#AAFF00', minHeight: '44px' }}
        >
          {loading ? 'Creating...' : 'CREATE TEAM'}
        </motion.button>
      </div>
    </div>
  )
}
