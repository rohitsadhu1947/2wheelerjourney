# 📅 Date Standards & Guidelines

## Overview

All dates in the application are handled with **IST (Indian Standard Time - UTC+5:30) timezone** and use standardized formats throughout.

## Date Format Standards

### Display Formats

| Format | Usage | Example |
|--------|-------|---------|
| **DD-MM-YYYY** | Default display (with hyphen) | `06-07-2020` |
| **DD/MM/YYYY** | Alternative display (with slash) | `06/07/2020` |
| **DD MMM YYYY** | User-friendly display | `06 Jul 2020` |

### Storage/API Formats

| Format | Usage | Example |
|--------|-------|---------|
| **YYYY-MM-DD** | Database & internal storage | `2020-07-06` |
| **ISO 8601** | API communication (when needed) | `2020-07-06T00:00:00+05:30` |

## Timezone

**All dates use IST (Indian Standard Time) - UTC+5:30**

- No deviation allowed
- Current date/time calculations always in IST
- Date comparisons always in IST context

## Date Utility Functions

Location: `/lib/utils/date.ts`

### Parsing Functions

```typescript
// Parse any date format to Date object (IST)
parseDate(dateStr: string | undefined | null): Date | null

// Convert API date (DD/MM/YYYY) to ISO (YYYY-MM-DD)
apiDateToISO(apiDate: string): string
```

### Formatting Functions

```typescript
// Format to DD-MM-YYYY
formatDateDash(date: Date | string): string

// Format to DD/MM/YYYY
formatDateSlash(date: Date | string): string

// Format to DD MMM YYYY
formatDateDisplay(date: Date | string): string

// Convert to ISO format for storage/API
toISODate(date: Date | string): string
```

### Display Conversion

```typescript
// ISO to display formats
isoToDisplayDash(isoDate: string): string  // YYYY-MM-DD → DD-MM-YYYY
isoToDisplaySlash(isoDate: string): string // YYYY-MM-DD → DD/MM/YYYY
```

### Current Date Functions

```typescript
// Get current date in IST
getCurrentDateIST(): Date

// Get current date as DD-MM-YYYY
getCurrentDateDash(): string

// Get current date as DD/MM/YYYY
getCurrentDateSlash(): string

// Get current date as YYYY-MM-DD
getCurrentDateISO(): string
```

### Date Input Helpers

```typescript
// Format for HTML date input
toInputDate(date: Date | string): string

// Parse HTML date input value
fromInputDate(value: string): Date | null
```

### Date Calculations

```typescript
// Days between two dates
daysBetween(date1: Date | string, date2: Date | string): number

// Check if date is in past
isPast(date: Date | string): boolean

// Check if date is in future
isFuture(date: Date | string): boolean

// Add days/months/years
addDays(date: Date | string, days: number): Date
addMonths(date: Date | string, months: number): Date
addYears(date: Date | string, years: number): Date
```

### Validation

```typescript
// Validate date format (DD-MM-YYYY or DD/MM/YYYY)
isValidDateFormat(dateStr: string): boolean
```

## Usage Examples

### 1. Displaying Dates from API

```typescript
import { formatDateDisplay, isoToDisplayDash } from '@/lib/utils'

// API returns DD/MM/YYYY, display as DD MMM YYYY
const apiDate = "06/07/2020"
console.log(formatDateDisplay(apiDate)) // "06 Jul 2020"

// Database has YYYY-MM-DD, display as DD-MM-YYYY
const dbDate = "2020-07-06"
console.log(isoToDisplayDash(dbDate)) // "06-07-2020"
```

### 2. Storing Dates from User Input

```typescript
import { toISODate, apiDateToISO } from '@/lib/utils'

// User enters DD-MM-YYYY, convert to YYYY-MM-DD for storage
const userInput = "06-07-2020"
const storedDate = toISODate(userInput) // "2020-07-06"

// API returns DD/MM/YYYY, convert to YYYY-MM-DD
const apiResponse = "06/07/2020"
const dbDate = apiDateToISO(apiResponse) // "2020-07-06"
```

### 3. Date Input Fields

```typescript
import { toInputDate, fromInputDate, toISODate } from '@/lib/utils'

// Display date in input field
<Input 
  type="date" 
  value={toInputDate(vehicle.regDate)} 
  onChange={(e) => {
    const date = fromInputDate(e.target.value)
    const isoDate = toISODate(date)
    updateVehicle({ regDate: isoDate })
  }}
/>
```

### 4. Current Date

```typescript
import { getCurrentDateIST, getCurrentDateDash } from '@/lib/utils'

// Get current date in IST
const now = getCurrentDateIST()

// Display current date as DD-MM-YYYY
const today = getCurrentDateDash() // "28-10-2025"
```

### 5. Date Comparisons

```typescript
import { isPast, daysBetween, getCurrentDateIST } from '@/lib/utils'

// Check if insurance expired
const expiryDate = "2025-07-01"
if (isPast(expiryDate)) {
  console.log("Insurance has expired")
}

// Days until expiry
const today = getCurrentDateIST()
const days = daysBetween(today, expiryDate)
console.log(`${days} days until expiry`)
```

## Implementation Checklist

### ✅ Completed

- [x] Centralized date utility functions
- [x] IST timezone handling
- [x] Vehicle page date parsing (API response)
- [x] Vehicle details display formatting
- [x] Date input fields with proper conversion

### 🔄 To Update

