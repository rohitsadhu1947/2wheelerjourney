import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * CKYC Verification API Route
 * Verifies customer details through CKYC for STP (Straight Through Processing)
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      clientLeadId,
      quoteId,
      quotePlanId,
      insurerCode,
      customerDetails 
    } = body

    // Validate required fields
    if (!clientLeadId || !quoteId || !quotePlanId || !insurerCode) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required fields: clientLeadId, quoteId, quotePlanId, insurerCode' 
        },
        { status: 400 }
      )
    }

    if (!customerDetails?.fullName || !customerDetails?.dobOrDoi || !customerDetails?.idType || !customerDetails?.idNumber) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required customer details fields' 
        },
        { status: 400 }
      )
    }

    console.log(`🔍 CKYC Verification for ${insurerCode}...`)

    // Prepare request payload
    const payload = {
      clientLeadId,
      quoteId,
      quotePlanId,
      customerType: "INDIVIDUAL",
      customerDetails: {
        idType: customerDetails.idType,
        idNumber: customerDetails.idNumber,
        dobOrDoi: customerDetails.dobOrDoi,
        fullName: customerDetails.fullName,
        gender: customerDetails.gender || "MALE", // Default if not provided
      },
    }

    console.log('📋 CKYC Request:', {
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      idType: customerDetails.idType,
    })

    // Call backend API
    const response = await backendClient.post(
      `/ckyc/v2/2W/stp/${insurerCode}`,
      payload
    )

    console.log('✅ CKYC verification successful')

    // Extract customer CKYC details from response
    const ckycDetails = response.data?.data?.customerCKYCDetails || null
    const ckycStatus = response.data?.data?.ckycStatus || null
    const message = response.data?.data?.message || 'CKYC verification completed'

    return NextResponse.json({
      success: true,
      ckycStatus,
      message,
      customerCKYCDetails: ckycDetails,
      _rawData: response.data,
      _rawPayload: payload,
    })

  } catch (error: any) {
    console.error('❌ CKYC verification error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Invalid CKYC data' 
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

    if (error.response?.status === 404) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'CKYC details not found for the provided information' 
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to verify CKYC details' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

