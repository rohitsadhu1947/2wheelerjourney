import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'
import axios from 'axios'

// Types
export interface Vehicle {
  regNumber: string
  make?: string
  model?: string
  variant?: string
  year?: string
  engineNumber?: string
  chassisNumber?: string
  fuelType?: string
  registrationDate?: string
  rtoCode?: string
}

export interface LeadData {
  leadTransactionId: string
  salesLeadId: string
  clientLeadId: string
}

export interface QuoteData {
  planType: string
  quotes: any[]
  idvRange?: any
  applicableCoverages?: any
}

export interface VehicleState {
  selectedVehicle: Vehicle | null
  vehicleDetails: Vehicle | null
  searchResults: Vehicle[]
  leadData: LeadData | null
  quotesData: {
    comprehensive: QuoteData | null
    ownDamage: QuoteData | null
    thirdParty: QuoteData | null
  }
  loading: boolean
  vehicleSearchLoading: boolean // Separate loading state for vehicle search
  leadCreationLoading: boolean // Separate loading state for lead creation
  quotesLoading: boolean // Separate loading state for quotes
  error: string | null
  validationErrors: Record<string, string>
  ncbPercentage: number
}

// Initial state
const initialState: VehicleState = {
  selectedVehicle: null,
  vehicleDetails: null,
  searchResults: [],
  leadData: null,
  quotesData: {
    comprehensive: null,
    ownDamage: null,
    thirdParty: null,
  },
  loading: false,
  vehicleSearchLoading: false,
  leadCreationLoading: false,
  quotesLoading: false,
  error: null,
  validationErrors: {},
  ncbPercentage: 0,
}

// Async thunks
export const searchVehicle = createAsyncThunk(
  'vehicle/search',
  async (regNumber: string, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/vehicle/search', { regNumber })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to search vehicle')
    }
  }
)

