'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { signIn } from 'next-auth/react'
import { User, Shield, Trophy, Flag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Role } from '@/types'

const roleCards = [
  {
    role: Role.PLAYER,
    icon: User,
    title: 'PLAYER',
    description: 'Join teams, attend training, track stats',
  },
  {
    role: Role.CAPTAIN,
    icon: Shield,
    title: 'CAPTAIN',
    description: 'Lead teams, manage players, organize matches',
  },
  {
    role: Role.ORGANISER,
    icon: Trophy,
    title: 'ORGANISER',
    description: 'Create tournaments, manage competitions',
  },
  {
    role: Role.FAN,
    icon: Flag,
    title: 'FAN',
    description: 'Follow teams, watch matches, support players',
  },
]

export default function OnboardingPage() {
  const [step, setStep] = useState(1)
  const [selectedRole, setSelectedRole] = useState<Role | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const handleRoleSelect = (role: Role) => {
    setSelectedRole(role)
    setTimeout(() => setStep(2), 300)
  }

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError('')

    try {
      // Step 1: Register the user
      const registerResponse = await fetch('/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: selectedRole,
        }),
      })

      if (!registerResponse.ok) {
        // Parse error response
        let errorMessage = 'Registration failed'
        try {
          const errorData = await registerResponse.json()
          errorMessage = errorData.error || errorMessage
        } catch (e) {
          console.error('Failed to parse error response:', e)
        }
        setError(errorMessage)
        setIsLoading(false)
        return
      }

      // Step 2: Immediately sign in with credentials
      const signInResult = await signIn('credentials', {
        email: formData.email,
        password: formData.password,
        redirect: false, // handle redirect manually
      })

      if (signInResult?.error) {
        console.error('Sign-in error after registration:', signInResult.error)
        setError('Account created but login failed. Please try logging in.')
        setIsLoading(false)
        return
      }

      // Step 3: Full page redirect to avoid race conditions
      window.location.href = '/feed'
    } catch (err) {
      console.error('Registration/login error:', err)
      setError('Something went wrong. Please try again.')
      setIsLoading(false)
    }
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-bg to-surface flex flex-col items-center justify-center p-6 max-w-mobile mx-auto">
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-sm"
          >
            <div className="text-center mb-12">
              <h1 className="font-display text-5xl text-accent-green mb-3">
                GULLY STARS
              </h1>
              <p className="text-text-secondary text-sm">
                Your game. Your ground. Your glory.
              </p>
            </div>

            <div className="mb-8">
              <h2 className="font-display text-2xl text-text-primary text-center mb-2">
                WHAT'S YOUR GAME?
              </h2>
              <p className="text-text-secondary text-center text-sm">
                Choose your role in the grassroots sports community
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {roleCards.map((card) => (
                <motion.button
                  key={card.role}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleRoleSelect(card.role)}
                  className="bg-surface border border-border rounded-lg p-4 text-left hover:border-accent-green transition-all duration-200"
                >
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 bg-surface-2 rounded-lg flex items-center justify-center mb-3">
                      <card.icon className="w-6 h-6 text-accent-green" />
                    </div>
                    <h3 className="font-display text-lg text-text-primary mb-1">
                      {card.title}
                    </h3>
                    <p className="text-xs text-text-secondary leading-relaxed">
                      {card.description}
                    </p>
                  </div>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-sm"
          >
            <div className="text-center mb-8">
              <h2 className="font-display text-2xl text-text-primary mb-2">
                WELCOME, {selectedRole}!
              </h2>
              <p className="text-text-secondary text-sm">
                Let's create your account to get started
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-red-900/20 border border-red-500/50 rounded-lg">
                  <p className="text-red-400 text-sm">{error}</p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Full Name
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-surface-2 border border-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-green transition-colors disabled:opacity-50"
                  placeholder="Enter your full name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-surface-2 border border-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-green transition-colors disabled:opacity-50"
                  placeholder="Enter your email"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-text-primary mb-2">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-surface-2 border border-border rounded-lg text-text-primary placeholder-text-secondary focus:outline-none focus:border-accent-green transition-colors disabled:opacity-50"
                  placeholder="Create a password (min 6 characters)"
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                size="lg"
                className="w-full"
                disabled={isLoading || !formData.name || !formData.email || !formData.password}
              >
                {isLoading ? 'Creating Account...' : 'Join Gully Stars'}
              </Button>

              <button
                type="button"
                onClick={() => {
                  setStep(1)
                  setError('')
                }}
                disabled={isLoading}
                className="w-full text-center text-sm text-text-secondary hover:text-text-primary transition-colors disabled:opacity-50"
              >
                Back to role selection
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
