import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function GET(
  request: NextRequest,
  { params }: { params: { quotePlanId: string } }
) {
  try {
    const { quotePlanId } = params

    if (!quotePlanId) {
      return NextResponse.json(
        { success: false, message: 'Quote Plan ID is required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.get(`/plans/${quotePlanId}`)
    
    // Mock detailed plan response
    const mockResponse = {
      id: 'plan-1',
      quotePlanId,
      insurer: 'ICICI Lombard',
      planType: 'Comprehensive',
      price: 15420,
      idv: 550000,
      garages: 8500,
      settlementRatio: 96.5,
      claimSupport: '24/7',
      rating: 4.8,
      features: [
        'Zero Depreciation',
        'Engine Protection',
        'Consumables Cover',
        'Return to Invoice',
        'Roadside Assistance',
      ],
      breakdown: {
        base: 12800,
        addons: 1500,
        ncb: -800,
        discount: -500,
        subtotal: 13000,
        gst: 2340,
        total: 15340,
      },
      coverageDetails: {
        ownDamage: 'Covered',
        thirdPartyLiability: 'Unlimited',
        personalAccident: '₹15 Lakhs',
      },
      logo: '/insurer-logo.jpg',
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Fetch plan details error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch plan details' },
      { status: 500 }
    )
  }
}

