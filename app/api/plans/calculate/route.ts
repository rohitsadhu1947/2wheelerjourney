import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { quotePlanId, addons } = body

    if (!quotePlanId) {
      return NextResponse.json(
        { success: false, message: 'Quote Plan ID is required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.post('/plans/calculate', { quotePlanId, addons })
    
    // Mock premium calculation
    const basePremium = 12800
    const addonsCost = (addons?.length || 0) * 500 // ₹500 per addon
    const ncbDiscount = 800
    const specialDiscount = 500
    const subtotal = basePremium + addonsCost - ncbDiscount - specialDiscount
    const gst = Math.round(subtotal * 0.18)
    const total = subtotal + gst

    const mockResponse = {
      success: true,
      planId: 'plan-1',
      quotePlanId,
      breakdown: {
        base: basePremium,
        addons: addonsCost,
        ncb: ncbDiscount,
        discount: specialDiscount,
        subtotal,
        gst,
        total,
      },
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Calculate premium error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to calculate premium' },
      { status: 500 }
    )
  }
}

