import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

/**
 * Insurance Quotes API Route
 * Fetches insurance quotes for different plan types
 */

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { 
      clientLeadId,
      quoteId, // ✅ Quote ID for update operation
      planType, // "1OD+1TP" (Comprehensive), "1OD" (Own Damage), "1TP" (Third Party)
      registrationNo, // ✅ Registration number at root level
      quoteFrom, // ✅ Array of insurer codes
      vehicleDetails,
      customerDetails,
      previousPolicyDetails,
      newInsuranceDetails, // ✅ Contains user's IDV and coverage updates
      // Legacy fields (for backward compatibility)
      idvPreference = 'minimumIdv',
      ncbPercentage = 0,
      coverages = {},
      quoteProviders = ['DIGIT', 'ICICI_DIGITAL'],
    } = body

    if (!clientLeadId || !planType || (!vehicleDetails?.registrationNo && !registrationNo)) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required fields: clientLeadId, planType, registrationNo' 
        },
        { status: 400 }
      )
    }

    const regNo = registrationNo || vehicleDetails?.registrationNo
    
    console.log(`🔄 ${quoteId ? 'Updating' : 'Fetching'} ${planType} quotes for vehicle:`, regNo)
    if (quoteId) {
      console.log(`📝 Using quoteId for update:`, quoteId)
    }

    // Prepare request payload matching the backend API structure
    const payload: any = {
      quoteFrom: (quoteFrom && quoteFrom.length > 0) ? quoteFrom : quoteProviders, // ✅ Use provided quoteFrom or default (never empty)
      clientLeadId,
      planType, // ✅ Plan type at root level
      registrationNo: regNo, // ✅ Registration at root level
      vehicleDetails: {
        make: vehicleDetails.make,
        model: vehicleDetails.model,
        variant: vehicleDetails.variant,
        rtoCode: regNo?.substring(0, 4) || vehicleDetails.rtoCode,
        dateOfRegistration: vehicleDetails.dateOfRegistration || vehicleDetails.registrationDate,
        registrationNo: regNo,
        vehicleType: vehicleDetails.vehicleType || "2W",
      },
      customerDetails: {
        gender: customerDetails.gender || "MALE",
        pincode: customerDetails.pincode || "125001",
        dobOrDoi: customerDetails.dobOrDoi || "05/11/1991",
        fullName: customerDetails.fullName,
        customerType: customerDetails.customerType || "INDIVIDUAL",
        mobileNumber: customerDetails.mobileNumber,
      },
    }
    
    // ✅ Handle newInsuranceDetails based on plan type
    if (newInsuranceDetails) {
      // Use provided newInsuranceDetails
      payload.newInsuranceDetails = { ...newInsuranceDetails }
      
      // ✅ Remove IDV key for 1TP (Third Party) plans
      if (planType === '1TP' && payload.newInsuranceDetails.idv) {
        delete payload.newInsuranceDetails.idv
      }
    } else {
      // Legacy fallback - build newInsuranceDetails from old fields
      payload.newInsuranceDetails = {
        planType,
        coverages: [],
      }
      
      // ✅ Only add IDV for plans that support it (not 1TP)
      if (planType !== '1TP') {
        payload.newInsuranceDetails.idv = idvPreference
      }
    }
    
    // ✅ Add quoteId if present (for update operation)
    if (quoteId) {
      payload.quoteId = quoteId
    }

    // Add previousPolicyDetails if available
    if (previousPolicyDetails) {
      payload.previousPolicyDetails = previousPolicyDetails
    }
    
    console.log("📤 QUOTE PAYLOAD---->", JSON.stringify(payload, null, 2));
    
    // Call backend API with extended timeout
    const response = await backendClient.post(
      '/motor/v2/2W/quotes',
      payload,
      {
        headers: {
          'x_timeout_request': '60000', // 60 second timeout
        },
      }
    )

    console.log(`✅ ${planType} quotes ${quoteId ? 'updated' : 'fetched'} successfully`)

    // Extract quotes from nested data structure
    const responseData = response.data?.data || response.data
    const quotesArray = responseData?.quotes || []
    
    return NextResponse.json({
      success: true,
      planType,
      quotes: quotesArray,
      quoteId: responseData?.quoteId || quoteId, // Return the quoteId (new or existing)
      idvRange: responseData?.idvRange,
      applicableCoverages: responseData?.applicableCoverages,
      message: quoteId ? 'Quotes updated successfully' : 'Quotes fetched successfully',
      _rawData: response.data,
    })

  } catch (error: any) {
    console.error('❌ Quotes fetch error:', error.response?.data || error.message)
    
    // Handle specific error cases
    if (error.response?.status === 404) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'No quotes available for the selected criteria' 
        },
        { status: 404 }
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

    if (error.code === 'ECONNABORTED' || error.message?.includes('timeout')) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Request timeout. Please try again.' 
        },
        { status: 504 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.response?.data?.message || error.message || 'Failed to fetch quotes' 
      },
      { status: error.response?.status || 500 }
    )
  }
}

