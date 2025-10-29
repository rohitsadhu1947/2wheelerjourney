# Insurance UI - Production Architecture

## Overview

This document describes the production-ready architecture implemented for the Insurance UI application, transitioning from a v0.dev prototype with dummy data to a fully integrated, scalable application.

## Architecture Components

### 1. Redux Toolkit State Management

#### Store Structure
```
lib/store/
├── index.ts                 # Store configuration with middleware
├── StoreProvider.tsx        # React context provider wrapper
└── slices/
    ├── vehicleSlice.ts      # Vehicle selection & details state
    ├── plansSlice.ts        # Insurance plans & filtering state
    ├── proposalSlice.ts     # Proposal form data & validation
    └── checkoutSlice.ts     # Payment & policy state
```

#### Key Features
- **Centralized State**: All application state managed through Redux
- **TypeScript Support**: Fully typed slices with RootState and AppDispatch
- **Async Operations**: Using `createAsyncThunk` for API calls
- **Normalized Data**: Entity adapter pattern for plans data
- **DevTools Integration**: Redux DevTools enabled in development

#### Usage Example
```typescript
import { useAppDispatch, useAppSelector } from '@/lib/store'
import { fetchPlans, selectFilteredPlans } from '@/lib/store/slices/plansSlice'

function PlansPage() {
  const dispatch = useAppDispatch()
  const plans = useAppSelector(selectFilteredPlans)
  
  useEffect(() => {
    dispatch(fetchPlans({ quoteId: 'quote-123' }))
  }, [dispatch])
  
  return <div>{/* render plans */}</div>
}
```

### 2. Next.js API Routes (BFF Layer)

#### API Structure
```
app/api/
├── vehicle/
│   ├── search/route.ts              # POST /api/vehicle/search
│   ├── [regNumber]/route.ts         # GET /api/vehicle/:regNumber
│   └── validate/route.ts            # POST /api/vehicle/validate
├── plans/
│   ├── route.ts                     # GET /api/plans?quoteId=xxx
│   ├── [quotePlanId]/route.ts       # GET /api/plans/:quotePlanId
│   └── calculate/route.ts           # POST /api/plans/calculate
├── customer/
│   └── fetch/route.ts               # POST /api/customer/fetch
├── proposal/
│   ├── validate/route.ts            # POST /api/proposal/validate
│   └── submit/route.ts              # POST /api/proposal/submit
├── payment/
│   ├── initiate/route.ts            # POST /api/payment/initiate
│   └── verify/route.ts              # POST /api/payment/verify
└── policy/
    ├── generate/route.ts            # POST /api/policy/generate
    └── [policyId]/documents/route.ts # GET /api/policy/:policyId/documents
```

#### BFF Pattern Benefits
- **Abstraction**: Frontend doesn't need to know backend implementation details
- **Transformation**: Adapt backend responses to frontend needs
- **Security**: Hide backend URLs and API keys from client
- **Aggregation**: Combine multiple backend calls into single frontend call
- **Error Handling**: Centralized error transformation

#### Current State
All API routes are implemented with **mock responses**. They follow the expected contract and are ready to be connected to actual backend APIs by:
1. Uncommenting the backend API call
2. Removing the mock response
3. Adjusting response transformation if needed

### 3. HTTP Client Layer

#### Client Files
```
lib/api/
├── client.ts           # Frontend API client (axios instance)
└── backend-client.ts   # Backend API client (for API routes)
```

#### Features
- **Request Interceptors**: Add auth tokens, timestamps, logging
- **Response Interceptors**: Error handling, logging
- **Type Safety**: TypeScript generics for request/response types
- **Error Handling**: Automatic error transformation and retry logic

#### Usage
```typescript
// In Redux slice (createAsyncThunk)
import axios from 'axios'

export const fetchPlans = createAsyncThunk(
  'plans/fetchAll',
  async ({ quoteId }: { quoteId: string }) => {
    const response = await axios.get(`/api/plans?quoteId=${quoteId}`)
    return response.data
  }
)

// In API route (Next.js)
import backendClient from '@/lib/api/backend-client'

export async function GET(request: NextRequest) {
  const response = await backendClient.get('/plans')
  return NextResponse.json(response.data)
}
```

### 4. Constants & Configuration

#### Structure
```
lib/constants/
├── index.ts        # Main exports & app constants
├── insurers.ts     # Insurer configurations & logos
└── addons.ts       # Add-on configurations
```

#### Features
- **Centralized Configuration**: All insurers and addons in one place
- **Type Safety**: Full TypeScript interfaces
- **Helper Functions**: Utility functions for lookups
- **Easy Maintenance**: Single source of truth for all configurations

#### Usage
```typescript
import { getInsurerLogo, getAllInsurers } from '@/lib/constants'

// Get insurer logo
const logo = getInsurerLogo('ICICI Lombard')

// Get all insurers sorted by rating
const topInsurers = getInsurersByRating()
```

## Data Flow Architecture

### Quote-Driven Flow

