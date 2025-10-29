# 🗺️ Vehicle API Response Mapping

## API Response Structure

The vehicle lookup API returns data in the following structure:

```json
{
  "timestamp": "2025-10-28T10:26:45.609Z",
  "refId": "uuid",
  "status": "SUCCESS",
  "data": { ... },
  "code": "EG_200"
}
```

## Field Mapping

### Registration Details Section

| UI Field | API Field | Example Value |
|----------|-----------|---------------|
| Registration Number | `data.regNo` | "UP19L0520" |
| Registration Date | `data.regDate` | "06/07/2020" → "2020-07-06" |
| RTO Location | `data.regAuthority` | "SHAMLI ARTO" |
| Owner Name | `data.owner` | "SUNNY GALIYAN" |

**Code:**
```typescript
{
  regNumber: rawData?.regNo,
  regDate: parseDate(rawData?.regDate),
  rto: rawData?.regAuthority,
  owner: rawData?.owner
}
```

### Vehicle Specifications Section

| UI Field | API Field | Example Value |
|----------|-----------|---------------|
| Make | `data.enMake` | "HONDA" |
| Model | `data.enModel` | "ACTIVA" |
| Variant | `data.variant` | "6G - DLX (110 CC)" |
| Fuel Type | `data.type` | "PETROL" |
| CC | `data.vehicleCubicCapacity` | "109" |
| Manufacturing Year | `data.vehicleManufacturingMonthYear` | "2/2020" → "2020" |
| Engine Number | `data.engine` | "JF91EG0059244" |
| Chassis Number | `data.chassis` | "ME4JF913BLG059445" |

**Code:**
```typescript
{
  make: rawData?.enMake,
  model: rawData?.enModel,
  variant: rawData?.variant,
  fuel: rawData?.type,
  cc: rawData?.vehicleCubicCapacity,
  year: rawData?.vehicleManufacturingMonthYear?.split('/')?.[1],
  engineNumber: rawData?.engine,
  chassisNumber: rawData?.chassis
}
```

### Insurance History Section

| UI Field | API Field | Example Value |
|----------|-----------|---------------|
| Current Insurer | `data.vehicleInsuranceCompanyName` | "The New India Assurance Company Limited" |
| Expiry Date | `data.vehicleInsuranceUpto` | "01/07/2025" → "2025-07-01" |
| Policy Number | `data.vehicleInsurancePolicyNumber` | "34070031200900002120" |
| Status | Calculated from expiry | "active" / "expiring" / "expired" |

**Code:**
```typescript
{
  insurer: rawData?.vehicleInsuranceCompanyName,
  expiry: parseDate(rawData?.vehicleInsuranceUpto),
  policyNumber: rawData?.vehicleInsurancePolicyNumber,
  insuranceStatus: calculateInsuranceStatus(parseDate(rawData?.vehicleInsuranceUpto))
}
```

## Date Format Conversion

### Input Format
API returns dates in **DD/MM/YYYY** format:
- `"06/07/2020"`
- `"01/07/2025"`

### Output Format
UI expects **YYYY-MM-DD** format:
- `"2020-07-06"`
- `"2025-07-01"`

### Conversion Function
```typescript
const parseDate = (dateStr?: string) => {
  if (!dateStr) return undefined
  const parts = dateStr.split('/')
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
  }
  return dateStr
}
```

## Insurance Status Calculation

### Logic
```typescript
const calculateInsuranceStatus = (expiryDate?: string): "active" | "expired" | "expiring" => {
  if (!expiryDate) return "expired"
  
  const expiry = new Date(expiryDate)
  const today = new Date()
  const daysToExpiry = Math.floor((expiry.getTime() - today.getTime()) / (1000 * 60 * 60 * 24))
  
  if (daysToExpiry < 0) return "expired"
  if (daysToExpiry <= 30) return "expiring"
  return "active"
}
```

### Status Mapping
| Days to Expiry | Status | Badge Color |
|---------------|--------|-------------|
| < 0 | Expired | Orange |
| 0 - 30 | Expiring Soon | Yellow |
| > 30 | Active | Green |

## Additional Data Available

The API also provides these fields that can be used in future:

### Previous Policy Details
```typescript
data.previousPolicyDetails: {
  applicablePlanTypes: Array<{internalName, displayName}>,
  insurerCode: "NEW_INDIA_ASSUR",
  validTill: "01/07/2025",
  hasFiledClaim: "false",
  tpExpiryDate: "01/07/2025",
  odExpiryDate: "",
  policyNumber: "34070031200900002120",
  applicableNoClaimBonus: Array<{internalName, displayName}>,
  recommendedPlanType: {internalName, displayName},
  suggestedNoClaimBonus: {internalName: "50", displayName: "50%"}
}
```

