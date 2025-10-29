# 🔌 API Integration Guide

## Environment Variables

### Required Backend API Configuration

Add these to your `.env.local` file:

```bash
# ===================================
# BACKEND API
# ===================================
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api

# ===================================
# AUTHENTICATION
# ===================================
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=en-gateway
AUTH_CLIENT_SECRET=tYAH8s1sqF1yfOL5s40qg5A6fmpXqnT2
AUTH_USERNAME=spinny_b2c_test
AUTH_PASSWORD=spinny@test

# ===================================
# FRONTEND API
# ===================================
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

## Integrated APIs

### 1. Vehicle Lookup API ✅

**Endpoint:** `GET /vehicle-lookup/v2/retail/{vehicleType}/vehicleDetails`

**Frontend Route:** `POST /api/vehicle/search`

**Usage in Components:**
```typescript
import { useAppDispatch } from '@/lib/store'
import { searchVehicle } from '@/lib/store/slices/vehicleSlice'

// In your component
const dispatch = useAppDispatch()

const handleSearch = async () => {
  const result = await dispatch(searchVehicle('UP19L0520'))
  if (result.type === 'vehicle/search/fulfilled') {
    console.log('Vehicle found:', result.payload)
  }
}
```

**Request Parameters:**
- `vehicleNumber` (required): Vehicle registration number
- `vehicleType` (optional): Default is '2W' (Two Wheeler)
  - Options: '2W', '4W', etc.

**Example Backend Call:**
```bash
curl --location 'https://api-predev.ensuredit.com/en-gateway/api/vehicle-lookup/v2/retail/2W/vehicleDetails?vehicleNumber=UP19L0520' \
--header 'Authorization: Bearer {TOKEN_FROM_COOKIE}'
```

**Response Format:**
```json
{
  "success": true,
  "results": [
    {
      "regNumber": "UP19L0520",
      "make": "Honda",
      "model": "City",
      "variant": "VX CVT",
      "year": "2019",
      "fuelType": "Petrol",
      "registrationDate": "2019-03-15",
      "rtoCode": "UP19",
      "engineNumber": "HN45678912",
      "chassisNumber": "MA3EW51S08C123456"
    }
  ]
}
```

**Error Handling:**
- `404`: Vehicle not found
- `401`: Authentication failed
- `500`: Server error

---

## How Authentication Works

### Automatic Token Injection

All backend API calls automatically include the authentication token:

1. **Token Stored in Cookie** (HTTP-only, secure)
2. **Backend Client Interceptor** fetches token automatically
3. **Authorization Header** added to every request
4. **Auto-Refresh** when token expires

### Flow Diagram
```
Component Action
    ↓
Redux Thunk (searchVehicle)
    ↓
Axios Call to /api/vehicle/search
    ↓
Next.js API Route
    ↓
Backend Client (auto-adds token from cookie)
    ↓
Backend API (with Authorization header)
    ↓
Response back to component
```

---

## API Route Structure

### Current Implementation

```
app/api/
├── auth/
│   ├── token/
│   │   ├── route.ts           ✅ Fetch token
│   │   ├── verify/route.ts    ✅ Verify token from cookie
│   │   └── clear/route.ts     ✅ Clear token
│
├── vehicle/
│   ├── search/route.ts        ✅ Vehicle lookup (INTEGRATED)
│   ├── [regNumber]/route.ts   🔜 Get vehicle details
│   └── validate/route.ts      🔜 Validate vehicle data
│
├── plans/
│   ├── route.ts               🔜 Fetch plans
│   ├── [quotePlanId]/route.ts 🔜 Plan details
│   └── calculate/route.ts     🔜 Calculate premium
│
├── customer/
│   └── fetch/route.ts         🔜 Fetch customer details
│
├── proposal/
│   ├── validate/route.ts      🔜 Validate proposal
│   └── submit/route.ts        🔜 Submit proposal
│
├── payment/
│   ├── initiate/route.ts      🔜 Initiate payment
│   └── verify/route.ts        🔜 Verify payment
│
└── policy/
    ├── generate/route.ts      🔜 Generate policy
    └── [policyId]/
        └── documents/route.ts 🔜 Get documents
