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
      planType, // "1OD+1TP" (Comprehensive), "1OD" (Own Damage), "1TP" (Third Party)
      vehicleDetails,
      customerDetails,
      previousPolicyDetails,
      idvPreference = 'minimumIdv',
      ncbPercentage = 0,
      coverages = {},
      quoteProviders = ['DIGIT', 'ICICI_DIGITAL'],
    } = body

    if (!clientLeadId || !planType || !vehicleDetails?.registrationNo) {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Missing required fields: clientLeadId, planType, registrationNo' 
        },
        { status: 400 }
      )
    }

    console.log(`🔄 Fetching ${planType} quotes for vehicle:`, vehicleDetails.registrationNo)

    // Prepare coverages array - all coverages enabled by default
    const coveragesArray = [
      { coverageCode: "zeroDep", coverageValue: "true" },
      { coverageCode: "engineProtection", coverageValue: "true" },
      { coverageCode: "roadsideAssistance", coverageValue: "true" },
      { coverageCode: "invoiceCover", coverageValue: "true" },
      { coverageCode: "consumable", coverageValue: "true" },
      { coverageCode: "tyreProtection", coverageValue: "true" },
      { coverageCode: "rimProtection", coverageValue: "true" },
      { coverageCode: "lossOfPersonalBelongings", coverageValue: "true" },
      { coverageCode: "PACover", coverageValue: "true" },
      { coverageCode: "llPaidDriver", coverageValue: "true" },
      { coverageCode: "unnamedPaidDriver", coverageValue: "true" },
      { coverageCode: "electricalAccessories", coverageValue: "true" },
      { coverageCode: "nonElectricalAccessories", coverageValue: "true" },
      { coverageCode: "externalBiFuelKit", coverageValue: "true" },
    ]

    // Prepare request payload matching the API structure
    const payload: any = {
      quoteFrom: quoteProviders,
      clientLeadId,
      vehicleDetails: {
        make: vehicleDetails.make,
        model: vehicleDetails.model,
        variant: vehicleDetails.variant,
        rtoCode: vehicleDetails.rtoCode || vehicleDetails.registrationNo?.substring(0, 4),
        dateOfRegistration: vehicleDetails.registrationDate,
        registrationNo: vehicleDetails.registrationNo,
        vehicleType: "2W",
      },
      customerDetails: {
        gender: customerDetails.gender || "MALE",
        pincode: customerDetails.pincode || "125001",
        dobOrDoi: customerDetails.dobOrDoi || "05/11/1991",
        fullName: customerDetails.fullName,
        customerType: "INDIVIDUAL",
        mobileNumber: customerDetails.mobileNumber,
      },
      newInsuranceDetails: {
        idv: idvPreference, // 'minimumIdv', 'maximumIdv', or specific value
        planType,
        coverages: coveragesArray,
      },
    }

    // Add previousPolicyDetails if available
    if (previousPolicyDetails) {
      payload.previousPolicyDetails = previousPolicyDetails
    }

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

    console.log(`✅ ${planType} quotes fetched successfully`)

    // Extract quotes from nested data structure
    const responseData = response.data?.data || response.data
    const quotesArray = responseData?.quotes || []
    
    return NextResponse.json({
      success: true,
      planType,
      quotes: quotesArray,
      quoteId: responseData?.quoteId,
      idvRange: responseData?.idvRange,
      applicableCoverages: responseData?.applicableCoverages,
      message: 'Quotes fetched successfully',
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

