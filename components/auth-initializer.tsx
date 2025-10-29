'use client'

import { useEffect, useState } from 'react'
import { initializeAuth } from '@/lib/api/auth-manager'

/**
 * Authentication Initializer Component
 * Fetches authentication token when app loads
 * Place this in your root layout to ensure token is available
 */

export function AuthInitializer({ children }: { children: React.ReactNode }) {
  const [isInitialized, setIsInitialized] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function initialize() {
      try {
        console.log('🔐 Initializing authentication...')
        await initializeAuth()
        setIsInitialized(true)
      } catch (err: any) {
        console.error('❌ Authentication initialization failed:', err)
        setError(err.message)
        // Still set initialized to true to allow app to load
        // Individual API calls will handle authentication errors
        setIsInitialized(true)
      }
    }

    initialize()
  }, [])

  // Show loading state only briefly
  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block p-4 rounded-full bg-primary/10 mb-4">
            <div className="size-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
          <p className="text-muted-foreground">Initializing application...</p>
        </div>
      </div>
    )
  }

  // Show error in development only
  if (error && process.env.NODE_ENV === 'development') {
    console.warn('⚠️ Authentication error (app will continue):', error)
  }

  return <>{children}</>
}

