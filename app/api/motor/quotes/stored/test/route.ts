import { NextRequest, NextResponse } from 'next/server'
import { query } from '@/lib/db/postgres'

/**
 * Test PostgreSQL Connection
 * Debug endpoint to verify database connectivity
 */

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Testing PostgreSQL connection...')
    
    // Test basic connection
    const result = await query('SELECT NOW() as current_time')
    console.log('✅ Database connected:', result)

    // Test quote_plans table structure in api_first schema
    const tableInfo = await query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'api_first'
        AND table_name = 'quote_plans'
      ORDER BY ordinal_position
    `)
    console.log('📋 api_first.quote_plans table structure:', tableInfo)

    // Test fetching a specific quote
    const searchParams = request.nextUrl.searchParams
    const quoteId = searchParams.get('quoteId') || '175004'
    
    console.log(`🔍 Testing fetch for quoteId: ${quoteId}`)
    
    const quotes = await query(`
      SELECT 
        id,
        "quoteId",
        "resData"
      FROM api_first.quote_plans
      WHERE "quoteId" = $1
      LIMIT 5
    `, [parseInt(quoteId, 10)])
    
    console.log(`✅ Found ${quotes.length} quote plans`)
    console.log('Sample data:', JSON.stringify(quotes[0], null, 2))

    return NextResponse.json({
      success: true,
      connection: result,
      tableStructure: tableInfo,
      sampleQuote: quotes[0] || null,
      totalQuotes: quotes.length,
    })

  } catch (error: any) {
    console.error('❌ Test failed:', error)
    
    return NextResponse.json({
      success: false,
      error: {
        message: error.message,
        code: error.code,
        detail: error.detail,
        stack: error.stack?.split('\n').slice(0, 5),
      }
    }, { status: 500 })
  }
}

