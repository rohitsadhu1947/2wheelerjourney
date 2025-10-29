import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

/**
 * Authentication Token API Route
 * Fetches access token from Keycloak using password grant
 * This token is used for all subsequent API calls
 */

export async function POST(request: NextRequest) {
  try {
    const authUrl = process.env.AUTH_TOKEN_URL || 'https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token'
    
    // Prepare form data for token request
    const formData = new URLSearchParams({
      client_id: process.env.AUTH_CLIENT_ID || '',
      client_secret: process.env.AUTH_CLIENT_SECRET || '',
      username: process.env.AUTH_USERNAME || '',
      password: process.env.AUTH_PASSWORD || '',
      grant_type: 'password',
    })

    console.log('🔐 Requesting authentication token...')

    // Call Keycloak token endpoint
    const authResponse = await axios.post(authUrl, formData.toString(), {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      timeout: 10000,
    })

    const tokenData = authResponse.data

    console.log('✅ Authentication token received')

    // Calculate expiry timestamp
    const expiresAt = Date.now() + (tokenData.expires_in * 1000)
    
    // Prepare token data for cookie
    const cookieData = {
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_at: expiresAt,
      token_type: tokenData.token_type,
    }

    // Set secure HTTP-only cookie
    const response = NextResponse.json({
      success: true,
      access_token: tokenData.access_token,
      refresh_token: tokenData.refresh_token,
      expires_in: tokenData.expires_in,
      token_type: tokenData.token_type,
      expires_at: expiresAt,
    })

    // Set cookie with security flags
    response.cookies.set('auth_token', JSON.stringify(cookieData), {
      httpOnly: true,        // Prevent XSS attacks
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      sameSite: 'strict',    // CSRF protection
      maxAge: tokenData.expires_in, // Expire when token expires
      path: '/',             // Available site-wide
    })

    return response

  } catch (error: any) {
    console.error('❌ Authentication error:', {
      message: error.message,
      response: error.response?.data,
      status: error.response?.status,
    })

    // Check if credentials are missing
    if (!process.env.AUTH_CLIENT_ID || !process.env.AUTH_CLIENT_SECRET) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Authentication credentials not configured. Please check environment variables.' 
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.error_description || 'Authentication failed',
        error: error.message 
      },
      { status: error.response?.status || 500 }
    )
  }
}

// GET method to check if auth is configured
export async function GET(request: NextRequest) {
  const isConfigured = !!(
    process.env.AUTH_CLIENT_ID &&
    process.env.AUTH_CLIENT_SECRET &&
    process.env.AUTH_USERNAME &&
    process.env.AUTH_PASSWORD
  )

  return NextResponse.json({
    configured: isConfigured,
    authUrl: process.env.AUTH_TOKEN_URL || 'Not configured',
  })
}

