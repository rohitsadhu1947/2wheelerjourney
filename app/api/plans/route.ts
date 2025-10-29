import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const quoteId = searchParams.get('quoteId')

    if (!quoteId) {
      return NextResponse.json(
        { success: false, message: 'Quote ID is required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.get(`/quotes/${quoteId}/plans`)
    
    // Mock response with multiple plans
    const mockResponse = {
      success: true,
      quoteId,
      plans: [
        {
          id: 'plan-1',
          quotePlanId: `qp-${quoteId}-1`,
          insurer: 'ICICI Lombard',
          planType: 'Comprehensive',
          price: 15420,
          idv: 550000,
          garages: 8500,
          settlementRatio: 96.5,
          claimSupport: '24/7',
          rating: 4.8,
          features: ['Zero Depreciation', 'Engine Protection', 'Consumables Cover'],
          recommended: true,
          logo: '/insurer-logo.jpg',
        },
        {
          id: 'plan-2',
          quotePlanId: `qp-${quoteId}-2`,
          insurer: 'HDFC ERGO',
          planType: 'Comprehensive',
          price: 14890,
          idv: 540000,
          garages: 7200,
          settlementRatio: 95.2,
          claimSupport: '24/7',
          rating: 4.7,
          features: ['Roadside Assistance', 'Key Replacement'],
          logo: '/insurer-logo.jpg',
        },
        {
          id: 'plan-3',
          quotePlanId: `qp-${quoteId}-3`,
          insurer: 'Bajaj Allianz',
          planType: 'Comprehensive',
          price: 16200,
          idv: 560000,
          garages: 9000,
          settlementRatio: 94.8,
          claimSupport: '24/7',
          rating: 4.6,
          features: ['Zero Depreciation', 'NCB Protection'],
          logo: '/insurer-logo.jpg',
        },
      ],
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Fetch plans error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch plans' },
      { status: 500 }
    )
  }
}

