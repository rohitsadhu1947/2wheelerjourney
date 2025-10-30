import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * CKYC NSTP (Non-STP) API Route
 * Handles document upload for CKYC verification when STP fails
 * Used by insurers like Digit when standard CKYC fails
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      customerType = 'INDIVIDUAL',
      documentDetails,
      customerDetails,
    } = body

    // Validate required fields
    if (!insurerCode || !clientLeadId || !quoteId || !quotePlanId) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required fields: insurerCode, clientLeadId, quoteId, quotePlanId' 
        },
        { status: 400 }
      )
    }

    if (!documentDetails?.documentType || !documentDetails?.base64FrontImage || !documentDetails?.base64BackImage) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing document details. Please provide documentType, base64FrontImage, and base64BackImage' 
        },
        { status: 400 }
      )
    }

    if (!customerDetails?.fullName || !customerDetails?.mobileNumber || !customerDetails?.dateOfBirth || !customerDetails?.gender) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing customer details. Please provide fullName, mobileNumber, dateOfBirth, and gender' 
        },
        { status: 400 }
      )
    }

    console.log(`🔍 NSTP CKYC Verification for ${insurerCode}...`)
    console.log('Request data:', {
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      documentType: documentDetails.documentType,
      customerName: customerDetails.fullName,
    })

    // Prepare NSTP payload
    const nstpPayload = {
      clientLeadId,
      quoteId,
      quotePlanId,
      customerType,
      documentDetails: {
        documentType: documentDetails.documentType,
        base64FrontImage: documentDetails.base64FrontImage,
        base64BackImage: documentDetails.base64BackImage,
      },
      customerDetails: {
        fullName: customerDetails.fullName,
        mobileNumber: customerDetails.mobileNumber,
        dateOfBirth: customerDetails.dateOfBirth,
        gender: customerDetails.gender,
      },
    }

    // Determine API endpoint - default to 4W as per your example
    // Can be made dynamic based on vehicle type if needed
    const vehicleType = '4W' // As per your curl example
    const endpoint = `/ckyc/v2/${vehicleType}/nstp/${insurerCode}`

    console.log(`🔄 Calling NSTP CKYC API: ${endpoint}`)

    // Call backend API with extended timeout
    const response = await backendClient.post(endpoint, nstpPayload, {
      headers: {
        'x_timeout_request': '60000'
      }
    })

    console.log('✅ NSTP CKYC verification successful')

    // Extract data from response
    const responseData = response.data?.data || {}
    const ckycStatus = responseData.ckycStatus || 'UNKNOWN'
    const message = responseData.message || 'CKYC verification completed'

    return NextResponse.json({
      success: true,
      ckycStatus,
      message,
      insurerAPIData: responseData.insurerAPIData,
      kycReason: responseData.insurerAPIData?.kycReason,
      kycVerificationStatus: responseData.insurerAPIData?.kycVerificationStatus,
      mismatchType: responseData.insurerAPIData?.mismatchType,
      requestDocType: responseData.insurerAPIData?.requestDocType,
      _rawData: response.data,
    })

  } catch (error: any) {
    console.error('❌ NSTP CKYC verification error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Invalid CKYC NSTP data' 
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

    if (error.response?.status === 422) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Document validation failed. Please check the uploaded documents.' 
        },
        { status: 422 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to verify CKYC with documents' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

