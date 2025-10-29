import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

// Types
export type IDType = 'pan' | 'aadhaar' | 'passport' | 'voter-id'

export interface Customer {
  fullName?: string
  dateOfBirth?: string
  idType?: IDType
  idNumber?: string
  email?: string
  phone?: string
  address1?: string
  address2?: string
  city?: string
  state?: string
  zip?: string
}

export interface Nominee {
  fullName?: string
  relationship?: string
  dateOfBirth?: string
  phone?: string
}

export type PreviousPolicyType = 'comprehensive' | 'third-party'

export interface PolicyDetails {
  insurer?: string
  expiryDate?: string
  policyNumber?: string
}

export interface PreviousPolicy {
  policyType?: PreviousPolicyType
  odPolicy?: PolicyDetails
  tpPolicy?: PolicyDetails
}

export interface ProposalState {
  customer: Customer
  nominee: Nominee
  previousPolicy: PreviousPolicy
  loading: boolean
  error: string | null
  validationErrors: Record<string, string>
  step: 'basic' | 'complete'
}

// Initial state
const initialState: ProposalState = {
  customer: {},
  nominee: {},
  previousPolicy: {
    policyType: 'comprehensive',
    odPolicy: {},
    tpPolicy: {},
  },
  loading: false,
  error: null,
  validationErrors: {},
  step: 'basic',
}

// Async thunks
export const fetchCustomerDetails = createAsyncThunk(
  'proposal/fetchCustomerDetails',
  async (customerBasic: Partial<Customer>, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/customer/fetch', customerBasic)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch customer details')
    }
  }
)

export const validateProposal = createAsyncThunk(
  'proposal/validate',
  async (proposalData: { customer: Customer; nominee: Nominee; previousPolicy: PreviousPolicy }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/proposal/validate', proposalData)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data || 'Validation failed')
    }
  }
)

export const submitProposal = createAsyncThunk(
  'proposal/submit',
  async (
    {
      quoteId,
      quotePlanId,
      proposalData,
    }: {
      quoteId: string
      quotePlanId: string
      proposalData: { customer: Customer; nominee: Nominee; previousPolicy: PreviousPolicy }
    },
    { rejectWithValue }
  ) => {
    try {
      const response = await axios.post('/api/proposal/submit', {
        quoteId,
        quotePlanId,
        ...proposalData,
      })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to submit proposal')
    }
  }
)

// Slice
const proposalSlice = createSlice({
  name: 'proposal',
  initialState,
  reducers: {
    setCustomer: (state, action: PayloadAction<Customer>) => {
      state.customer = action.payload
    },
    updateCustomerField: (state, action: PayloadAction<{ field: keyof Customer; value: string }>) => {
      state.customer[action.payload.field] = action.payload.value as any
    },
    setNominee: (state, action: PayloadAction<Nominee>) => {
      state.nominee = action.payload
    },
    updateNomineeField: (state, action: PayloadAction<{ field: keyof Nominee; value: string }>) => {
      state.nominee[action.payload.field] = action.payload.value as any
    },
    setPreviousPolicy: (state, action: PayloadAction<PreviousPolicy>) => {
      state.previousPolicy = action.payload
    },
    updatePolicyType: (state, action: PayloadAction<PreviousPolicyType>) => {
      state.previousPolicy.policyType = action.payload
    },
    updateODPolicy: (state, action: PayloadAction<Partial<PolicyDetails>>) => {
      state.previousPolicy.odPolicy = { ...state.previousPolicy.odPolicy, ...action.payload }
    },
    updateTPPolicy: (state, action: PayloadAction<Partial<PolicyDetails>>) => {
      state.previousPolicy.tpPolicy = { ...state.previousPolicy.tpPolicy, ...action.payload }
    },
    setStep: (state, action: PayloadAction<'basic' | 'complete'>) => {
      state.step = action.payload
    },
    setValidationError: (state, action: PayloadAction<{ field: string; error: string }>) => {
      state.validationErrors[action.payload.field] = action.payload.error
    },
    clearValidationErrors: (state) => {
      state.validationErrors = {}
    },
    resetProposal: (state) => {
      state.customer = {}
      state.nominee = {}
      state.previousPolicy = {
        policyType: 'comprehensive',
        odPolicy: {},
        tpPolicy: {},
      }
      state.error = null
      state.validationErrors = {}
      state.step = 'basic'
    },
  },
  extraReducers: (builder) => {
    // Fetch customer details
    builder
      .addCase(fetchCustomerDetails.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchCustomerDetails.fulfilled, (state, action) => {
        state.loading = false
        state.customer = { ...state.customer, ...action.payload }
        state.step = 'complete'
      })
      .addCase(fetchCustomerDetails.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Validate proposal
    builder
      .addCase(validateProposal.pending, (state) => {
        state.loading = true
        state.error = null
        state.validationErrors = {}
      })
      .addCase(validateProposal.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload.valid) {
          state.validationErrors = {}
        }
      })
      .addCase(validateProposal.rejected, (state, action) => {
        state.loading = false
        const errors = action.payload as any
        if (errors.validationErrors) {
          state.validationErrors = errors.validationErrors
        } else {
          state.error = errors as string
        }
      })

    // Submit proposal
    builder
      .addCase(submitProposal.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(submitProposal.fulfilled, (state, action) => {
        state.loading = false
        // Proposal submitted successfully, data handled in checkout slice
      })
      .addCase(submitProposal.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

export const {
  setCustomer,
  updateCustomerField,
  setNominee,
  updateNomineeField,
  setPreviousPolicy,
  updatePolicyType,
  updateODPolicy,
  updateTPPolicy,
  setStep,
  setValidationError,
  clearValidationErrors,
  resetProposal,
} = proposalSlice.actions

export default proposalSlice.reducer

