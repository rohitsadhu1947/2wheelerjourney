import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { quoteId, quotePlanId, proposalId, paymentId } = body

    if (!quoteId || !quotePlanId || !proposalId || !paymentId) {
      return NextResponse.json(
        { success: false, message: 'All policy generation details are required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call to generate policy
    // const response = await backendClient.post('/policy/generate', body)
    
    // Mock policy generation
    const policyId = `POL-${Date.now()}`
    const policyNumber = `ICICI/MOT/${policyId.slice(-8)}`
    
    const mockResponse = {
      success: true,
      policyId,
      policyNumber,
      status: 'active',
      message: 'Policy generated successfully',
      effectiveDate: new Date().toISOString().split('T')[0],
      expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Generate policy error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to generate policy' },
      { status: 500 }
    )
  }
}

