import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * Motor Insurance Policy Download API Route
 * Fetches policy document in base64 format from backend
 */

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const clientLeadId = searchParams.get('clientLeadId')
    const quoteId = searchParams.get('quoteId')
    const quotePlanId = searchParams.get('quotePlanId')
    const insurerCode = searchParams.get('insurerCode')
    const vehicleType = searchParams.get('vehicleType') || '2W'

    // Validate required fields
    if (!clientLeadId || !quoteId || !quotePlanId || !insurerCode) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required parameters: clientLeadId, quoteId, quotePlanId, insurerCode' 
        },
        { status: 400 }
      )
    }

    console.log(`📄 Fetching policy document for ${insurerCode}...`, {
      clientLeadId,
      quoteId,
      quotePlanId,
      vehicleType,
    })

    // Construct API endpoint
    const endpoint = `/motor/v2/${vehicleType}/${insurerCode}/policyDownload`
    const params = new URLSearchParams({
      clientLeadId,
      quoteId,
      quotePlanId,
    })

    console.log(`🔄 Calling policy download API: ${endpoint}?${params}`)

    // Call backend API
    const response = await backendClient.get(`${endpoint}?${params}`)

    console.log('✅ Policy document fetched successfully')

    // Extract policy data from response
    const policyData = response.data?.data?.policyData || null
    
    if (!policyData || !policyData.policyBase64String) {
      throw new Error('Policy document not available in response')
    }

    return NextResponse.json({
      success: true,
      policyData: {
        policyNo: policyData.policyNo,
        policyBase64String: policyData.policyBase64String,
      },
      insurerCode,
      _rawData: response.data,
    })

  } catch (error: any) {
    console.error('❌ Policy download error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 400) {
      return NextResponse.json(
        { 
          success: false, 
          message: error.response.data?.message || 'Invalid policy download request' 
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
          message: 'Policy document not found. Please try again later.' 
        },
        { status: 404 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to fetch policy document' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

