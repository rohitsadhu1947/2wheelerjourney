import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { fullName, dateOfBirth, idType, idNumber } = body

    if (!fullName || !dateOfBirth || !idType || !idNumber) {
      return NextResponse.json(
        { success: false, message: 'All basic customer details are required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.post('/customer/fetch', body)
    
    // Mock customer data fetch
    const mockResponse = {
      fullName,
      dateOfBirth,
      idType,
      idNumber,
      email: 'john.doe@example.com',
      phone: '+91 98765 43210',
      address1: '221B Baker Street',
      address2: 'Kensington',
      city: 'Bengaluru',
      state: 'Karnataka',
      zip: '560001',
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Fetch customer details error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch customer details' },
      { status: 500 }
    )
  }
}

