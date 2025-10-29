import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { customer, nominee, previousPolicy } = body

    // TODO: Replace with actual backend API call
    // const response = await backendClient.post('/proposal/validate', body)
    
    // Mock validation logic
    const errors: Record<string, string> = {}
    
    if (!customer?.fullName) {
      errors.customerFullName = 'Customer name is required'
    }
    if (!customer?.email) {
      errors.customerEmail = 'Customer email is required'
    }
    if (!customer?.phone) {
      errors.customerPhone = 'Customer phone is required'
    }

    if (Object.keys(errors).length > 0) {
      return NextResponse.json(
        { success: false, valid: false, validationErrors: errors },
        { status: 400 }
      )
    }

    return NextResponse.json({ success: true, valid: true })
  } catch (error: any) {
    console.error('Proposal validation error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Validation failed' },
      { status: 500 }
    )
  }
}