```
1. Vehicle Search
   └─> POST /api/vehicle/search
       └─> vehicleSlice.searchVehicle()
           └─> Vehicle selected

2. Generate Quote
   └─> POST /api/quote/generate
       └─> quoteId created
       
3. Fetch Plans
   └─> GET /api/plans?quoteId={quoteId}
       └─> plansSlice.fetchPlans()
           └─> Plans displayed & filtered

4. Select Plan
   └─> plansSlice.setSelectedPlan()
       └─> Calculate with addons
           └─> POST /api/plans/calculate

5. Submit Proposal
   └─> POST /api/proposal/submit
       └─> proposalSlice.submitProposal()
           └─> proposalId created

6. Payment Flow
   └─> POST /api/payment/initiate
       └─> checkoutSlice.initiatePayment()
           └─> Razorpay popup
               └─> POST /api/payment/verify
                   └─> Policy generation

7. Generate Policy
   └─> POST /api/policy/generate
       └─> checkoutSlice.generatePolicy()
           └─> Policy documents available
```

### State Management Flow

```
Component (UI)
    ↓ dispatch action
Redux Slice (State)
    ↓ createAsyncThunk
Next.js API Route (BFF)
    ↓ backend request
Backend API (Database)
    ↓ response
Next.js API Route (transform)
    ↓ return data
Redux Slice (update state)
    ↓ useSelector
Component (re-render)
```

## Environment Configuration

See `ENV_SETUP.md` for complete environment variables documentation.

### Key Variables

#### Development
```bash
BACKEND_API_URL=http://localhost:8000/api
ENABLE_API_MOCKING=true
ENABLE_DEBUG_MODE=true
```

#### Production
```bash
BACKEND_API_URL=https://api.production.com
ENABLE_API_MOCKING=false
ENABLE_DEBUG_MODE=false
```

## Migration Checklist

### Phase 1: Setup ✅
- [x] Install Redux Toolkit & dependencies
- [x] Create Redux store configuration
- [x] Create all Redux slices
- [x] Set up Next.js API routes
- [x] Create HTTP client utilities
- [x] Set up constants & configuration
- [x] Wrap app with Redux Provider

### Phase 2: API Integration (Next Steps)
- [ ] Get backend API documentation
- [ ] Update API routes with actual endpoints
- [ ] Test each API route individually
- [ ] Update Redux slices if response format differs
- [ ] Handle edge cases & errors
- [ ] Add request validation

### Phase 3: Component Migration (Next Steps)
- [ ] Update vehicle page to use Redux
- [ ] Update plans page to use Redux
- [ ] Update proposal page to use Redux
- [ ] Update checkout page to use Redux
- [ ] Remove localStorage usage
- [ ] Remove dummy data

### Phase 4: Testing & Deployment
- [ ] Write unit tests for slices
- [ ] Write integration tests for API routes
- [ ] End-to-end testing
- [ ] Performance optimization
- [ ] Deploy to staging
- [ ] Deploy to production

## Best Practices

### State Management
1. **Use typed hooks**: Always use `useAppDispatch` and `useAppSelector`
2. **Selector pattern**: Create selectors for computed state
3. **Async operations**: Use `createAsyncThunk` for API calls
4. **Immutable updates**: Redux Toolkit handles this automatically

### API Routes
1. **Error handling**: Always wrap in try-catch
2. **Validation**: Validate request body/params
3. **Type safety**: Use TypeScript interfaces
4. **Logging**: Log errors for debugging

### Type Safety
1. **Strict mode**: TypeScript strict mode enabled
2. **No any**: Avoid `any` type, use proper interfaces
3. **Generics**: Use generics for reusable code
4. **Inference**: Let TypeScript infer when possible

### Performance
1. **Memoization**: Use `useMemo` and `useCallback`
2. **Code splitting**: Dynamic imports for large components
3. **Lazy loading**: Load data on demand
4. **Caching**: Implement caching strategy for API calls

## Troubleshooting

### Redux State Not Updating
1. Check if action is dispatched
2. Verify reducer is handling the action
3. Check Redux DevTools for state changes
4. Ensure component is using `useAppSelector`

### API Route Errors
1. Check Next.js console for backend errors
2. Verify environment variables are set
3. Test backend API directly
4. Check request/response format

### Build Errors
1. Run `pnpm install` to ensure dependencies
2. Check TypeScript errors with `pnpm type-check`
3. Clear `.next` folder and rebuild
4. Verify all imports are correct

## Next Steps

1. **Share Backend APIs**: Provide actual API endpoints, request/response formats
2. **Database Queries**: Share database schema and query patterns
3. **Authentication**: Implement JWT-based authentication if needed
4. **Testing**: Set up testing framework (Jest, React Testing Library)
5. **CI/CD**: Set up GitHub Actions for automated testing and deployment

## Resources

- [Redux Toolkit Docs](https://redux-toolkit.js.org/)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)
- [TypeScript Best Practices](https://typescript-eslint.io/rules/)
- [Vercel Deployment](https://vercel.com/docs)

