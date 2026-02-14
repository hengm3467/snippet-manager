'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/lib/auth-context'

export default function AuthCallbackPage() {
  const router = useRouter()
  const { user } = useAuth()

  useEffect(() => {
    // Check URL hash for tokens
    const hash = window.location.hash
    const hasAccessToken = hash.includes('access_token')
    const hasError = hash.includes('error')

    if (hasError) {
      // Extract error message and redirect to login
      const errorParams = new URLSearchParams(hash.substring(1))
      const error = errorParams.get('error_description') || errorParams.get('error')
      router.replace(`/login?error=${encodeURIComponent(error || 'Authentication failed')}`)
      return
    }

    if (hasAccessToken) {
      // Supabase client will automatically parse and handle the tokens from hash
      // Just wait a moment for it to process, then redirect
      const timer = setTimeout(() => {
        if (user) {
          router.replace('/dashboard')
        } else {
          // If still no user after timeout, redirect to dashboard anyway
          // (auth state will update on client side)
          router.replace('/dashboard')
        }
      }, 500)

      return () => clearTimeout(timer)
    } else {
      // No tokens in hash, redirect to login
      router.replace('/login')
    }
  }, [router, user])

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="text-white text-xl">Completing sign in...</div>
    </div>
  )
}
