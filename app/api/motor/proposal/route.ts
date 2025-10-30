import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * Motor Insurance Proposal API Route
 * Generic proposal submission for all insurers
 * Flow varies by insurer (ICICI, Digit, etc.)
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      isDraft = false,
      vehicleDetails,
      customerDetails,
      newInsuranceDetails,
      previousPolicyDetails,
      nomineeDetails,
      paymentDetails,
      additionalData,
      ckycDetails,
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

    if (!vehicleDetails || !customerDetails || !newInsuranceDetails) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required details: vehicleDetails, customerDetails, newInsuranceDetails' 
        },
        { status: 400 }
      )
    }

    console.log(`📋 Creating Proposal for ${insurerCode}...`)
    console.log('Request data:', {
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      isDraft,
      hasPaymentDetails: !!paymentDetails,
      hasAdditionalData: !!additionalData,
    })

    // Prepare proposal payload based on insurer requirements
    const proposalPayload: any = {
      isDraft,
      clientLeadId,
      quoteId,
      quotePlanId,
      vehicleDetails,
      customerDetails,
      newInsuranceDetails,
    }

    // Add optional fields if provided
    if (previousPolicyDetails) {
      proposalPayload.previousPolicyDetails = previousPolicyDetails
    }

    if (nomineeDetails) {
      proposalPayload.nomineeDetails = nomineeDetails
    }

    if (paymentDetails) {
      proposalPayload.paymentDetails = paymentDetails
    }

    if (additionalData) {
      proposalPayload.additionalData = additionalData
    }

    if (ckycDetails) {
      proposalPayload.ckycDetails = ckycDetails
    }

    // Determine API endpoint based on vehicle type and insurer
    // Default to 2W, can be made dynamic based on vehicleDetails.vehicleType
    const vehicleType = vehicleDetails.vehicleType || '2W'
    const endpoint = `/motor/v2/${vehicleType}/${insurerCode}/proposal`

    console.log(`🔄 Calling proposal API: ${endpoint}`)

    // Call backend API with extended timeout
    const response = await backendClient.post(endpoint, proposalPayload, {
      headers: {
        'x_timeout_request': '60000'
      }
    })

    console.log('✅ Proposal submitted successfully')

    // Extract relevant data from response
    const responseData = response.data?.data || {}
    const status = response.data?.status || 'UNKNOWN'

    return NextResponse.json({
      success: true,
      status,
      data: responseData,
      insurerCode,
      uniqueTransactionId: responseData.insurerAPIData?.uniqueTransactionId,
      invoiceDetails: responseData.insurerAPIData?.invoiceDetails,
      ckycStatus: responseData.insurerAPIData?.ckycStatus,
      makePaymentUrl: responseData.insurerAPIData?.makePaymentUrl,
      _rawData: response.data,
      _rawPayload: proposalPayload,
    })

  } catch (error: any) {
    console.error('❌ Proposal submission error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Invalid proposal data' 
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
          message: error.response.data?.message || 'Validation error in proposal data' 
        },
        { status: 422 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to submit proposal' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

