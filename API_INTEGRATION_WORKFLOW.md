# API Integration Workflow Documentation

## Overview
This document outlines the complete API integration workflow implemented for the insurance application, from vehicle registration to quote fetching.

---

## Workflow Steps

### **Step 1: Vehicle Registration & Lead Creation**

#### 1.1 Vehicle Lookup API
**Endpoint:** `POST /api/vehicle/search`  
**Backend:** `GET https://api-predev.ensuredit.com/en-gateway/api/vehicle-lookup/v2/retail/2W/vehicleDetails`

**Request:**
```typescript
{
  regNumber: string,      // Vehicle registration number (e.g., "UP19L0520")
  vehicleType: string     // Default: "2W"
}
```

**Response:**
```typescript
{
  success: boolean,
  results: [{
    regNumber: string,
    make: string,
    model: string,
    variant: string,
    year: string,
    fuelType: string,
    registrationDate: string,
    rtoCode: string,
    engineNumber: string,
    chassisNumber: string,
    _rawData: object        // Complete API response
  }]
}
```

**Storage:**
- Full vehicle data stored in `localStorage` at key: `vehicle.api.{regNumber}`
- Selected vehicle stored at: `vehicle.selected`
- Vehicles list stored at: `vehicles`

#### 1.2 Lead Creation API (Auto-triggered after vehicle lookup)
**Endpoint:** `POST /api/motor/leads/create`  
**Backend:** `POST https://api-predev.ensuredit.com/en-gateway/api/motor/v2/leads/create`

**Request:**
```typescript
{
  customerDetails: {
    fullName: string,       // From vehicle API response (owner name)
    mobileNumber: string,   // Default: "9999999999" (TODO: User input)
    email?: string          // Optional, from vehicle API
  },
  vehicleDetails: {
    registrationNo: string  // Vehicle registration number
  },
  productInfo: {
    subProduct: "MOTOR_2W",
    tags: ["MOTOR", "2W"]
  }
}
```

**Response (Critical IDs):**
```typescript
{
  success: boolean,
  leadTransactionId: string,
  salesLeadId: string,
  clientLeadId: string,     // REQUIRED for quote API
  _rawData: object
}
```

**Storage:**
- Lead data stored in `localStorage` at key: `vehicle.lead.{regNumber}`
- Lead data also stored in Redux state: `state.vehicle.leadData`

---

### **Step 2: NCB (No Claim Bonus) Capture**

**UI Flow:**
1. User clicks "View Quotes" button on vehicle details page
2. NCB popup appears asking about claim history
3. User selects:
   - **Yes (Made a claim):** NCB automatically set to 0%
   - **No (No claims):** User selects NCB percentage from options: [0, 20, 25, 35, 45, 50]%

**Storage:**
- NCB percentage stored in Redux state: `state.vehicle.ncbPercentage`
- Backup storage in `localStorage` at key: `selectedNCB`

---

### **Step 3: Parallel Quote Fetching**

After NCB selection, the system automatically fetches quotes for all applicable plan types in parallel.

#### 3.1 Quote API
**Endpoint:** `POST /api/motor/quotes`  
**Backend:** `POST https://api-predev.ensuredit.com/en-gateway/api/motor/v2/2W/quotes`

**Request:**
```typescript
{
  clientLeadId: string,           // From lead creation response
  planType: string,               // "1OD+1TP" | "1OD" | "1TP"
  vehicleDetails: {
    registrationNo: string,
    make: string,
    model: string,
    variant: string,
    fuelType: string,
    registrationDate: string,
    manufacturingYear: string,
    cubicCapacity: string
  },
  customerDetails: {
    fullName: string,
    mobileNumber: string,
    email?: string
  },
  idvPreference: {
    type: string,                 // "minimumIdv" | "maximumIdv" | "customIdv"
    value?: number                // Required if type is "customIdv"
  },
  ncbPercentage: number,          // From NCB capture step
  coverages: {
    // All coverages start as false, user can enable in plans page
    zeroDep: boolean,
    engineProtection: boolean,
    roadsideAssistance: boolean,
    invoiceCover: boolean,
    consumable: boolean,
    tyreProtection: boolean,
    rimProtection: boolean,
    lossOfPersonalBelongings: boolean,
    PACover: boolean,
    llPaidDriver: boolean,
    unnamedPaidDriver: boolean,
    electricalAccessories: boolean,
    nonElectricalAccessories: boolean,
    externalBiFuelKit: boolean
  },
  quoteProviders: string[]        // ["DIGIT", "ICICI_DIGITAL"]
}
```

**Headers:**
```typescript
{
  "x_timeout_request": "60000"    // 60 second timeout
}
```

**Response:**
```typescript
{
  success: boolean,
  planType: string,
  quotes: Array<{
    insurer: string,
    premium: number,
    idv: number,
    features: string[],
    coverages: object
  }>,
  idvRange: {
    minimum: number,
    maximum: number
  },
  applicableCoverages: string[],
  _rawData: object
}
```

#### 3.2 Parallel Fetching Implementation
The system makes **three parallel API calls** for different plan types:

1. **Comprehensive** (`planType: "1OD+1TP"`)
   - Own Damage + Third Party coverage
   
2. **Own Damage Only** (`planType: "1OD"`)
   - Only own vehicle damage coverage
   
