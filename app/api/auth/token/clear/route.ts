import { NextRequest, NextResponse } from 'next/server'
import { cookies } from 'next/headers'

/**
 * Clear Token Cookie API Route
 * Removes authentication token from cookies
 */

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies()
    
    // Clear the auth token cookie
    await cookieStore.delete('auth_token')
    
    console.log('✅ Authentication token cookie cleared')

    return NextResponse.json({
      success: true,
      message: 'Token cleared successfully'
    })

  } catch (error: any) {
    console.error('Clear token error:', error)
    return NextResponse.json(
      { 
        success: false, 
        message: 'Failed to clear token',
        error: error.message 
      },
      { status: 500 }
    )
  }
}

