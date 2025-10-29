# 💾 Vehicle Data Storage Guide

## Overview

All vehicle API data is stored in `localStorage` for use across Plans, Proposals, and other pages. This ensures data consistency and reduces API calls.

## Storage Structure

### Key Format
```
vehicle.api.{REGISTRATION_NUMBER}
```

**Example:**
```
vehicle.api.UP19L0520
```

### Stored Data Structure

```typescript
{
  timestamp: "2025-10-28T10:26:45.609Z",  // When data was fetched
  regNumber: "UP19L0520",
  rawData: { /* Complete API response */ },
  fullResponse: { /* Full API response object */ },
  
  // Structured sections
  vehicleDetails: {
    make: "HONDA",
    model: "ACTIVA",
    variant: "6G - DLX (110 CC)",
    rtoCode: {
      internalName: "UP19",
      displayName: "UP19 SHAMLI"
    },
    dateOfRegistration: "06/07/2020",
    registrationNo: "UP19L0520",
    engineNo: "JF91EG0059244",
    chassisNo: "ME4JF913BLG059445",
    manufactureDate: "02/2020",
    financierName: "HDFC BANK LTD",
    newVehicle: false,
    vehicleType: "2W"
  },
  
  previousPolicyDetails: {
    applicablePlanTypes: [
      { internalName: "1OD", displayName: "Own Damage (1OD)" },
      { internalName: "1OD+1TP", displayName: "Comprehensive (1OD + 1TP)" }
    ],
    insurerCode: "NEW_INDIA_ASSUR",
    validTill: "01/07/2025",
    hasFiledClaim: "false",
    tpExpiryDate: "01/07/2025",
    odExpiryDate: "",
    policyNumber: "34070031200900002120",
    applicableNoClaimBonus: [
      { internalName: "0", displayName: "0%" },
      { internalName: "20", displayName: "20%" },
      { internalName: "50", displayName: "50%" }
    ],
    recommendedPlanType: {
      internalName: "1OD",
      displayName: "Own Damage (1OD)"
    },
    suggestedNoClaimBonus: {
      internalName: "50",
      displayName: "50%"
    }
  },
  
  customerDetails: {
    fullName: "SUNNY GALIYAN",
    address1: "91 RANGANA",
    address2: "JHINJHANA, , Shamli, Uttar Pradesh,",
    mobileNumber: "",
    emailId: "",
    pincode: "",
    city: "",
    state: ""
  },
  
  nomineeDetails: {
    nomineeName: "",
    nomineeDOB: "",
    relationshipWithNominee: "",
    nomineeGender: ""
  },
  
  newInsuranceDetails: {
    applicablePlanTypes: [
      { internalName: "1OD+1TP", displayName: "Comprehensive" }
    ],
    recommendedPlanType: {
      internalName: "1OD+1TP",
      displayName: "Comprehensive (1OD + 1TP)"
    }
  }
}
```

## Utility Functions

Import from: `@/lib/utils/vehicle-storage`

### Basic Operations

#### Store Vehicle Data
```typescript
import { storeVehicleAPIData } from '@/lib/utils/vehicle-storage'

storeVehicleAPIData('UP19L0520', {
  timestamp: new Date().toISOString(),
  regNumber: 'UP19L0520',
  rawData: apiResponse.data,
  fullResponse: apiResponse,
  // ... other fields
})
```

#### Get Vehicle Data
```typescript
import { getVehicleAPIData } from '@/lib/utils/vehicle-storage'

const vehicleData = getVehicleAPIData('UP19L0520')
if (vehicleData) {
  console.log('Vehicle data:', vehicleData)
}
```

### Specific Data Retrieval

#### Get Previous Policy Details
```typescript
import { getPreviousPolicyDetails } from '@/lib/utils/vehicle-storage'

const policyDetails = getPreviousPolicyDetails('UP19L0520')
if (policyDetails) {
  console.log('Previous insurer:', policyDetails.insurerCode)
  console.log('Policy valid till:', policyDetails.validTill)
}
```

