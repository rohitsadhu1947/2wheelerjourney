/**
 * Authentication Token Manager
 * Handles token fetching, storage, and refresh
 */

interface TokenData {
  access_token: string
  refresh_token?: string
  expires_in: number
  expires_at: number
  token_type: string
}

class AuthManager {
  private static instance: AuthManager
  private tokenData: TokenData | null = null
  private tokenPromise: Promise<string> | null = null
  private isRefreshing = false

  private constructor() {
    // Load token from sessionStorage if available (browser only)
    if (typeof window !== 'undefined') {
      this.loadTokenFromStorage()
    }
  }

  static getInstance(): AuthManager {
    if (!AuthManager.instance) {
      AuthManager.instance = new AuthManager()
    }
    return AuthManager.instance
  }

  /**
   * Get valid access token (fetches new one if expired)
   */
  async getAccessToken(): Promise<string> {
    // If we're already refreshing, wait for that promise
    if (this.isRefreshing && this.tokenPromise) {
      return this.tokenPromise
    }

    // Check if current token is valid
    if (this.tokenData && this.isTokenValid()) {
      return this.tokenData.access_token
    }

    // Need to fetch new token
    this.isRefreshing = true
    this.tokenPromise = this.fetchNewToken()

    try {
      const token = await this.tokenPromise
      return token
    } finally {
      this.isRefreshing = false
      this.tokenPromise = null
    }
  }

  /**
   * Fetch new token from API
   */
  private async fetchNewToken(): Promise<string> {
    try {
      console.log('🔄 Fetching new authentication token...')

      const response = await fetch('/api/auth/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error('Failed to fetch authentication token')
      }

      const data = await response.json()

      if (!data.success || !data.access_token) {
        throw new Error(data.message || 'Invalid token response')
      }

      this.tokenData = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        expires_in: data.expires_in,
        expires_at: data.expires_at,
        token_type: data.token_type,
      }

      // Save to sessionStorage
      this.saveTokenToStorage()

      console.log('✅ New token fetched successfully')

      return this.tokenData.access_token

    } catch (error: any) {
      console.error('❌ Error fetching token:', error)
      this.tokenData = null
      this.clearTokenFromStorage()
      throw error
    }
  }

  /**
   * Check if current token is still valid
   */
  private isTokenValid(): boolean {
    if (!this.tokenData) return false

    // Add 60 second buffer before expiry
    const bufferTime = 60 * 1000
    return Date.now() < (this.tokenData.expires_at - bufferTime)
  }

  /**
   * Initialize token on app load
   */
  async initialize(): Promise<void> {
    try {
      await this.getAccessToken()
      console.log('✅ Authentication initialized')
    } catch (error) {
      console.error('❌ Failed to initialize authentication:', error)
      throw error
    }
  }

  /**
   * Clear token (logout)
   */
  clearToken(): void {
    this.tokenData = null
    this.clearTokenFromStorage()
  }

  /**
   * Get current token data (for debugging)
   */
  getTokenData(): TokenData | null {
    return this.tokenData
  }

  // Cookie helpers (browser only)
  private saveTokenToStorage(): void {
    if (typeof window !== 'undefined' && this.tokenData) {
      try {
        // Set secure HTTP-only cookie via API
        const cookieData = {
          access_token: this.tokenData.access_token,
          expires_at: this.tokenData.expires_at,
          token_type: this.tokenData.token_type,
        }
        
        // Store in memory for immediate use
        this.tokenData = { ...this.tokenData }
        
        // Also store in localStorage as backup (non-sensitive data only)
        localStorage.setItem('auth_token_meta', JSON.stringify({
          expires_at: this.tokenData.expires_at,
          token_type: this.tokenData.token_type,
        }))
      } catch (e) {
        console.warn('Failed to save token to storage:', e)
      }
    }
  }

  private loadTokenFromStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        // Try to get token from cookie via API first
        this.loadTokenFromCookie()
        
        // Fallback: check localStorage for metadata
        const meta = localStorage.getItem('auth_token_meta')
        if (meta) {
          const { expires_at } = JSON.parse(meta)
          if (Date.now() > expires_at) {
            this.clearTokenFromStorage()
          }
        }
      } catch (e) {
        console.warn('Failed to load token from storage:', e)
        this.clearTokenFromStorage()
      }
    }
  }

  private async loadTokenFromCookie(): Promise<void> {
    try {
      const response = await fetch('/api/auth/token/verify', {
        method: 'GET',
        credentials: 'include', // Include cookies
      })
      
      if (response.ok) {
        const data = await response.json()
        if (data.valid && data.token) {
          this.tokenData = {
            access_token: data.token,
            expires_at: data.expires_at,
            token_type: data.token_type || 'Bearer',
            expires_in: Math.floor((data.expires_at - Date.now()) / 1000),
          }
        }
      }
    } catch (e) {
      // Cookie not available or expired
      console.log('No valid token cookie found')
    }
  }

  private clearTokenFromStorage(): void {
    if (typeof window !== 'undefined') {
      try {
        // Clear localStorage metadata
        localStorage.removeItem('auth_token_meta')
        
        // Clear cookie via API
        fetch('/api/auth/token/clear', {
          method: 'POST',
          credentials: 'include',
        }).catch(() => {
          // Ignore errors when clearing
        })
      } catch (e) {
        console.warn('Failed to clear token from storage:', e)
      }
    }
  }
}

// Export singleton instance
export const authManager = AuthManager.getInstance()

// Export convenience function
export async function getAccessToken(): Promise<string> {
  return authManager.getAccessToken()
}

// Export initialization function
export async function initializeAuth(): Promise<void> {
  return authManager.initialize()
}