```

**Legend:**
- ✅ Integrated with real API
- 🔜 Mock response (ready for integration)

---

## Adding New API Integrations

### Step 1: Share API Details

For each new API, provide:
```
1. Endpoint URL (will be added to base URL)
2. HTTP Method (GET, POST, PUT, DELETE)
3. Request parameters/body
4. Response format
5. Error codes
```

### Step 2: Update API Route

Example for a new endpoint:

```typescript
// app/api/plans/route.ts
import { NextRequest, NextResponse } from 'next/server'
import backendClient from '@/lib/api/backend-client'

export async function GET(request: NextRequest) {
  try {
    const quoteId = request.nextUrl.searchParams.get('quoteId')
    
    // Call backend API (token auto-injected)
    const response = await backendClient.get(
      `/plans/quote/${quoteId}`,
      {
        params: {
          // Add query params
        }
      }
    )
    
    // Transform response if needed
    return NextResponse.json({
      success: true,
      data: response.data
    })
    
  } catch (error: any) {
    console.error('API Error:', error.response?.data || error.message)
    return NextResponse.json(
      { success: false, message: error.message },
      { status: error.response?.status || 500 }
    )
  }
}
```

### Step 3: Test

```bash
# Test the API route
curl http://localhost:3000/api/plans?quoteId=123

# Should return data from backend
```

---

## Environment Configuration

### Development (.env.local)
```bash
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=en-gateway
AUTH_CLIENT_SECRET=tYAH8s1sqF1yfOL5s40qg5A6fmpXqnT2
AUTH_USERNAME=spinny_b2c_test
AUTH_PASSWORD=spinny@test
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

### Production (Vercel)
```bash
BACKEND_API_URL=https://api-prod.ensuredit.com/en-gateway/api
AUTH_TOKEN_URL=https://login.ensuredit.com/auth/realms/ensuredit/protocol/openid-connect/token
AUTH_CLIENT_ID=en-gateway-prod
AUTH_CLIENT_SECRET={PRODUCTION_SECRET}
AUTH_USERNAME={PRODUCTION_USERNAME}
AUTH_PASSWORD={PRODUCTION_PASSWORD}
NEXT_PUBLIC_API_BASE_URL=https://yourdomain.com/api
```

---

## Testing APIs

### 1. Check Authentication
```bash
curl http://localhost:3000/api/auth/token
```

### 2. Test Vehicle Lookup
```bash
curl -X POST http://localhost:3000/api/vehicle/search \
  -H "Content-Type: application/json" \
  -d '{"regNumber":"UP19L0520"}'
```

### 3. Monitor Logs
```bash
# Check Next.js console for:
🔐 Requesting authentication token...
✅ Authentication token received
🔍 Looking up vehicle: UP19L0520
✅ Vehicle lookup successful
```

---

## Error Handling

### Common Errors

**401 Unauthorized**
- Token expired or invalid
- Check authentication credentials
- Token will auto-refresh

**404 Not Found**
- Vehicle/resource not found
- Check registration number
- Verify API endpoint

**500 Server Error**
- Backend API issue
- Check server logs
- Contact backend team

### Error Response Format
```json
{
  "success": false,
  "message": "Error description",
  "error": "Technical error details"
}
```

---

## Next APIs to Integrate

Share the following API details to integrate next:

1. **Plans/Quote APIs**
   - Create quote
   - Fetch plans for quote
   - Calculate premium

2. **Customer APIs**
   - Fetch customer details
   - Validate customer

3. **Proposal APIs**
   - Submit proposal
   - Update proposal

4. **Payment APIs**
   - Initiate payment
   - Verify payment

5. **Policy APIs**
   - Generate policy
   - Download documents

---

## Summary

✅ **Backend API Base URL**: Configured in environment
✅ **Authentication**: Token auto-injected from cookie
✅ **Vehicle Lookup**: Integrated with real API
✅ **Error Handling**: Comprehensive error responses
✅ **Ready for More**: Easy to add new API integrations

**Share the next API details and I'll integrate them! 🚀**