export const fetchVehicleDetails = createAsyncThunk(
  'vehicle/fetchDetails',
  async (regNumber: string, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/vehicle/${regNumber}`)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch vehicle details')
    }
  }
)

export const validateVehicle = createAsyncThunk(
  'vehicle/validate',
  async (vehicleData: Vehicle, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/vehicle/validate', vehicleData)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data || 'Validation failed')
    }
  }
)

export const createLead = createAsyncThunk(
  'vehicle/createLead',
  async (payload: { 
    customerDetails: { fullName: string; email?: string }
    vehicleDetails: { registrationNo: string }
    mobileNumber: string 
  }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/motor/leads/create', payload)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to create lead')
    }
  }
)

export const fetchQuotes = createAsyncThunk(
  'vehicle/fetchQuotes',
  async (payload: {
    clientLeadId: string
    planType: string
    vehicleDetails: any
    customerDetails: any
    ncbPercentage: number
    idvPreference?: string
    coverages?: any
  }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/motor/quotes', payload)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch quotes')
    }
  }
)

export const fetchAllQuotes = createAsyncThunk(
  'vehicle/fetchAllQuotes',
  async (payload: {
    clientLeadId: string
    vehicleDetails: any
    customerDetails: any
    previousPolicyDetails?: any
    ncbPercentage: number
    idvPreference?: string
    coverages?: any
    applicablePlanTypes?: string[]
  }, { rejectWithValue }) => {
    try {
      const planTypes = payload.applicablePlanTypes || ['1OD+1TP', '1OD', '1TP']
      
      // Make parallel API calls for all plan types
     
      const quotePromises = planTypes.map(planType => {
        // console.log("QUOTE FETCH---->", payload, planType);
        return axios.post('/api/motor/quotes', {
          ...payload,
          planType,
        })
        .then(response => ({
          planType,
          data: response.data,
        }))
        .catch(error => ({
          planType,
          error: error.response?.data?.message || 'Failed to fetch quotes',
        }));
      });
      

      const results = await Promise.all(quotePromises)
      
      return results
    } catch (error: any) {
      return rejectWithValue('Failed to fetch quotes')
    }
  }
)

// Fetch stored quotes from PostgreSQL database
export const fetchStoredQuotes = createAsyncThunk(
  'vehicle/fetchStoredQuotes',
  async (payload: {
    quoteIds: { comprehensive?: number; ownDamage?: number; thirdParty?: number }
  }, { rejectWithValue }) => {
    try {
      const results: any[] = []

      // Fetch comprehensive quotes
      if (payload.quoteIds.comprehensive) {
        try {
          const response = await axios.get('/api/motor/quotes/stored', {
            params: {
              quoteId: payload.quoteIds.comprehensive,
              planType: '1OD+1TP',
            },
          })
          results.push({
            planType: '1OD+1TP',
            data: response.data,
          })
        } catch (error: any) {
          console.error('Failed to fetch comprehensive quotes:', error)
        }
      }

      // Fetch own damage quotes
      if (payload.quoteIds.ownDamage) {
        try {
          const response = await axios.get('/api/motor/quotes/stored', {
            params: {
              quoteId: payload.quoteIds.ownDamage,
              planType: '1OD',
            },
          })
          results.push({
            planType: '1OD',
            data: response.data,
          })
        } catch (error: any) {
          console.error('Failed to fetch own damage quotes:', error)
        }
      }

      // Fetch third party quotes
      if (payload.quoteIds.thirdParty) {
        try {
          const response = await axios.get('/api/motor/quotes/stored', {
            params: {
              quoteId: payload.quoteIds.thirdParty,
              planType: '1TP',
            },
          })
          results.push({
            planType: '1TP',
            data: response.data,
          })
        } catch (error: any) {
          console.error('Failed to fetch third party quotes:', error)
        }
      }

      if (results.length === 0) {
        return rejectWithValue('No stored quotes found')
      }

      return results
    } catch (error: any) {
      return rejectWithValue('Failed to fetch stored quotes')
    }
  }
)

// Slice
const vehicleSlice = createSlice({
  name: 'vehicle',
  initialState,
  reducers: {
    setSelectedVehicle: (state, action: PayloadAction<Vehicle>) => {
      state.selectedVehicle = action.payload
      state.error = null
    },
    updateVehicleField: (state, action: PayloadAction<{ field: keyof Vehicle; value: string }>) => {
      if (state.selectedVehicle) {
        state.selectedVehicle[action.payload.field] = action.payload.value as any
      }
    },
    clearVehicle: (state) => {
      state.selectedVehicle = null
      state.vehicleDetails = null
      state.searchResults = []
      state.leadData = null
      state.quotesData = {
        comprehensive: null,
        ownDamage: null,
        thirdParty: null,
      }
      state.error = null
      state.validationErrors = {}
    },
    setValidationError: (state, action: PayloadAction<{ field: string; error: string }>) => {
      state.validationErrors[action.payload.field] = action.payload.error
    },
    clearValidationErrors: (state) => {
      state.validationErrors = {}
    },
    setNCBPercentage: (state, action: PayloadAction<number>) => {
      state.ncbPercentage = action.payload
    },
    setLeadData: (state, action: PayloadAction<LeadData>) => {
      state.leadData = action.payload
    },
    // Update individual quote types for IDV/coverage changes
    updateComprehensiveQuotes: (state, action: PayloadAction<any>) => {
      state.quotesData.comprehensive = action.payload
    },
    updateOwnDamageQuotes: (state, action: PayloadAction<any>) => {
      state.quotesData.ownDamage = action.payload
    },
    updateThirdPartyQuotes: (state, action: PayloadAction<any>) => {
      state.quotesData.thirdParty = action.payload
    },
  },
  extraReducers: (builder) => {
    // Search vehicle
    builder
      .addCase(searchVehicle.pending, (state) => {
        state.vehicleSearchLoading = true
        state.loading = true
        state.error = null
      })
      .addCase(searchVehicle.fulfilled, (state, action) => {
        state.vehicleSearchLoading = false
        state.loading = false
        state.searchResults = action.payload.results || []
        if (action.payload.results && action.payload.results.length > 0) {
          state.selectedVehicle = action.payload.results[0]
        }
      })
      .addCase(searchVehicle.rejected, (state, action) => {
        state.vehicleSearchLoading = false
        state.loading = false
        state.error = action.payload as string
      })

    // Fetch vehicle details
    builder
      .addCase(fetchVehicleDetails.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchVehicleDetails.fulfilled, (state, action) => {
        state.loading = false
        state.vehicleDetails = action.payload
        state.selectedVehicle = action.payload
      })
      .addCase(fetchVehicleDetails.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Validate vehicle
    builder
      .addCase(validateVehicle.pending, (state) => {
        state.loading = true
        state.error = null
        state.validationErrors = {}
      })
      .addCase(validateVehicle.fulfilled, (state, action) => {
        state.loading = false
        if (action.payload.valid) {
          state.validationErrors = {}
        }
      })
      .addCase(validateVehicle.rejected, (state, action) => {
        state.loading = false
        const errors = action.payload as any
        if (errors.validationErrors) {
          state.validationErrors = errors.validationErrors
        } else {
          state.error = errors as string
        }
      })

    // Create lead
    builder
      .addCase(createLead.pending, (state) => {
        state.leadCreationLoading = true
        state.error = null
      })
      .addCase(createLead.fulfilled, (state, action) => {
        state.leadCreationLoading = false
        state.leadData = {
          leadTransactionId: action.payload.leadTransactionId,
          salesLeadId: action.payload.salesLeadId,
          clientLeadId: action.payload.clientLeadId,
        }
        
        // Store lead data in localStorage for CKYC API
        try {
          if (typeof window !== 'undefined') {
            localStorage.setItem('lead.data', JSON.stringify({
              leadTransactionId: action.payload.leadTransactionId,
              salesLeadId: action.payload.salesLeadId,
              clientLeadId: action.payload.clientLeadId,
              timestamp: new Date().toISOString(),
            }))
          }
        } catch (e) {
          console.error('Failed to store lead data:', e)
        }
      })
      .addCase(createLead.rejected, (state, action) => {
        state.leadCreationLoading = false
        state.error = action.payload as string
      })

    // Fetch quotes (single plan type)
    builder
      .addCase(fetchQuotes.pending, (state) => {
        state.quotesLoading = true
        state.loading = true
        state.error = null
      })
      .addCase(fetchQuotes.fulfilled, (state, action) => {
        state.quotesLoading = false
        state.loading = false
        const planType = action.payload.planType
        if (planType === '1OD+1TP') {
          state.quotesData.comprehensive = action.payload
        } else if (planType === '1OD') {
          state.quotesData.ownDamage = action.payload
        } else if (planType === '1TP') {
          state.quotesData.thirdParty = action.payload
        }
      })
      .addCase(fetchQuotes.rejected, (state, action) => {
        state.quotesLoading = false
        state.loading = false
        state.error = action.payload as string
      })

    // Fetch all quotes (parallel)
    builder
      .addCase(fetchAllQuotes.pending, (state) => {
        state.quotesLoading = true
        state.loading = true
        state.error = null
      })
      .addCase(fetchAllQuotes.fulfilled, (state, action) => {
        state.quotesLoading = false
        state.loading = false
        
        // Storage for quote IDs
        const quoteIds: any = {}
        
        // Process results from parallel calls
        action.payload.forEach((result: any) => {
          if (!result.error) {
            const planType = result.planType
            if (planType === '1OD+1TP') {
              state.quotesData.comprehensive = result.data
              if (result.data.quoteId) {
                quoteIds.comprehensive = result.data.quoteId
              }
            } else if (planType === '1OD') {
              state.quotesData.ownDamage = result.data
              if (result.data.quoteId) {
                quoteIds.ownDamage = result.data.quoteId
              }
            } else if (planType === '1TP') {
              state.quotesData.thirdParty = result.data
              if (result.data.quoteId) {
                quoteIds.thirdParty = result.data.quoteId
              }
            }
          }
        })
        
        // Store quote IDs in localStorage for CKYC API
        try {
          if (typeof window !== 'undefined' && Object.keys(quoteIds).length > 0) {
            localStorage.setItem('quotes.ids', JSON.stringify(quoteIds))
          }
        } catch (e) {
          console.error('Failed to store quote IDs:', e)
        }
      })
      .addCase(fetchAllQuotes.rejected, (state, action) => {
        state.quotesLoading = false
        state.loading = false
        state.error = action.payload as string
      })

        // Fetch stored quotes (from database)
        builder
          .addCase(fetchStoredQuotes.pending, (state) => {
            state.quotesLoading = true
            state.loading = true
            state.error = null
          })
          .addCase(fetchStoredQuotes.fulfilled, (state, action) => {
            state.quotesLoading = false
            state.loading = false
            // Process results from database - same format as fetchAllQuotes
            action.payload.forEach((result: any) => {
              if (!result.error && result.data) {
                const planType = result.planType
                if (planType === '1OD+1TP') {
                  state.quotesData.comprehensive = result.data
                } else if (planType === '1OD') {
                  state.quotesData.ownDamage = result.data
                } else if (planType === '1TP') {
                  state.quotesData.thirdParty = result.data
                }
              }
            })
          })
          .addCase(fetchStoredQuotes.rejected, (state, action) => {
            state.quotesLoading = false
            state.loading = false
            state.error = action.payload as string
          })
  },
})

export const {
  setSelectedVehicle,
  updateVehicleField,
  clearVehicle,
  setValidationError,
  clearValidationErrors,
  setNCBPercentage,
  setLeadData,
  updateComprehensiveQuotes,
  updateOwnDamageQuotes,
  updateThirdPartyQuotes,
} = vehicleSlice.actions

export default vehicleSlice.reducer

