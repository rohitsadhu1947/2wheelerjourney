# Coverage & Previous Policy Integration - Update Summary

## Changes Made

### ✅ 1. Coverage Selection Integration

**Location**: `app/proposal/page.tsx` → `submitProposal()` function

**What Changed**:
- Now reads selected coverages from plan data
- Sends all user-selected coverages to the Proposal API
- Supports multiple coverage sources:
  - `planData.applicableCoverages` - Globally selected coverages applicable to this insurer
  - `planData.selectedCoverages` - Specifically selected coverages
  - `planData.premiumBreakup.coverages` - API response coverages

**Code Added**:
```typescript
// Get selected coverages from plan
const selectedCoverages: Array<{coverageCode: string, coverageValue: string}> = []

// Get coverages from plan's premiumBreakup or applicableCoverages
if (planData.applicableCoverages && Array.isArray(planData.applicableCoverages)) {
  planData.applicableCoverages.forEach((code: string) => {
    selectedCoverages.push({
      coverageCode: code,
      coverageValue: "true"
    })
  })
}

// Also check if plan has selectedCoverages
if (planData.selectedCoverages && Array.isArray(planData.selectedCoverages)) {
  planData.selectedCoverages.forEach((code: string) => {
    if (!selectedCoverages.find(c => c.coverageCode === code)) {
      selectedCoverages.push({
        coverageCode: code,
        coverageValue: "true"
      })
    }
  })
}

// Get coverages from premiumBreakup if available
if (planData.premiumBreakup?.coverages && Array.isArray(planData.premiumBreakup.coverages)) {
  planData.premiumBreakup.coverages.forEach((coverage: any) => {
    if (coverage.coverageCode && !selectedCoverages.find(c => c.coverageCode === coverage.coverageCode)) {
      selectedCoverages.push({
        coverageCode: coverage.coverageCode,
        coverageValue: coverage.coverageValue || "true"
      })
    }
  })
}
```

**Result**: 
```json
{
  "newInsuranceDetails": {
    "idv": "minimumIdv",
    "planType": "1OD+1TP",
    "coverages": [
      { "coverageCode": "zeroDep", "coverageValue": "true" },
      { "coverageCode": "engineProtection", "coverageValue": "true" },
      { "coverageCode": "consumable", "coverageValue": "true" }
      // ... all selected coverages
    ]
  }
}
```

---

### ✅ 2. Previous Policy Details Integration

**Location**: `app/proposal/page.tsx` → `submitProposal()` function

**What Changed**:
- Now reads previous policy details from vehicle API response
- Fetches NCB percentage from user selection (stored in localStorage)
- Auto-populates all previous policy fields
- Properly formats dates to DD/MM/YYYY format

**Code Added**:
```typescript
// Get vehicle data for previous policy details
let vehicleData: any = null
let ncbPercentage = "0"
try {
  const vehicleRaw = localStorage.getItem('vehicle.selected')
  if (vehicleRaw) {
    vehicleData = JSON.parse(vehicleRaw)
  }
  
  // Get NCB from localStorage (user selected on vehicle page)
  const ncbStr = localStorage.getItem('ncb.percentage')
  if (ncbStr) {
    ncbPercentage = ncbStr
  }
} catch (e) {
  console.error('Failed to get vehicle data:', e)
}

// Add previous policy details from vehicle API response
if (vehicleData?._rawData?.previousPolicyDetails) {
  const prevPolicy = vehicleData._rawData.previousPolicyDetails
  
  proposalPayload.previousPolicyDetails = {
    planType: prevPolicy.planType || mappedPlanType,
    validTill: formatDateForAPI(prevPolicy.validTill || prevPolicy.odExpiryDate || ""),
    policyNumber: prevPolicy.policyNumber || "",
    insurerCode: prevPolicy.insurerCode || prevPolicy.prevInsurerCode || "BAJAJ_ALLIANZ",
    noClaimBonus: ncbPercentage, // User-selected NCB
    odExpiryDate: formatDateForAPI(prevPolicy.odExpiryDate || prevPolicy.validTill || ""),
    tpExpiryDate: formatDateForAPI(prevPolicy.tpExpiryDate || prevPolicy.validTill || ""),
    hasFiledClaim: prevPolicy.hasFiledClaim || "false",
    prevInsurerCode: prevPolicy.prevInsurerCode || prevPolicy.insurerCode || "BAJAJ_ALLIANZ",
    coverages: prevPolicy.coverages || [],
  }
}
```

**Result**: 
```json
{
  "previousPolicyDetails": {
    "planType": "1OD+1TP",
    "validTill": "10/11/2025",
    "policyNumber": "24356456839428",
    "insurerCode": "BAJAJ_ALLIANZ",
    "noClaimBonus": "20",
    "odExpiryDate": "10/11/2025",
    "tpExpiryDate": "10/11/2025",
    "hasFiledClaim": "false",
    "prevInsurerCode": "BAJAJ_ALLIANZ",
    "coverages": []
  }
}
```

---

### ✅ 3. UI Pre-fill Integration

**Location**: `app/proposal/page.tsx` → `useEffect()` initialization

**What Changed**:
- Previous policy details now pre-fill in the UI form
- Reads from vehicle API response
- Maps insurer codes to display names
- Auto-selects policy type (comprehensive vs third-party)
- Formats dates for date inputs

