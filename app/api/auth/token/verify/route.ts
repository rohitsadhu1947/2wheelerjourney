import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

/**
 * Token Verification API Route
 * Checks if token cookie is valid and returns token data
 */

export async function GET(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    const tokenCookie = cookieStore.get('auth_token')
    
    if (!tokenCookie) {
      return NextResponse.json({
        valid: false,
        message: 'No token cookie found'
      })
    }

    const tokenData = JSON.parse(tokenCookie.value)
    
    // Check if token is still valid (with 60 second buffer)
    const bufferTime = 60 * 1000
    const isValid = Date.now() < (tokenData.expires_at - bufferTime)
    
    if (!isValid) {
      // Clear expired cookie
      await cookieStore.delete('auth_token')
      return NextResponse.json({
        valid: false,
        message: 'Token expired'
      })
    }

    return NextResponse.json({
      valid: true,
      token: tokenData.access_token,
      expires_at: tokenData.expires_at,
      token_type: tokenData.token_type,
    })

  } catch (error: any) {
    console.error('Token verification error:', error)
    return NextResponse.json(
      { 
        valid: false, 
        message: 'Token verification failed',
        error: error.message 
      },
      { status: 500 }
    )
  }
}