#### Get Customer Details
```typescript
import { getCustomerDetails } from '@/lib/utils/vehicle-storage'

const customer = getCustomerDetails('UP19L0520')
if (customer) {
  console.log('Customer name:', customer.fullName)
  console.log('Address:', customer.address1)
}
```

#### Get Suggested NCB
```typescript
import { getSuggestedNCB } from '@/lib/utils/vehicle-storage'

const ncb = getSuggestedNCB('UP19L0520')
console.log('Suggested NCB:', ncb) // e.g., 50
```

#### Get Recommended Plan Type
```typescript
import { getRecommendedPlanType } from '@/lib/utils/vehicle-storage'

const planType = getRecommendedPlanType('UP19L0520')
console.log('Recommended plan:', planType) // e.g., "1OD+1TP"
```

#### Check if Claim Filed
```typescript
import { hasFiledClaim } from '@/lib/utils/vehicle-storage'

const filed = hasFiledClaim('UP19L0520')
console.log('Has filed claim:', filed) // true or false
```

## Usage in Different Pages

### Plans Page

```typescript
import { 
  getVehicleAPIData, 
  getRecommendedPlanType,
  getApplicablePlanTypes,
  getSuggestedNCB
} from '@/lib/utils/vehicle-storage'

function PlansPage() {
  const regNumber = 'UP19L0520' // Get from URL or context
  
  // Get recommended plan
  const recommendedPlan = getRecommendedPlanType(regNumber)
  
  // Get applicable plan types
  const planTypes = getApplicablePlanTypes(regNumber)
  
  // Get suggested NCB
  const suggestedNCB = getSuggestedNCB(regNumber)
  
  return (
    <div>
      <h2>Recommended: {recommendedPlan}</h2>
      <p>NCB: {suggestedNCB}%</p>
      {planTypes.map(plan => (
        <div key={plan.internalName}>
          {plan.displayName}
        </div>
      ))}
    </div>
  )
}
```

### Proposal Page

```typescript
import { 
  getCustomerDetails,
  getNomineeDetails,
  getVehicleDetails
} from '@/lib/utils/vehicle-storage'

function ProposalPage() {
  const regNumber = 'UP19L0520'
  
  // Pre-fill customer details
  const customer = getCustomerDetails(regNumber)
  const nominee = getNomineeDetails(regNumber)
  const vehicle = getVehicleDetails(regNumber)
  
  const [formData, setFormData] = useState({
    customerName: customer?.fullName || '',
    address: customer?.address1 || '',
    engineNo: vehicle?.engineNo || '',
    chassisNo: vehicle?.chassisNo || '',
    nomineeName: nominee?.nomineeName || ''
  })
  
  return (
    <form>
      <input value={formData.customerName} />
      <input value={formData.address} />
      {/* ... */}
    </form>
  )
}
```

### Checkout Page

```typescript
import { 
  getVehicleAPIData,
  getPreviousPolicyDetails 
} from '@/lib/utils/vehicle-storage'

function CheckoutPage() {
  const regNumber = 'UP19L0520'
  
  const vehicleData = getVehicleAPIData(regNumber)
  const policyDetails = getPreviousPolicyDetails(regNumber)
  
  return (
    <div>
      <h3>Vehicle: {vehicleData?.vehicleDetails?.make} {vehicleData?.vehicleDetails?.model}</h3>
      <p>Previous Policy: {policyDetails?.policyNumber}</p>
    </div>
  )
}
```

## Data Management

### Check if Data Exists
```typescript
import { hasAPIData } from '@/lib/utils/vehicle-storage'

if (!hasAPIData('UP19L0520')) {
  // Fetch from API
}
```

### Check Data Freshness
```typescript
import { isAPIDataStale } from '@/lib/utils/vehicle-storage'

if (isAPIDataStale('UP19L0520', 24)) {
  // Data is older than 24 hours, refresh
}
```

### Get Data Age
```typescript
import { getAPIDataAge } from '@/lib/utils/vehicle-storage'

const age = getAPIDataAge('UP19L0520')
console.log('Data age (ms):', age)
```