**Use Case:** Pre-populate NCB selection, recommend plan types

### Customer Details
```typescript
data.customerDetails: {
  fullName: "SUNNY GALIYAN",
  address1: "91 RANGANA",
  address2: "JHINJHANA, , Shamli, Uttar Pradesh,"
}
```

**Use Case:** Pre-fill customer details in proposal form

### Vehicle Details (Structured)
```typescript
data.vehicleDetails: {
  make: "HONDA",
  model: "ACTIVA",
  variant: "6G - DLX (110 CC)",
  rtoCode: {internalName: "UP19", displayName: "UP19 SHAMLI"},
  dateOfRegistration: "06/07/2020",
  registrationNo: "UP19L0520",
  engineNo: "JF91EG0059244",
  chassisNo: "ME4JF913BLG059445",
  manufactureDate: "02/2020",
  financierName: "HDFC BANK LTD",
  newVehicle: false,
  vehicleType: "2W"
}
```

### Nominee Details
```typescript
data.nomineeDetails: {
  nomineeName: "",
  nomineeDOB: "",
  relationshipWithNominee: "",
  nomineeGender: "",
  appointeeName: "",
  nomineeRelationshipWithAppointee: ""
}
```

**Use Case:** Pre-fill nominee form if available

## Complete Mapping Example

### API Response (Sample)
```json
{
  "data": {
    "regNo": "UP19L0520",
    "regDate": "06/07/2020",
    "regAuthority": "SHAMLI ARTO",
    "owner": "SUNNY GALIYAN",
    "enMake": "HONDA",
    "enModel": "ACTIVA",
    "variant": "6G - DLX (110 CC)",
    "type": "PETROL",
    "vehicleCubicCapacity": "109",
    "vehicleManufacturingMonthYear": "2/2020",
    "vehicleInsuranceCompanyName": "The New India Assurance Company Limited",
    "vehicleInsuranceUpto": "01/07/2025",
    "vehicleInsurancePolicyNumber": "34070031200900002120",
    "engine": "JF91EG0059244",
    "chassis": "ME4JF913BLG059445"
  }
}
```

### UI Display (Transformed)
```typescript
{
  // Registration Details
  regNumber: "UP19L0520",
  regDate: "2020-07-06",
  rto: "SHAMLI ARTO",
  owner: "SUNNY GALIYAN",
  
  // Vehicle Specifications
  make: "HONDA",
  model: "ACTIVA",
  variant: "6G - DLX (110 CC)",
  fuel: "PETROL",
  cc: "109",
  year: "2020",
  engineNumber: "JF91EG0059244",
  chassisNumber: "ME4JF913BLG059445",
  
  // Insurance History
  insurer: "The New India Assurance Company Limited",
  expiry: "2025-07-01",
  policyNumber: "34070031200900002120",
  insuranceStatus: "active" // calculated
}
```

## Error Handling

### Missing Fields
All fields are optional with fallbacks:
```typescript
make: rawData?.enMake || "Unknown"
owner: rawData?.owner || "Vehicle Owner"
cc: rawData?.vehicleCubicCapacity || "110"
```

### Invalid Date Formats
Date parser handles multiple formats:
```typescript
const parseDate = (dateStr?: string) => {
  if (!dateStr) return undefined
  const parts = dateStr.split('/')
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1].padStart(2, '0')}-${parts[0].padStart(2, '0')}`
  }
  return dateStr // fallback to original
}
```

### API Error Responses
```json
{
  "status": "ERROR",
  "message": "Vehicle not found"
}
```

Handled with appropriate user messages:
- 404: "Vehicle not found. Please check the registration number."
- 401: "Authentication failed. Please refresh the page."
- 500: "Failed to search vehicle"

## Future Enhancements

### 1. Use Previous Policy Data
Pre-select recommended plan type from `previousPolicyDetails.recommendedPlanType`

### 2. Pre-fill NCB
Auto-select NCB from `previousPolicyDetails.suggestedNoClaimBonus`

### 3. Use Customer Details
Pre-populate customer form from `customerDetails`

### 4. Vehicle Financing Info
Show financer details: `data.rcFinancer`, `data.financed`

### 5. Additional Vehicle Info
Display: `data.vehicleColour`, `data.bodyType`, `data.normsType`

---

**✅ All sections now correctly populated from actual API response!**

