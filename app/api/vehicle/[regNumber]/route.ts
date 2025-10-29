import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function GET(
  request: NextRequest,
  { params }: { params: { regNumber: string } }
) {
  try {
    const { regNumber } = params

    if (!regNumber) {
      return NextResponse.json(
        { success: false, message: 'Registration number is required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.get(`/vehicle/${regNumber}`)
    
    // Mock response for now
    const mockResponse = {
      regNumber: regNumber.toUpperCase(),
      make: 'Honda',
      model: 'City',
      variant: 'VX CVT',
      year: '2019',
      engineNumber: 'HN45678912',
      chassisNumber: 'MA3EW51S08C123456',
      fuelType: 'Petrol',
      registrationDate: '2019-03-15',
      rtoCode: 'KA01',
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Fetch vehicle details error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch vehicle details' },
      { status: 500 }
    )
  }
}

