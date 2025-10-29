import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { quoteId, quotePlanId, customer, nominee, previousPolicy } = body

    if (!quoteId || !quotePlanId) {
      return NextResponse.json(
        { success: false, message: 'Quote ID and Plan ID are required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.post('/proposal/submit', body)
    
    // Mock proposal submission
    const proposalId = `prop-${Date.now()}`
    
    const mockResponse = {
      success: true,
      proposalId,
      quoteId,
      quotePlanId,
      status: 'submitted',
      message: 'Proposal submitted successfully',
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Submit proposal error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to submit proposal' },
      { status: 500 }
    )
  }
}

