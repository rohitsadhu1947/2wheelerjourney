import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

// Types
export interface PaymentDetails {
  orderId: string
  amount: number
  currency: string
  paymentMethod?: string
  transactionId?: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
}

export interface PolicyDocument {
  id: string
  type: 'policy' | 'invoice' | 'receipt'
  url: string
  filename: string
}

export interface CheckoutState {
  quoteId: string | null
  quotePlanId: string | null
  proposalId: string | null
  policyId: string | null
  payment: PaymentDetails | null
  documents: PolicyDocument[]
  loading: boolean
  error: string | null
  checkoutStep: 'review' | 'payment' | 'confirmation'
}

// Initial state
const initialState: CheckoutState = {
  quoteId: null,
  quotePlanId: null,
  proposalId: null,
  policyId: null,
  payment: null,
  documents: [],
  loading: false,
  error: null,
  checkoutStep: 'review',
}

// Async thunks
export const initiatePayment = createAsyncThunk(
  'checkout/initiatePayment',
  async (
    {
      quoteId,
      quotePlanId,
      proposalId,
      amount,
    }: {
      quoteId: string
      quotePlanId: string
      proposalId: string
      amount: number
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post('/api/payment/initiate', {
        quoteId,
        quotePlanId,
        proposalId,
        amount,
      })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to initiate payment')
    }
  }
)

export const verifyPayment = createAsyncThunk(
  'checkout/verifyPayment',
  async (
    {
      orderId,
      paymentId,
      signature,
    }: {
      orderId: string
      paymentId: string
      signature: string
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post('/api/payment/verify', {
        orderId,
        paymentId,
        signature,
      })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Payment verification failed')
    }
  }
)

export const generatePolicy = createAsyncThunk(
  'checkout/generatePolicy',
  async (
    {
      quoteId,
      quotePlanId,
      proposalId,
      paymentId,
    }: {
      quoteId: string
      quotePlanId: string
      proposalId: string
      paymentId: string
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post('/api/policy/generate', {
        quoteId,
        quotePlanId,
        proposalId,
        paymentId,
      })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to generate policy')
    }
  }
)

export const fetchPolicyDocuments = createAsyncThunk(
  'checkout/fetchDocuments',
  async (policyId: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/policy/${policyId}/documents`)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch documents')
    }
  }
)

export const downloadDocument = createAsyncThunk(
  'checkout/downloadDocument',
  async ({ policyId, documentId }: { policyId: string; documentId: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/policy/${policyId}/documents/${documentId}/download`, {
        responseType: 'blob',
      })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to download document')
    }
  }
)

// Slice
const checkoutSlice = createSlice({
  name: 'checkout',
  initialState,
  reducers: {
    setCheckoutData: (
      state,
      action: PayloadAction<{ quoteId: string; quotePlanId: string; proposalId?: string }>
    ) => {
      state.quoteId = action.payload.quoteId
      state.quotePlanId = action.payload.quotePlanId
      if (action.payload.proposalId) {
        state.proposalId = action.payload.proposalId
      }
    },
    setCheckoutStep: (state, action: PayloadAction<'review' | 'payment' | 'confirmation'>) => {
      state.checkoutStep = action.payload
    },
    updatePaymentStatus: (state, action: PayloadAction<PaymentDetails['status']>) => {
      if (state.payment) {
        state.payment.status = action.payload
      }
    },
    resetCheckout: (state) => {
      state.quoteId = null
      state.quotePlanId = null
      state.proposalId = null
      state.policyId = null
      state.payment = null
      state.documents = []
      state.error = null
      state.checkoutStep = 'review'
    },
  },
  extraReducers: (builder) => {
    // Initiate payment
    builder
      .addCase(initiatePayment.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(initiatePayment.fulfilled, (state, action) => {
        state.loading = false
        state.payment = action.payload
        state.checkoutStep = 'payment'
      })
      .addCase(initiatePayment.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Verify payment
    builder
      .addCase(verifyPayment.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(verifyPayment.fulfilled, (state, action) => {
        state.loading = false
        if (state.payment) {
          state.payment.status = 'completed'
          state.payment.transactionId = action.payload.transactionId
        }
      })
      .addCase(verifyPayment.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
        if (state.payment) {
          state.payment.status = 'failed'
        }
      })

    // Generate policy
    builder
      .addCase(generatePolicy.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(generatePolicy.fulfilled, (state, action) => {
        state.loading = false
        state.policyId = action.payload.policyId
        state.checkoutStep = 'confirmation'
      })
      .addCase(generatePolicy.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Fetch policy documents
    builder
      .addCase(fetchPolicyDocuments.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPolicyDocuments.fulfilled, (state, action) => {
        state.loading = false
        state.documents = action.payload.documents || []
      })
      .addCase(fetchPolicyDocuments.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Download document
    builder
      .addCase(downloadDocument.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(downloadDocument.fulfilled, (state) => {
        state.loading = false
        // Download is handled in the component
      })
      .addCase(downloadDocument.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const { setCheckoutData, setCheckoutStep, updatePaymentStatus, resetCheckout } = checkoutSlice.actions

export default checkoutSlice.reducer

