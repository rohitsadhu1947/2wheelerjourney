import axios, { AxiosInstance } from 'axios'

// Backend API client for server-side use (Next.js API routes)
const backendClient: AxiosInstance = axios.create({
  baseURL: process.env.BACKEND_API_URL || 'https://api-predev.ensuredit.com/en-gateway/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Token cache for server-side requests
let cachedToken: { token: string; expiresAt: number } | null = null

/**
 * Get authentication token for backend API calls
 * Fetches new token if expired or not available
 */
async function getServerToken(): Promise<string> {
  // Check if cached token is still valid (with 60 second buffer)
  if (cachedToken && Date.now() < cachedToken.expiresAt - 60000) {
    return cachedToken.token
  }

  try {
    const authUrl = process.env.AUTH_TOKEN_URL || 'https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token'
    
    const formData = new URLSearchParams({
      client_id: process.env.AUTH_CLIENT_ID || '',
      client_secret: process.env.AUTH_CLIENT_SECRET || '',
      username: process.env.AUTH_USERNAME || '',
      password: process.env.AUTH_PASSWORD || '',
      grant_type: 'password',
    })

    const response = await axios.post(authUrl, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      timeout: 10000,
    })

    const { access_token, expires_in } = response.data

    // Cache token with expiry time
    cachedToken = {
      token: access_token,
      expiresAt: Date.now() + (expires_in * 1000),
    }

    console.log('✅ Server authentication token obtained')

    return access_token
  } catch (error: any) {
    console.error('❌ Failed to get server token:', error.message)
    throw new Error('Authentication failed')
  }
}

// Request interceptor
backendClient.interceptors.request.use(
  async (config) => {
    // Get fresh token for each request
    try {
      const token = await getServerToken()
      config.headers.Authorization = `Bearer ${token}`
    } catch (error) {
      console.error('❌ Failed to add auth token to request')
      // Continue without token - let backend handle authentication error
    }

    // Add any backend-specific headers
    config.headers['X-Request-Source'] = 'insurance-ui'
    config.headers['X-Request-Timestamp'] = new Date().toISOString()

    console.log('🔄 Backend Request:', {
      method: config.method?.toUpperCase(),
      url: config.url,
    })

    return config
  },
  (error) => {
    console.error('❌ Backend Request Error:', error)
    return Promise.reject(error)
  }
)

// Response interceptor
backendClient.interceptors.response.use(
  (response) => {
    console.log('✅ Backend Response:', {
      url: response.config.url,
      status: response.status,
    })
    return response
  },
  (error) => {
    console.error('❌ Backend Error:', {
      url: error.config?.url,
      status: error.response?.status,
      message: error.response?.data?.message || error.message,
    })
    return Promise.reject(error)
  }
)

export default backendClient

