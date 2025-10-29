import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { quoteId, quotePlanId, proposalId, amount } = body

    if (!quoteId || !quotePlanId || !proposalId || !amount) {
      return NextResponse.json(
        { success: false, message: 'All payment details are required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call to initiate Razorpay order
    // const response = await backendClient.post('/payment/initiate', body)
    
    // Mock Razorpay order creation
    const orderId = `order_${Date.now()}`
    
    const mockResponse = {
      orderId,
      amount: amount * 100, // Convert to paise for Razorpay
      currency: 'INR',
      status: 'pending',
      razorpayKey: process.env.NEXT_PUBLIC_RAZORPAY_KEY || 'rzp_test_key',
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Initiate payment error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to initiate payment' },
      { status: 500 }
    )
  }
}

