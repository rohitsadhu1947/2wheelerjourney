import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function GET(
  request: NextRequest,
  { params }: { params: { policyId: string } }
) {
  try {
    const { policyId } = params

    if (!policyId) {
      return NextResponse.json(
        { success: false, message: 'Policy ID is required' },
        { status: 400 }
      )
    }

    // TODO: Replace with actual backend API call
    // const response = await backendClient.get(`/policy/${policyId}/documents`)
    
    // Mock policy documents
    const mockResponse = {
      success: true,
      documents: [
        {
          id: 'doc-1',
          type: 'policy',
          url: `/api/policy/${policyId}/documents/doc-1/download`,
          filename: `policy_${policyId}.pdf`,
        },
        {
          id: 'doc-2',
          type: 'invoice',
          url: `/api/policy/${policyId}/documents/doc-2/download`,
          filename: `invoice_${policyId}.pdf`,
        },
        {
          id: 'doc-3',
          type: 'receipt',
          url: `/api/policy/${policyId}/documents/doc-3/download`,
          filename: `receipt_${policyId}.pdf`,
        },
      ],
    }

    return NextResponse.json(mockResponse)
  } catch (error: any) {
    console.error('Fetch policy documents error:', error)
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch documents' },
      { status: 500 }
    )
  }
}

