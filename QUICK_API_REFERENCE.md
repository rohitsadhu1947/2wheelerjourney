# Quick API Reference Guide

## 🚀 Quick Start

### 1. Set Environment Variables
Create `.env.local`:
```env
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=your_client_id
AUTH_CLIENT_SECRET=your_client_secret
AUTH_USERNAME=your_username
AUTH_PASSWORD=your_password
```

### 2. Test the Flow
```bash
npm run dev
# Navigate to http://localhost:3000/vehicle
# Enter: UP19L0520
# Click: View Quotes
# Select NCB and Continue
```

---

## 📡 API Endpoints Summary

### Vehicle Lookup
```typescript
POST /api/vehicle/search
{
  regNumber: "UP19L0520",
  vehicleType: "2W"
}
→ Returns vehicle details + stores in localStorage
```

### Lead Creation (Auto)
```typescript
POST /api/motor/leads/create
{
  customerDetails: { fullName, mobileNumber, email },
  vehicleDetails: { registrationNo },
  productInfo: { subProduct: "MOTOR_2W", tags: ["MOTOR", "2W"] }
}
→ Returns { clientLeadId, leadTransactionId, salesLeadId }
```

### Quote Fetching (Parallel)
```typescript
POST /api/motor/quotes
{
  clientLeadId: "from-lead-creation",
  planType: "1OD+1TP" | "1OD" | "1TP",
  vehicleDetails: { ... },
  customerDetails: { ... },
  ncbPercentage: 0-50,
  coverages: { ... },
  quoteProviders: ["DIGIT", "ICICI_DIGITAL"]
}
→ Returns { quotes[], idvRange, applicableCoverages }
```

---

## 🗄️ Redux State Access

```typescript
import { useAppSelector } from "@/lib/store"

// Get lead data
const leadData = useAppSelector(state => state.vehicle.leadData)
const clientLeadId = leadData?.clientLeadId

// Get NCB
const ncbPercentage = useAppSelector(state => state.vehicle.ncbPercentage)

// Get quotes
const quotes = useAppSelector(state => state.vehicle.quotesData)
const comprehensivePlans = quotes.comprehensive?.quotes || []
const ownDamagePlans = quotes.ownDamage?.quotes || []
const thirdPartyPlans = quotes.thirdParty?.quotes || []
```

---

## 💾 LocalStorage Access

```typescript
// Vehicle data
const vehicle = JSON.parse(localStorage.getItem('vehicle.selected'))
const allVehicles = JSON.parse(localStorage.getItem('vehicles'))

// API response
const apiData = JSON.parse(localStorage.getItem(`vehicle.api.${regNumber}`))

// Lead data
const leadInfo = JSON.parse(localStorage.getItem(`vehicle.lead.${regNumber}`))

// NCB selection
const ncb = JSON.parse(localStorage.getItem('selectedNCB'))
```

---

## 🎯 Coverage Add-ons (14 total)

```typescript
const coverages = {
  zeroDep: false,                    // Zero Depreciation
  engineProtection: false,           // Engine Protection
  roadsideAssistance: false,         // Roadside Assistance
  invoiceCover: false,               // Return to Invoice
  consumable: false,                 // Consumables
  tyreProtection: false,             // Tyre Protection
  rimProtection: false,              // Rim Protection
  lossOfPersonalBelongings: false,   // Personal Belongings
  PACover: false,                    // Personal Accident
  llPaidDriver: false,               // Paid Driver (LL)
  unnamedPaidDriver: false,          // Unnamed Paid Driver
  electricalAccessories: false,      // Electrical Accessories
  nonElectricalAccessories: false,   // Non-Electrical Accessories
  externalBiFuelKit: false,          // Bi-fuel Kit
}
```

---

## 📋 Plan Types

| Plan Type | Code | Description |
|-----------|------|-------------|
| Comprehensive | `1OD+1TP` | Own Damage + Third Party |
| Own Damage Only | `1OD` | Only vehicle damage coverage |
| Third Party Only | `1TP` | Only liability coverage |

---

## 🔄 Workflow Sequence

```
1. Vehicle Search
   ↓ Automatic
2. Lead Creation
   ↓ User Action
3. NCB Selection
   ↓ Automatic (Parallel)
4. Quote Fetching (3 calls)
   ↓ Navigation
5. Plans Page
```

---

## 🐛 Debug Commands

```javascript
// Check Redux state
window.__REDUX_DEVTOOLS_EXTENSION__

// Check vehicle data
console.log(localStorage.getItem('vehicle.selected'))

// Check lead data
console.log(localStorage.getItem('vehicle.lead.UP19L0520'))

// Check auth token
document.cookie.split(';').find(c => c.includes('auth_token'))

// Clear all data
localStorage.clear()
```

---

## ⚠️ Common Issues

### Issue: "Lead information not found"
**Fix:** Vehicle search didn't complete. Re-add the vehicle.

### Issue: "Authentication failed"
**Fix:** Check `.env.local` has correct credentials.

### Issue: Quotes not appearing
**Fix:** Check Redux DevTools → `state.vehicle.quotesData`

### Issue: "Request timeout"
**Fix:** Quote API takes up to 60 seconds. Wait longer or retry.

---

## 📞 Key Files to Check

| Issue | File to Check |
|-------|---------------|
| Vehicle not loading | `app/api/vehicle/search/route.ts` |
| Lead not created | `app/api/motor/leads/create/route.ts` |
| Quotes not fetched | `app/api/motor/quotes/route.ts` |
| State not updating | `lib/store/slices/vehicleSlice.ts` |
| UI not working | `components/vehicle-details.tsx` |

---

## 🎨 UI States

| State | Component | Indicator |
|-------|-----------|-----------|
| Vehicle loading | `vehicle/page.tsx` | `<Loader2>` spinner |
| Lead creating | Background | Console log |
| NCB selecting | `vehicle-details.tsx` | Dialog open |
| Quotes fetching | `vehicle-details.tsx` | Button shows "Fetching..." |

---

## 📊 Data Flow

```
User Input
    ↓
Local State (useState)
    ↓
Redux Dispatch (useDispatch)
    ↓
Async Thunk
    ↓
API Route (BFF)
    ↓
Backend API
    ↓
Response
    ↓
Redux State (fulfilled)
    ↓
LocalStorage (backup)
    ↓
UI Update (useSelector)
```

---

## ✅ Testing Checklist

- [ ] Vehicle lookup works
- [ ] Lead creation happens automatically
- [ ] NCB dialog appears on "View Quotes"
- [ ] Quotes fetch on NCB continue
- [ ] Redux state updates correctly
- [ ] LocalStorage persists data
- [ ] Error messages display
- [ ] Loading states show
- [ ] Navigation to plans page

---

## 🔗 Related Documentation

- **Full API Docs:** `API_INTEGRATION_WORKFLOW.md`
- **Environment Setup:** `ENVIRONMENT_VARIABLES.md`
- **Implementation Details:** `IMPLEMENTATION_SUMMARY.md`

---

## 💡 Pro Tips

1. **Use Redux DevTools** to inspect state changes in real-time
2. **Check Network tab** to see actual API calls and responses
3. **Enable console logs** to track workflow progress
4. **Clear localStorage** between tests to start fresh
5. **Test with different registration numbers** to verify robustness

---

## 🎉 Success Indicators

✅ Console shows: `✅ Lead created`  
✅ Toast shows: `Quotes fetched successfully!`  
✅ Redux has: `state.vehicle.quotesData.comprehensive`  
✅ LocalStorage has: `vehicle.lead.{regNumber}`  
✅ Navigation to: `/plans` page  

**You're all set!** 🚀

