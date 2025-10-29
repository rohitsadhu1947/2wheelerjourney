import { createSlice, createAsyncThunk, createEntityAdapter, PayloadAction } from '@reduxjs/toolkit'
import type { RootState } from '../index'
import axios from 'axios'

// Types
export interface PlanBreakdown {
  base: number
  addons: number
  ncb: number
  discount: number
  subtotal: number
  gst: number
  total: number
}

export interface InsurancePlan {
  id: string
  quotePlanId: string
  insurer: string
  planType: 'Comprehensive' | 'Third-Party' | 'Own Damage'
  price: number
  idv: number
  garages: number
  settlementRatio: number
  claimSupport: string
  rating: number
  features: string[]
  breakdown?: PlanBreakdown
  logo?: string
  recommended?: boolean
}

export interface PlansFilters {
  sortBy: 'price-low' | 'price-high' | 'idv-high' | 'rating'
  planTypes: string[]
  priceRange: [number, number]
  minIDV?: number
  insurers: string[]
}

export interface PlansState {
  quoteId: string | null
  plans: { [key: string]: InsurancePlan }
  ids: string[]
  filteredIds: string[]
  selectedPlanId: string | null
  selectedAddons: string[]
  filters: PlansFilters
  loading: boolean
  error: string | null
}

// Entity adapter for normalized data
const plansAdapter = createEntityAdapter<InsurancePlan>({
  selectId: (plan) => plan.id,
  sortComparer: (a, b) => a.price - b.price,
})

// Initial state
const initialState: PlansState = {
  quoteId: null,
  plans: {},
  ids: [],
  filteredIds: [],
  selectedPlanId: null,
  selectedAddons: [],
  filters: {
    sortBy: 'price-low',
    planTypes: [],
    priceRange: [0, 50000],
    insurers: [],
  },
  loading: false,
  error: null,
}

// Async thunks
export const fetchPlans = createAsyncThunk(
  'plans/fetchAll',
  async ({ quoteId }: { quoteId: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/plans?quoteId=${quoteId}`)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch plans')
    }
  }
)

export const fetchPlanDetails = createAsyncThunk(
  'plans/fetchDetails',
  async ({ quotePlanId }: { quotePlanId: string }, { rejectWithValue }) => {
    try {
      const response = await axios.get(`/api/plans/${quotePlanId}`)
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to fetch plan details')
    }
  }
)

export const calculatePremium = createAsyncThunk(
  'plans/calculatePremium',
  async ({ quotePlanId, addons }: { quotePlanId: string; addons: string[] }, { rejectWithValue }) => {
    try {
      const response = await axios.post('/api/plans/calculate', { quotePlanId, addons })
      return response.data
    } catch (error: any) {
      return rejectWithValue(error.response?.data?.message || 'Failed to calculate premium')
    }
  }
)

// Slice
const plansSlice = createSlice({
  name: 'plans',
  initialState,
  reducers: {
    setQuoteId: (state, action: PayloadAction<string>) => {
      state.quoteId = action.payload
    },
    setSelectedPlan: (state, action: PayloadAction<string>) => {
      state.selectedPlanId = action.payload
    },
    toggleAddon: (state, action: PayloadAction<string>) => {
      const addonId = action.payload
      const index = state.selectedAddons.indexOf(addonId)
      if (index > -1) {
        state.selectedAddons.splice(index, 1)
      } else {
        state.selectedAddons.push(addonId)
      }
    },
    setAddons: (state, action: PayloadAction<string[]>) => {
      state.selectedAddons = action.payload
    },
    updateFilters: (state, action: PayloadAction<Partial<PlansFilters>>) => {
      state.filters = { ...state.filters, ...action.payload }
      // Apply filters to plans
      state.filteredIds = applyFilters(state.ids, state.plans, state.filters)
    },
    sortPlans: (state, action: PayloadAction<PlansFilters['sortBy']>) => {
      state.filters.sortBy = action.payload
      state.filteredIds = sortPlanIds(state.filteredIds, state.plans, action.payload)
    },
    clearFilters: (state) => {
      state.filters = initialState.filters
      state.filteredIds = state.ids
    },
    clearPlans: (state) => {
      state.plans = {}
      state.ids = []
      state.filteredIds = []
      state.selectedPlanId = null
      state.selectedAddons = []
      state.error = null
    },
  },
  extraReducers: (builder) => {
    // Fetch plans
    builder
      .addCase(fetchPlans.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPlans.fulfilled, (state, action) => {
        state.loading = false
        state.quoteId = action.payload.quoteId
        
        // Normalize plans data
        const plans = action.payload.plans || []
        state.plans = {}
        state.ids = []
        
        plans.forEach((plan: InsurancePlan) => {
          state.plans[plan.id] = plan
          state.ids.push(plan.id)
        })
        
        state.filteredIds = state.ids
      })
      .addCase(fetchPlans.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Fetch plan details
    builder
      .addCase(fetchPlanDetails.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchPlanDetails.fulfilled, (state, action) => {
        state.loading = false
        const plan = action.payload
        if (plan && plan.id) {
          state.plans[plan.id] = { ...state.plans[plan.id], ...plan }
        }
      })
      .addCase(fetchPlanDetails.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })

    // Calculate premium
    builder
      .addCase(calculatePremium.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(calculatePremium.fulfilled, (state, action) => {
        state.loading = false
        const { planId, breakdown } = action.payload
        if (state.plans[planId]) {
          state.plans[planId].breakdown = breakdown
          state.plans[planId].price = breakdown.total
        }
      })
      .addCase(calculatePremium.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload as string
      })
  },
})

// Helper functions
function applyFilters(ids: string[], plans: { [key: string]: InsurancePlan }, filters: PlansFilters): string[] {
  return ids.filter((id) => {
    const plan = plans[id]
    if (!plan) return false

    // Filter by plan types
    if (filters.planTypes.length > 0 && !filters.planTypes.includes(plan.planType)) {
      return false
    }

    // Filter by price range
    if (plan.price < filters.priceRange[0] || plan.price > filters.priceRange[1]) {
      return false
    }

    // Filter by insurers
    if (filters.insurers.length > 0 && !filters.insurers.includes(plan.insurer)) {
      return false
    }

    // Filter by minimum IDV
    if (filters.minIDV && plan.idv < filters.minIDV) {
      return false
    }

    return true
  })
}

function sortPlanIds(ids: string[], plans: { [key: string]: InsurancePlan }, sortBy: PlansFilters['sortBy']): string[] {
  return [...ids].sort((a, b) => {
    const planA = plans[a]
    const planB = plans[b]

    switch (sortBy) {
      case 'price-low':
        return planA.price - planB.price
      case 'price-high':
        return planB.price - planA.price
      case 'idv-high':
        return planB.idv - planA.idv
      case 'rating':
        return planB.settlementRatio - planA.settlementRatio
      default:
        return 0
    }
  })
}

// Selectors
export const selectAllPlans = (state: RootState) => 
  state.plans.ids.map(id => state.plans.plans[id])

export const selectFilteredPlans = (state: RootState) => 
  state.plans.filteredIds.map(id => state.plans.plans[id])

export const selectPlanById = (state: RootState, planId: string) => 
  state.plans.plans[planId]

export const selectSelectedPlan = (state: RootState) => 
  state.plans.selectedPlanId ? state.plans.plans[state.plans.selectedPlanId] : null

export const {
  setQuoteId,
  setSelectedPlan,
  toggleAddon,
  setAddons,
  updateFilters,
  sortPlans,
  clearFilters,
  clearPlans,
} = plansSlice.actions

export default plansSlice.reducer