### Clear Data
```typescript
import { 
  clearVehicleAPIData, 
  clearAllVehicleAPIData 
} from '@/lib/utils/vehicle-storage'

// Clear specific vehicle
clearVehicleAPIData('UP19L0520')

// Clear all vehicles
clearAllVehicleAPIData()
```

### Get All Stored Vehicles
```typescript
import { getAllStoredVehicles } from '@/lib/utils/vehicle-storage'

const vehicles = getAllStoredVehicles()
console.log('Stored vehicles:', vehicles) // ['UP19L0520', 'DL01AB1234']
```

## Available Data Fields

### Vehicle Details
- `make`, `model`, `variant`
- `registrationNo`, `engineNo`, `chassisNo`
- `dateOfRegistration`, `manufactureDate`
- `rtoCode`, `vehicleType`
- `financierName`, `newVehicle`

### Previous Policy Details
- `insurerCode`, `policyNumber`
- `validTill`, `tpExpiryDate`, `odExpiryDate`
- `hasFiledClaim`
- `applicablePlanTypes`
- `recommendedPlanType`
- `suggestedNoClaimBonus`
- `applicableNoClaimBonus`

### Customer Details
- `fullName`, `mobileNumber`, `emailId`
- `address1`, `address2`
- `city`, `state`, `pincode`
- `gender`, `dobOrDoi`

### Nominee Details
- `nomineeName`, `nomineeDOB`
- `relationshipWithNominee`, `nomineeGender`
- `appointeeName`

### New Insurance Details
- `applicablePlanTypes`
- `recommendedPlanType`

## Best Practices

### 1. Always Check for Data Existence
```typescript
const data = getVehicleAPIData(regNumber)
if (!data) {
  // Handle missing data
  toast.error('Vehicle data not found')
  router.push('/vehicle')
  return
}
```

### 2. Use Specific Getters When Possible
```typescript
// ✅ Good
const ncb = getSuggestedNCB(regNumber)

// ❌ Less efficient
const data = getVehicleAPIData(regNumber)
const ncb = data?.previousPolicyDetails?.suggestedNoClaimBonus?.internalName
```

### 3. Handle Missing Fields Gracefully
```typescript
const customer = getCustomerDetails(regNumber)
const name = customer?.fullName || 'Guest'
const address = customer?.address1 || ''
```

### 4. Refresh Stale Data
```typescript
useEffect(() => {
  if (isAPIDataStale(regNumber, 24)) {
    // Fetch fresh data from API
    fetchVehicleData(regNumber)
  }
}, [regNumber])
```

### 5. Clear Data on Logout/Session End
```typescript
function handleLogout() {
  clearAllVehicleAPIData()
  // ... other cleanup
}
```

## Storage Keys

All vehicle data is stored with these keys:

| Key Pattern | Description | Example |
|-------------|-------------|---------|
| `vehicle.api.{REG}` | Complete API data | `vehicle.api.UP19L0520` |
| `vehicle.selected` | Currently selected vehicle | Used by vehicle page |
| `vehicles` | List of all vehicles | Array of vehicle objects |

## Error Handling

All utility functions include try-catch blocks and log errors:

```typescript
try {
  const data = getVehicleAPIData(regNumber)
  // Use data
} catch (error) {
  console.error('Failed to get vehicle data:', error)
  // Handle error
}
```

## TypeScript Support

All functions are fully typed:

```typescript
interface StoredVehicleAPIData {
  timestamp: string
  regNumber: string
  rawData: any
  fullResponse: any
  vehicleDetails?: VehicleDetails
  previousPolicyDetails?: PreviousPolicyDetails
  customerDetails?: CustomerDetails
  nomineeDetails?: NomineeDetails
  newInsuranceDetails?: NewInsuranceDetails
}
```

## Summary

✅ **Complete API data stored** - All fields from vehicle lookup API  
✅ **Easy access** - Utility functions for common operations  
✅ **Type-safe** - Full TypeScript support  
✅ **Reusable** - Use across Plans, Proposal, Checkout, Policy pages  
✅ **Cached** - Reduces API calls  
✅ **Fresh** - Check data age and refresh when needed  

**Use the stored data to pre-fill forms, show recommendations, and improve user experience! 💾✨**