- [ ] Plans page date handling
- [ ] Proposal page date handling
- [ ] Payment page date handling
- [ ] Policy page date handling
- [ ] Checkout page date handling
- [ ] All date displays throughout the app

## API Integration Guidelines

### Incoming API Data (Backend → Frontend)

```typescript
// API returns DD/MM/YYYY
const apiResponse = {
  regDate: "06/07/2020",
  insuranceUpto: "01/07/2025"
}

// Convert to storage format (YYYY-MM-DD)
import { apiDateToISO } from '@/lib/utils'

const vehicle = {
  regDate: apiDateToISO(apiResponse.regDate),
  expiry: apiDateToISO(apiResponse.insuranceUpto)
}
```

### Outgoing API Data (Frontend → Backend)

```typescript
// Frontend stores YYYY-MM-DD
const vehicle = {
  regDate: "2020-07-06",
  expiry: "2025-07-01"
}

// Convert to API format (DD/MM/YYYY) if needed
import { formatDateSlash } from '@/lib/utils'

const apiPayload = {
  regDate: formatDateSlash(vehicle.regDate),
  insuranceUpto: formatDateSlash(vehicle.expiry)
}
```

## Display Guidelines

### User-Facing Displays

Always use human-readable formats:

```typescript
// ✅ GOOD: User-friendly format
"06 Jul 2020"
"06-07-2020"

// ❌ BAD: Technical format
"2020-07-06"
"2020-07-06T00:00:00.000Z"
```

### Form Inputs

Use HTML5 date input type with proper conversion:

```typescript
// ✅ GOOD: Proper date input handling
<Input 
  type="date" 
  value={toInputDate(date)}     // YYYY-MM-DD for input
  onChange={handleDateChange}
/>

// Display separately with formatted text
<div>{formatDateDisplay(date)}</div>  // DD MMM YYYY
```

## Storage Guidelines

### Database/LocalStorage

Always store in ISO format (YYYY-MM-DD):

```typescript
// ✅ GOOD: ISO format for storage
localStorage.setItem('regDate', '2020-07-06')

// ❌ BAD: Display format in storage
localStorage.setItem('regDate', '06-07-2020')
```

### Redux State

Store dates as YYYY-MM-DD strings:

```typescript
interface VehicleState {
  regDate: string        // "2020-07-06"
  expiry: string         // "2025-07-01"
  updatedAt: string      // "2025-10-28"
}
```

## Testing

### Test Cases

```typescript
import { 
  parseDate, 
  formatDateDash, 
  formatDateSlash,
  apiDateToISO,
  isValidDateFormat 
} from '@/lib/utils'

// Test parsing
expect(parseDate('06/07/2020')).toBeDefined()
expect(parseDate('06-07-2020')).toBeDefined()
expect(parseDate('2020-07-06')).toBeDefined()

// Test formatting
expect(formatDateDash('2020-07-06')).toBe('06-07-2020')
expect(formatDateSlash('2020-07-06')).toBe('06/07/2020')

// Test API conversion
expect(apiDateToISO('06/07/2020')).toBe('2020-07-06')

// Test validation
expect(isValidDateFormat('06-07-2020')).toBe(true)
expect(isValidDateFormat('06/07/2020')).toBe(true)
expect(isValidDateFormat('2020-07-06')).toBe(false)
```

## Common Patterns

### Pattern 1: Display Date from Database

```typescript
// Database: YYYY-MM-DD → Display: DD MMM YYYY
import { formatDateDisplay } from '@/lib/utils'

<div>{formatDateDisplay(vehicle.regDate)}</div>
```

### Pattern 2: Edit Date Field

```typescript
// Edit with date input, store as YYYY-MM-DD
import { toInputDate, toISODate, fromInputDate } from '@/lib/utils'

const [date, setDate] = useState(vehicle.regDate) // "2020-07-06"

<Input 
  type="date"
  value={toInputDate(date)}
  onChange={(e) => setDate(toISODate(fromInputDate(e.target.value)))}
/>
```

### Pattern 3: Process API Response

```typescript
// API → Storage
import { apiDateToISO } from '@/lib/utils'

const processVehicleData = (apiResponse: any) => {
  return {
    regNumber: apiResponse.regNo,
    regDate: apiDateToISO(apiResponse.regDate),
    expiry: apiDateToISO(apiResponse.vehicleInsuranceUpto)
  }
}
```

## Rules Summary

### 🔒 STRICT RULES

1. **Timezone**: Always IST (UTC+5:30), no exceptions
2. **Storage**: Always YYYY-MM-DD format
3. **Display**: Always DD-MM-YYYY or DD/MM/YYYY or DD MMM YYYY
4. **API Input**: Convert DD/MM/YYYY → YYYY-MM-DD
5. **API Output**: Convert YYYY-MM-DD → DD/MM/YYYY (if required)
6. **User Input**: Use HTML date input + conversion functions
7. **Comparisons**: Always in IST context

### ✅ DO

- Use centralized date utilities from `/lib/utils/date.ts`
- Store dates as YYYY-MM-DD
- Display dates as DD-MM-YYYY or DD/MM/YYYY
- Convert API dates immediately on receipt
- Use HTML5 date input with proper conversion

### ❌ DON'T

- Use browser's `Date.toLocaleDateString()` without timezone
- Store dates in display format
- Hardcode date parsing logic
- Mix timezone assumptions
- Display ISO format to users
- Use moment.js or date-fns for simple operations

---

**All date operations MUST follow these standards. No deviation. Period. 📅**

