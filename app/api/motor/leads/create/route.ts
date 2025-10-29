import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * Lead Creation API Route
 * Creates a new lead after vehicle registration
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      customerDetails,
      vehicleDetails,
      mobileNumber 
    } = body

    if (!customerDetails?.fullName || !mobileNumber || !vehicleDetails?.registrationNo) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required fields: fullName, mobileNumber, registrationNo' 
        },
        { status: 400 }
      )
    }

    console.log('🔄 Creating lead for vehicle:', vehicleDetails.registrationNo)

    // Prepare request payload
    const payload = {
      customerDetails: {
        fullName: customerDetails.fullName,
        mobileNumber: mobileNumber,
        email: customerDetails.email || null,
      },
      vehicleDetails: {
        registrationNo: vehicleDetails.registrationNo,
      },
      productInfo: {
        subProduct: 'MOTOR_2W',
        tags: ['MOTOR', '2W'],
      },
    }

    // Call backend API
    const response = await backendClient.post(
      '/motor/v2/leads/create',
      payload
    )

    console.log('✅ Lead created successfully:', response.data)

    // Extract and return critical IDs - data is nested inside response.data.data
    const leadData = response.data.data || response.data
    
    return NextResponse.json({
      success: true,
      leadTransactionId: leadData.leadTransactionId,
      salesLeadId: leadData.salesLeadId,
      clientLeadId: leadData.clientLeadId,
      message: leadData.message || 'Lead created successfully',
      _rawData: response.data,
    })

  } catch (error: any) {
    console.error('❌ Lead creation error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Invalid lead data' 
        },
        { status: 400 }
      )
    }
    
    if (error.response?.status === 401) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Authentication failed. Please refresh the page.' 
        },
        { status: 401 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to create lead' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

