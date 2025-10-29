import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/postgres'

/**
 * Retrieve Stored Quotes from PostgreSQL
 * Fetches quotes from database instead of calling external API
 */

interface QuotePlan {
  id: number
  quoteId: number
  insurerCode: string
  resData: {
    QUOTE: {
      data: {
        insurerCode: string
        inspectionRequired: boolean
        insurerAPIData: any
        idvDetails: any
        premiumDetails: any
      }
      status: string
    }
  }
}

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const quoteId = searchParams.get('quoteId')
    const planType = searchParams.get('planType') // "1OD+1TP", "1OD", or "1TP"

    if (!quoteId) {
      return NextResponse.json(
        { success: false, message: 'quoteId is required' },
        { status: 400 }
      )
    }

    console.log(`🔍 Fetching stored quotes for quoteId: ${quoteId}, planType: ${planType}`)

    // Query to get quote plans from database (api_first schema)
    const queryText = `
      SELECT 
        id,
        "quoteId",
        "resData"
      FROM api_first.quote_plans
      WHERE "quoteId" = $1
      ORDER BY id ASC
    `

    const quotePlans = await query<QuotePlan>(queryText, [parseInt(quoteId, 10)])

    if (!quotePlans || quotePlans.length === 0) {
      console.warn('⚠️ No quote plans found for quoteId:', quoteId)
      return NextResponse.json(
        { success: false, message: 'No quotes found for this ID' },
        { status: 404 }
      )
    }

    console.log(`✅ Found ${quotePlans.length} quote plans in database`)

    // Transform database format to API format
    const quotes = quotePlans.map((plan) => {
      const quoteData = plan.resData?.QUOTE || plan.resData

      // Handle different data structures
      let data = quoteData.data || quoteData
      let status = quoteData.status || 'SUCCESS'

      return {
        data: {
          insurerCode: data.insurerCode,
          inspectionRequired: data.inspectionRequired || false,
          insurerAPIData: data.insurerAPIData || {},
          idvDetails: data.idvDetails || {},
          premiumDetails: data.premiumDetails || {},
        },
        status: status,
        quotePlanId: plan.id,
      }
    })

    // Return in the same format as the API
    const response = {
      success: true,
      planType: planType || '1OD+1TP',
      quotes: quotes,
      quoteId: parseInt(quoteId, 10),
      message: 'Quotes retrieved from database',
      _source: 'database',
    }

    console.log('✅ Successfully formatted quotes from database')

    return NextResponse.json(response)

  } catch (error: any) {
    console.error('❌ Error fetching stored quotes:', {
      message: error.message,
      code: error.code,
      detail: error.detail,
      stack: error.stack,
      quoteId,
      planType,
    })
    
    // Handle specific database errors
    if (error.code === 'ECONNREFUSED') {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Database connection failed. Please try again later.',
          error: {
            code: error.code,
            detail: 'Cannot connect to PostgreSQL database'
          }
        },
        { status: 503 }
      )
    }

    if (error.code === '28P01') {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Database authentication failed',
          error: {
            code: error.code,
            detail: 'Check database credentials'
          }
        },
        { status: 401 }
      )
    }

    if (error.code === '42P01') {
      return NextResponse.json(
        { 
          success: false, 
          message: 'Database table not found',
          error: {
            code: error.code,
            detail: 'quote_plans table does not exist'
          }
        },
        { status: 500 }
      )
    }

    return NextResponse.json(
      { 
        success: false, 
        message: error.message || 'Failed to retrieve stored quotes',
        error: {
          code: error.code,
          detail: error.detail,
          hint: error.hint,
        }
      },
      { status: 500 }
    )
  }
}

