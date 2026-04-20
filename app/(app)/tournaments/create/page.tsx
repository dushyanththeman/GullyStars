'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { PageHeader } from '@/components/layout/PageHeader'
import { safeFetch } from '@/lib/utils'

const SPORTS = [
  { value: 'CRICKET', emoji: '🏏', color: '#AAFF00' },
  { value: 'FOOTBALL', emoji: '⚽', color: '#FF6B00' },
  { value: 'BASKETBALL', emoji: '🏀', color: '#8B5CF6' },
]

const FORMATS = [
  {
    value: 'ROUND_ROBIN',
    label: 'Round Robin',
    desc: 'Every team plays each other. Points-based standings.',
    icon: '🔄',
  },
  {
    value: 'KNOCKOUT',
    label: 'Knockout',
    desc: 'Single elimination bracket. Lose and you\'re out.',
    icon: '⚡',
  },
]

export default function CreateTournamentPage() {
  const { data: session } = useSession()
  const router = useRouter()

  const [form, setForm] = useState({
    name: '',
    sport: '',
    format: '',
    city: '',
    startDate: '',
    endDate: '',
    description: '',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  // Role gate
  if (session && session.user.role !== 'ORGANISER') {
    return (
      <div className="p-4 pb-24">
        <PageHeader title="Create Tournament" back />
        <div className="mt-16 text-center px-8">
          <div className="w-16 h-16 rounded-full bg-[#1E1E1E] flex items-center 
                          justify-center mx-auto mb-4 text-3xl">
            🔒
          </div>
          <h2 className="font-['Bebas_Neue'] text-2xl text-white mb-2">
            ORGANISERS ONLY
          </h2>
          <p className="text-[#888] text-sm">
            Only verified organisers can create tournaments.
            You are logged in as a {session.user.role.toLowerCase()}.
          </p>
        </div>
      </div>
    )
  }

  const handleSubmit = async () => {
    if (!form.name || !form.sport || !form.format || !form.city) {
      setError('Please fill in all required fields.')
      return
    }
    if (!form.startDate || !form.endDate) {
      setError('Please set tournament dates.')
      return
    }
    
    // Validate that end date is after start date
    const startDate = new Date(form.startDate)
    const endDate = new Date(form.endDate)
    if (endDate <= startDate) {
      setError('Tournament end date must be after start date.')
      return
    }
    
    setLoading(true)
    setError('')
    const { data, error } = await safeFetch('/api/tournaments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    if (error) {
      setError(error)
      setLoading(false)
      return
    }
    router.push(`/tournaments/${data.id}`)
    setLoading(false)
  }

  return (
    <div className="pb-24">
      <PageHeader title="Create Tournament" back />

      <div className="px-4 pt-4 space-y-6">

        {/* Tournament Name */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            Tournament Name *
          </label>
          <input
            value={form.name}
            onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Dharavi Premier League"
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl 
                       px-4 py-3 text-white placeholder-[#444] 
                       focus:outline-none focus:border-[#AAFF00] transition-colors"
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
                className="py-4 rounded-xl border-2 flex flex-col items-center 
                           gap-2 transition-all"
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

        {/* Format */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            Format *
          </label>
          <div className="space-y-3">
            {FORMATS.map(f => (
              <motion.button
                key={f.value}
                whileTap={{ scale: 0.98 }}
                onClick={() => setForm(prev => ({ ...prev, format: f.value }))}
                className="w-full p-4 rounded-xl border-2 text-left transition-all"
                style={{
                  borderColor: form.format === f.value ? '#AAFF00' : '#2A2A2A',
                  background: form.format === f.value ? '#AAFF0010' : '#141414',
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{f.icon}</span>
                  <div>
                    <p
                      className="font-semibold text-sm"
                      style={{ color: form.format === f.value ? '#AAFF00' : '#fff' }}
                    >
                      {f.label}
                    </p>
                    <p className="text-[#888] text-xs mt-0.5">{f.desc}</p>
                  </div>
                  {form.format === f.value && (
                    <div className="ml-auto w-5 h-5 rounded-full bg-[#AAFF00] 
                                    flex items-center justify-center">
                      <span className="text-black text-xs font-bold">✓</span>
                    </div>
                  )}
                </div>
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
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl 
                       px-4 py-3 text-white placeholder-[#444] 
                       focus:outline-none focus:border-[#AAFF00] transition-colors"
          />
        </div>

        {/* Dates */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
              Start Date *
            </label>
            <input
              type="date"
              value={form.startDate}
              onChange={e => setForm(f => ({ ...f, startDate: e.target.value }))}
              className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl 
                         px-4 py-3 text-white focus:outline-none 
                         focus:border-[#AAFF00] transition-colors"
              style={{ colorScheme: 'dark' }}
            />
          </div>
          <div>
            <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
              End Date *
            </label>
            <input
              type="date"
              value={form.endDate}
              onChange={e => setForm(f => ({ ...f, endDate: e.target.value }))}
              className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl 
                         px-4 py-3 text-white focus:outline-none 
                         focus:border-[#AAFF00] transition-colors"
              style={{ colorScheme: 'dark' }}
            />
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-[#888] text-xs uppercase tracking-widest mb-2 block">
            Description
          </label>
          <textarea
            value={form.description}
            onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
            placeholder="Tell teams what this tournament is about..."
            rows={3}
            className="w-full bg-[#141414] border border-[#2A2A2A] rounded-xl 
                       px-4 py-3 text-white placeholder-[#444] 
                       focus:outline-none focus:border-[#AAFF00] 
                       transition-colors resize-none"
          />
        </div>

        {error && (
          <p className="text-red-400 text-sm bg-red-400/10 px-4 py-3 rounded-xl">
            {error}
          </p>
        )}

        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={handleSubmit}
          disabled={loading}
          className="w-full py-4 rounded-xl font-semibold text-black 
                     text-base disabled:opacity-50 min-h-[44px]"
          style={{ background: '#AAFF00' }}
        >
          {loading ? 'Creating...' : 'CREATE TOURNAMENT'}
        </motion.button>

      </div>
    </div>
  )
}