3. **Third Party Only** (`planType: "1TP"`)
   - Only third party liability coverage

**Redux Implementation:**
```typescript
// Thunk: fetchAllQuotes
// Makes parallel calls using Promise.all()
const results = await Promise.all([
  fetch quotes for "1OD+1TP",
  fetch quotes for "1OD",
  fetch quotes for "1TP"
])
```

**Storage:**
Redux state stores quotes separately by plan type:
```typescript
state.vehicle.quotesData = {
  comprehensive: QuoteData | null,
  ownDamage: QuoteData | null,
  thirdParty: QuoteData | null
}
```

---

## Available Coverages (Add-ons)

The following coverages are displayed in the plans page filters:

1. **Zero Depreciation** (`zeroDep`)
2. **Engine Protection** (`engineProtection`)
3. **Roadside Assistance** (`roadsideAssistance`)
4. **Return to Invoice** (`invoiceCover`)
5. **Consumables** (`consumable`)
6. **Tyre & Rim Protection** (`tyreProtection`, `rimProtection`)
7. **Personal Belongings Loss** (`lossOfPersonalBelongings`)
8. **Personal Accident Cover** (`PACover`)
9. **Paid Driver Coverage** (`llPaidDriver`, `unnamedPaidDriver`)
10. **Electrical/Non-electrical Accessories** (`electricalAccessories`, `nonElectricalAccessories`)
11. **External Bi-fuel Kit** (`externalBiFuelKit`)

---

## Environment Variables

Required environment variables for API integration:

```env
# Backend API Base URL
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api

# Authentication (Keycloak)
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=your_client_id
AUTH_CLIENT_SECRET=your_client_secret
AUTH_USERNAME=your_username
AUTH_PASSWORD=your_password
```

---

## Redux State Structure

```typescript
interface VehicleState {
  selectedVehicle: Vehicle | null
  vehicleDetails: Vehicle | null
  searchResults: Vehicle[]
  
  leadData: {
    leadTransactionId: string
    salesLeadId: string
    clientLeadId: string
  } | null
  
  quotesData: {
    comprehensive: QuoteData | null
    ownDamage: QuoteData | null
    thirdParty: QuoteData | null
  }
  
  ncbPercentage: number
  loading: boolean
  error: string | null
  validationErrors: Record<string, string>
}

interface QuoteData {
  planType: string
  quotes: any[]
  idvRange?: any
  applicableCoverages?: any
}
```

---

## API Routes (BFF Layer)

### Vehicle APIs
- `POST /api/vehicle/search` - Vehicle lookup proxy

### Motor APIs
- `POST /api/motor/leads/create` - Lead creation proxy
- `POST /api/motor/quotes` - Quote fetching proxy

### Auth APIs
- `POST /api/auth/token` - Fetch and store auth token in HTTP-only cookies
- `GET /api/auth/token/verify` - Verify token from cookies
- `POST /api/auth/token/clear` - Clear auth token from cookies

---

## User Flow Summary

1. **User enters vehicle registration number**
   - System calls vehicle lookup API
   - Displays vehicle details
   - Automatically creates lead in background

2. **User reviews vehicle details**
   - Can edit registration, specifications, insurance history
   - Clicks "View Quotes" button

3. **NCB popup appears**
   - User answers claim history question
   - Selects NCB percentage (if no claims)

4. **System fetches quotes automatically**
   - Makes 3 parallel API calls for all plan types
   - Shows loading state
   - Stores quotes in Redux

5. **User navigated to plans page**
   - Can view and compare quotes
   - Can apply coverage filters
   - Can select a plan and proceed to checkout

---

## Error Handling

### Vehicle Lookup Errors
- **404:** "Vehicle not found. Please check the registration number."
- **401:** "Authentication failed. Please refresh the page."
- **500:** Generic error message

### Lead Creation Errors
- Errors logged to console but don't block user flow
- Lead creation happens in background

### Quote Fetching Errors
- **404:** "No quotes available for the selected criteria"
- **401:** "Authentication failed. Please refresh the page."
- **504:** "Request timeout. Please try again."
- Shows user-friendly toast notification

---

## TODO Items

1. **Mobile Number Input:** Replace hardcoded mobile number "9999999999" with actual user input
2. **Email Input:** Capture user email for better lead tracking
3. **Quote Refresh:** Implement ability to re-fetch quotes with different parameters
4. **Coverage Toggles:** Connect add-on toggles in plans page to re-fetch quotes with updated coverages

---

## Testing Checklist

- [ ] Vehicle lookup with valid registration number
- [ ] Vehicle lookup with invalid registration number
- [ ] Lead creation after vehicle lookup
- [ ] NCB popup flow (both Yes and No options)
- [ ] Parallel quote fetching for all plan types
- [ ] Quote data stored correctly in Redux
- [ ] Navigation to plans page after quotes fetch
- [ ] Error handling for each API call
- [ ] Authentication token refresh on expiry
- [ ] LocalStorage persistence across page refreshes

---

## Notes

- All dates are handled in IST timezone (UTC+5:30)
- Date format: DD-MM-YYYY or DD/MM/YYYY for display
- ISO format for storage and API calls
- Vehicle data persists in localStorage for offline access
- Lead and quote data also backed up in localStorage
- Authentication uses HTTP-only cookies for security