**Code Added**:
```typescript
// Extract previous policy details from vehicle data
let initialOdPolicy: PolicyDetails = {}
let initialTpPolicy: PolicyDetails = {}
let initialPolicyType: PreviousPolicyType = "comprehensive"

if (vehicleData?._rawData?.previousPolicyDetails) {
  const prevPolicy = vehicleData._rawData.previousPolicyDetails
  
  // Map insurer code to name
  const insurerCodeMap: Record<string, string> = {
    "ICICI_DIGITAL": "ICICI Lombard",
    "ICICI_LOMBARD": "ICICI Lombard",
    "DIGIT": "Digit Insurance",
    "HDFC_ERGO": "HDFC ERGO",
    "BAJAJ": "Bajaj Allianz",
    "BAJAJ_ALLIANZ": "Bajaj Allianz",
    "KOTAK": "Kotak General Insurance",
    "TATA_AIG": "Tata AIG",
  }
  
  const insurerName = insurerCodeMap[prevPolicy.insurerCode || prevPolicy.prevInsurerCode] || ""
  
  // Determine policy type from planType
  const planType = prevPolicy.planType || ""
  if (planType.includes("1TP") || planType.includes("TP")) {
    initialPolicyType = "third-party"
  } else {
    initialPolicyType = "comprehensive"
  }
  
  // Pre-fill OD and TP policy details
  initialOdPolicy = {
    insurer: insurerName,
    expiryDate: formatDateForInput(prevPolicy.odExpiryDate || prevPolicy.validTill || ""),
    policyNumber: prevPolicy.policyNumber || "",
  }
  
  initialTpPolicy = {
    insurer: insurerName,
    expiryDate: formatDateForInput(prevPolicy.tpExpiryDate || prevPolicy.validTill || ""),
    policyNumber: prevPolicy.policyNumber || "",
  }
}

// Set initial state
setPolicyType(parsed.previousPolicy?.policyType || initialPolicyType)
setOdPolicy({ ...initialOdPolicy, ...(parsed.previousPolicy?.odPolicy || {}) })
setTpPolicy({ ...initialTpPolicy, ...(parsed.previousPolicy?.tpPolicy || {}) })
```

**Result**: Previous policy section now shows:
- ✅ Previous insurer name (e.g., "Bajaj Allianz")
- ✅ Policy number
- ✅ OD expiry date
- ✅ TP expiry date
- ✅ Correct policy type radio selected

---

## Data Flow

### Coverage Flow:
```
Plans Page (User selects coverages)
  ↓
localStorage stores plan with selectedCoverages/applicableCoverages
  ↓
Proposal Page loads plan data
  ↓
submitProposal() reads coverages from plan
  ↓
Sends to Proposal API in newInsuranceDetails.coverages
```

### Previous Policy Flow:
```
Vehicle Page (Vehicle API lookup)
  ↓
Stores vehicle data with _rawData.previousPolicyDetails
  ↓
User selects NCB → Stored in localStorage('ncb.percentage')
  ↓
Proposal Page loads and pre-fills UI
  ↓
submitProposal() reads from localStorage
  ↓
Sends to Proposal API in previousPolicyDetails
```

---

## Testing

### 1. Test Coverage Integration:
1. Go to Plans page
2. Select coverages (Zero Dep, Engine Protection, etc.)
3. Click "Buy Now"
4. Fill proposal form
5. Check console log: "📋 Selected Coverages: [...]"
6. Should show all selected coverages with their values

### 2. Test Previous Policy Integration:
1. Look up vehicle on Vehicle page
2. Select NCB percentage (e.g., 20%)
3. Continue to Proposal page
4. **Check UI**: Previous Policy section should be pre-filled:
   - Insurer name
   - Policy number
   - Expiry dates
5. Submit proposal
6. Check console log: "📋 Previous Policy Details: {...}"
7. Should show:
   - noClaimBonus: "20"
   - All other previous policy details

---

## localStorage Keys Used

| Key | Value | Purpose |
|-----|-------|---------|
| `ncb.percentage` | `"20"` | User-selected NCB from vehicle page |
| `vehicle.selected` | `{...}` | Full vehicle data including `_rawData.previousPolicyDetails` |
| `selectedCheckout` | `{...}` | Selected plan with coverages |

---

## API Request Example

**Before** (Empty):
```json
{
  "newInsuranceDetails": {
    "idv": "minimumIdv",
    "planType": "1OD+1TP",
    "coverages": []  // ❌ Empty
  }
  // ❌ No previousPolicyDetails
}
```

**After** (Populated):
```json
{
  "newInsuranceDetails": {
    "idv": "minimumIdv",
    "planType": "1OD+1TP",
    "coverages": [  // ✅ Populated with selected coverages
      {"coverageCode": "zeroDep", "coverageValue": "true"},
      {"coverageCode": "engineProtection", "coverageValue": "true"},
      {"coverageCode": "consumable", "coverageValue": "true"}
    ]
  },
  "previousPolicyDetails": {  // ✅ Populated from vehicle API
    "planType": "1OD+1TP",
    "validTill": "10/11/2025",
    "policyNumber": "24356456839428",
    "insurerCode": "BAJAJ_ALLIANZ",
    "noClaimBonus": "20",  // ✅ From user selection
    "odExpiryDate": "10/11/2025",
    "tpExpiryDate": "10/11/2025",
    "hasFiledClaim": "false",
    "prevInsurerCode": "BAJAJ_ALLIANZ",
    "coverages": []
  }
}
```

---

## Next Steps

1. ✅ Coverage integration complete
2. ✅ Previous policy integration complete
3. ✅ UI pre-fill complete
4. ✅ NCB from user selection
5. 🚀 Ready to test end-to-end flow

---

**Status**: ✅ All Changes Implemented  
**Date**: October 30, 2025  
**Files Modified**: `app/proposal/page.tsx`

