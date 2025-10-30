import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * Map Transaction to Policy API Route
 * Maps payment transaction ID to the policy after successful payment
 * Used by insurers like Digit after Razorpay payment is completed
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      paymentDetails,
      additionalData,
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

    if (!paymentDetails?.amountCollected) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing payment details. amountCollected is required' 
        },
        { status: 400 }
      )
    }

    if (!additionalData?.paymentTransactionId || !additionalData?.instrumentNumber) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing payment transaction details. paymentTransactionId and instrumentNumber are required' 
        },
        { status: 400 }
      )
    }

    console.log(`💳 Mapping Transaction to Policy for ${insurerCode}...`)
    console.log('Request data:', {
      insurerCode,
      clientLeadId,
      quoteId,
      quotePlanId,
      amountCollected: paymentDetails.amountCollected,
      paymentTransactionId: additionalData.paymentTransactionId,
    })

    // Prepare payload
    const mapTransactionPayload = {
      clientLeadId,
      quoteId,
      quotePlanId,
      paymentDetails: {
        amountCollected: paymentDetails.amountCollected,
      },
      additionalData: {
        paymentDate: additionalData.paymentDate || new Date().toLocaleDateString('en-GB').replace(/\//g, '/'), // DD/MM/YYYY
        instrumentNumber: additionalData.instrumentNumber,
        paymentTransactionId: additionalData.paymentTransactionId,
      },
    }

    // Determine API endpoint - default to 4W as per your example
    // Can be made dynamic based on vehicle type if needed
    const vehicleType = '4W' // As per your curl example
    const endpoint = `/motor/v2/${vehicleType}/${insurerCode}/mapTranIdToPolicy`

    console.log(`🔄 Calling map transaction API: ${endpoint}`)

    // Call backend API with extended timeout
    const response = await backendClient.post(endpoint, mapTransactionPayload, {
      headers: {
        'x_timeout_request': '60000'
      }
    })

    console.log('✅ Transaction mapped to policy successfully')

    // Extract data from response
    const responseData = response.data?.data || {}
    const status = response.data?.status || 'UNKNOWN'

    return NextResponse.json({
      success: true,
      status,
      data: responseData,
      insurerCode,
      policyNumber: responseData.policyNumber,
      policyUrl: responseData.policyUrl,
      _rawData: response.data,
    })

  } catch (error: any) {
    console.error('❌ Map transaction error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Invalid transaction data' 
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
          message: 'Transaction or policy not found. Please contact support.' 
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to map transaction to policy' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

