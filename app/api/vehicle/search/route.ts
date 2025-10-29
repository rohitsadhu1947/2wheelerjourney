import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { regNumber, vehicleType = '2W' } = body

    if (!regNumber) {
      return NextResponse.json(
        { success: false, message: 'Registration number is required' },
        { status: 400 }
      )
    }

    console.log('🔍 Looking up vehicle:', regNumber)

    // Call actual backend API
    const response = await backendClient.get(
      `/vehicle-lookup/v2/retail/${vehicleType}/vehicleDetails`,
      {
        params: {
          vehicleNumber: regNumber,
        },
      }
    )

    console.log('✅ Vehicle lookup successful')

    // Transform response to match frontend expectations
    const vehicleData = response.data
    
    return NextResponse.json({
      success: true,
      results: [
        {
          regNumber: vehicleData.registrationNumber || regNumber.toUpperCase(),
          make: vehicleData.make || vehicleData.manufacturer,
          model: vehicleData.model,
          variant: vehicleData.variant,
          year: vehicleData.registrationYear || vehicleData.year,
          fuelType: vehicleData.fuelType,
          registrationDate: vehicleData.registrationDate,
          rtoCode: vehicleData.rto || vehicleData.rtoCode,
          engineNumber: vehicleData.engineNumber,
          chassisNumber: vehicleData.chassisNumber,
          // Include raw data for reference
          _rawData: vehicleData,
        },
      ],
    })
  } catch (error: any) {
    console.error('❌ Vehicle search error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      return NextResponse.json(
        { success: false, message: 'Vehicle not found. Please check the registration number.' },
        { status: 404 }
      )
    }
    
    if (error.response?.status === 401) {
      return NextResponse.json(
        { success: false, message: 'Authentication failed. Please refresh the page.' },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to search vehicle' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

