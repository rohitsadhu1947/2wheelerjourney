# Insurance Flow Implementation - Complete Guide

## Overview

This document describes the implementation of insurer-specific flows for ICICI Lombard and Digit Insurance, with provisions for adding more insurers in the future.

## Implementation Summary

### Files Created/Modified

#### 1. **New Configuration File**
- `lib/constants/insurer-flows.ts` - Modular insurer flow configuration

#### 2. **New API Routes**
- `app/api/motor/proposal/route.ts` - Generic proposal submission API
- `app/api/ckyc/nstp/route.ts` - NSTP CKYC with document upload
- `app/api/motor/mapTransaction/route.ts` - Map payment transaction to policy

#### 3. **New Components**
- `components/document-upload-dialog.tsx` - Document upload UI with dropdown selector

#### 4. **Modified Components**
- `components/razorpay-popup.tsx` - Real Razorpay integration
- `app/proposal/page.tsx` - Complete insurer flow logic

#### 5. **Documentation**
- `RAZORPAY_ENV_SETUP.md` - Environment variables setup guide

---

## Insurer Flows

### ICICI Lombard Flow (ICICI_DIGITAL)

```
1. User clicks "Buy Now" on plans page
   ↓
2. Lands on Proposal Page
   ↓
3. Customer Details Popup Opens (CKYC verification)
   ↓
4. User fills basic details → Fetches additional details via CKYC
   ↓
5. Form opens with pre-filled customer data
   ↓
6. User completes all details → Clicks "Proceed to Payment"
   ↓
7. Razorpay Popup Opens
   ↓
8. User completes payment
   ↓
9. Payment Success → Call Proposal API with paymentTransactionId
   ↓
10. Navigate to Checkout Page
```

**Key APIs Called:**
- `/api/ckyc/verify` (STP) - During popup
- Razorpay Payment
- `/api/motor/proposal` - After payment with transaction ID

---

### Digit Insurance Flow (DIGIT)

```
1. User clicks "Buy Now" on plans page
   ↓
2. Lands on Proposal Page
   ↓
3. No popup - Form opens directly
   ↓
4. User fills all details → Clicks "Proceed to Payment"
   ↓
5. Call Proposal API (without payment transaction)
   ↓
6. Call CKYC STP API
   ↓
   ├─→ If SUCCESS: Show Razorpay Popup
   │
   └─→ If FAIL: Show Document Upload Dialog
       ↓
       User uploads documents (Aadhaar/PAN/etc.)
       ↓
       Call NSTP CKYC API with documents
       ↓
       If SUCCESS: Show Razorpay Popup
   ↓
7. User completes payment
   ↓
8. Payment Success → Call mapTranIdToPolicy API
   ↓
9. Navigate to Checkout Page
```

**Key APIs Called:**
- `/api/motor/proposal` - Before payment
- `/api/ckyc/verify` (STP) - After proposal
- `/api/ckyc/nstp` - If STP fails (with documents)
- Razorpay Payment
- `/api/motor/mapTransaction` - After payment

---

## API Endpoints

### 1. Proposal API
**Endpoint:** `POST /api/motor/proposal`

**Request Body:**
```json
{
  "insurerCode": "ICICI_DIGITAL" | "DIGIT",
  "clientLeadId": 7141,
  "quoteId": 175639,
  "quotePlanId": 87279,
  "isDraft": false,
  "vehicleDetails": { ... },
  "customerDetails": { ... },
  "newInsuranceDetails": { ... },
  "previousPolicyDetails": { ... },
  "nomineeDetails": { ... },
  "paymentDetails": { ... },
  "additionalData": {
    "paymentTransactionId": "..." // For ICICI only
  }
}
```

**Response:**
```json
{
  "success": true,
  "status": "SUCCESS",
  "data": {
    "insurerCode": "ICICI_DIGITAL",
    "insurerAPIData": {
      "uniqueTransactionId": "6505-0280",
      "invoiceDetails": { ... },
      "ckycStatus": "SUCCESS"
    }
  }
}
```

---

### 2. CKYC NSTP API
**Endpoint:** `POST /api/ckyc/nstp`

**Request Body:**
```json
{
  "insurerCode": "DIGIT",
  "clientLeadId": 7124,
  "quoteId": 175508,
  "quotePlanId": 87102,
  "customerType": "INDIVIDUAL",
  "documentDetails": {
    "documentType": "AADHAAR" | "PAN" | "PASSPORT" | "VOTER_ID" | "DRIVING_LICENSE",
    "base64FrontImage": "base64_string...",
    "base64BackImage": "base64_string..."
  },
  "customerDetails": {
    "fullName": "Chandu K",
    "mobileNumber": "9518107258",
    "dateOfBirth": "07/09/2001",
    "gender": "MALE"
  }
}
```

**Response:**
```json
{
  "success": true,
  "ckycStatus": "SUCCESS",
  "message": "DIGIT NSTP CKYC verification has been successfully completed.",
  "insurerAPIData": {
    "kycReason": "ADDRESS_MISMATCH",
    "kycVerificationStatus": "DONE"
  }
}
```

---

### 3. Map Transaction API
**Endpoint:** `POST /api/motor/mapTransaction`

**Request Body:**
```json
{
  "insurerCode": "DIGIT",
  "clientLeadId": 7124,
  "quoteId": 175508,
  "quotePlanId": 87102,
  "paymentDetails": {
    "amountCollected": 1656.6
  },
  "additionalData": {
    "paymentDate": "30/10/2025",
    "instrumentNumber": "542314335552few",
    "paymentTransactionId": "542314335552few"
  }
}
```

**Response:**
```json
{
  "success": true,
  "status": "SUCCESS",
  "data": {
    "policyNumber": "...",
    "policyUrl": "..."
  }
}
```

---

## Configuration System

### Insurer Flow Configuration

Located in: `lib/constants/insurer-flows.ts`

```typescript
export const INSURER_FLOW_CONFIGS: Record<string, InsurerFlowConfig> = {
  ICICI_DIGITAL: {
    flowType: 'ICICI_FLOW',
    showCustomerPopupFirst: true,
    requiresCKYCBeforePayment: true,
    requiresPaymentBeforeProposal: true,
    requiresNSTPOnCKYCFailure: false,
    requiresMapTransaction: false,
    proposalEndpoint: '/motor/v2/2W/ICICI_DIGITAL/proposal',
  },
  
  DIGIT: {
    flowType: 'DIGIT_FLOW',
    showCustomerPopupFirst: false,
    requiresCKYCBeforePayment: true,
    requiresPaymentBeforeProposal: false,
    requiresNSTPOnCKYCFailure: true,
    requiresMapTransaction: true,
    proposalEndpoint: '/motor/v2/2W/DIGIT/proposal',
    nstpEndpoint: '/ckyc/v2/4W/nstp/DIGIT',
    mapTransactionEndpoint: '/motor/v2/4W/DIGIT/mapTranIdToPolicy',
  },
}
```

### Adding New Insurers

To add a new insurer, simply add a new entry to the configuration:

```typescript
HDFC_ERGO: {
  flowType: 'ICICI_FLOW', // Or 'DIGIT_FLOW' based on requirements
  showCustomerPopupFirst: true,
  requiresCKYCBeforePayment: true,
  // ... other config
},
```

---

## Components

### Document Upload Dialog

Features:
- Document type dropdown (Aadhaar, PAN, Passport, Voter ID, Driving License)
- Front and back image upload
- Image preview
- Base64 conversion
- File size validation (max 5MB)
- File type validation (images only)

Usage:
```tsx
<DocumentUploadDialog
  open={showDialog}
  onOpenChange={setShowDialog}
  onUploadComplete={(data) => {
    // Handle document upload
    console.log(data.documentType)
    console.log(data.base64FrontImage)
    console.log(data.base64BackImage)
  }}
  customerDetails={{
    fullName: "...",
    mobileNumber: "...",
    dateOfBirth: "...",
    gender: "..."
  }}
/>
```

---

### Razorpay Popup

Features:
- Real Razorpay integration
- Auto-opens when dialog shows
- Prefills customer details
- Success/failure callbacks
- Loading states

Usage:
```tsx
<RazorpayPopup
  open={showRazorpay}
  onOpenChange={setShowRazorpay}
  amount={totalAmount}
  planName="ICICI Lombard Comprehensive"
  customerName="Chandu K"
  customerEmail="chandu@example.com"
  customerPhone="9876543210"
  onSuccess={(paymentData) => {
    // Handle payment success
    console.log(paymentData.razorpay_payment_id)
  }}
  onFailure={(error) => {
    // Handle payment failure
    console.error(error)
  }}
/>
```

---

## Environment Variables

### Required Variables

Add to `.env.local`:

```bash
# Razorpay Credentials
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_0PzFa5CBdPdcxC
RAZORPAY_KEY_SECRET=WMKzTRQFTuegtSNpRXrVhWOg
```

**Important:**
- `NEXT_PUBLIC_RAZORPAY_KEY_ID` - Public key, used in frontend
- `RAZORPAY_KEY_SECRET` - Secret key, never expose to frontend

See `RAZORPAY_ENV_SETUP.md` for detailed setup instructions.

---

## localStorage Keys Used

The following data is stored in localStorage:

1. **`selectedCheckout`** - Selected plan and addons
2. **`vehicle.selected`** - Vehicle details
3. **`lead.data`** - Lead creation response (clientLeadId, etc.)
4. **`quotes.ids`** - Quote IDs for different plan types
5. **`customer.ckyc`** - CKYC verification response
6. **`policy.download`** - Policy download details
   ```json
   {
     "clientLeadId": 7124,
     "quoteId": 175508,
     "quotePlanId": 87102,
     "insurerCode": "DIGIT",
     "timestamp": "2025-10-30T..."
   }
   ```

---

## Error Handling

### Proposal Page
- Shows alerts for missing data
- Displays loading overlays during API calls
- Stays on page with error messages if submission fails
- Only navigates to checkout on successful completion

### API Routes
- Returns proper HTTP status codes
- Provides descriptive error messages
- Handles authentication failures
- Validates all required fields

---

## Testing Checklist

### ICICI Flow
- [ ] Customer popup opens on page load
- [ ] CKYC verification works
- [ ] Form pre-fills with customer data
- [ ] Razorpay opens after "Proceed to Payment"
- [ ] Payment completes successfully
- [ ] Proposal API called with transaction ID
- [ ] Navigates to checkout on success

### Digit Flow
- [ ] No popup on page load - form opens directly
- [ ] User can fill all details
- [ ] Proposal API called first (without payment)
- [ ] CKYC STP called after proposal
- [ ] Document upload dialog shows on CKYC failure
- [ ] Can upload documents with type selector
- [ ] NSTP CKYC called with documents
- [ ] Razorpay opens after successful CKYC
- [ ] Payment completes successfully
- [ ] mapTranIdToPolicy API called after payment
- [ ] Navigates to checkout on success

---

## Future Enhancements

1. **Add More Insurers**: Simply add configuration in `insurer-flows.ts`
2. **Dynamic Vehicle Type**: Currently hardcoded to 2W, can be made dynamic
3. **Nominee Validation**: Enhanced nominee relationship options
4. **Document OCR**: Auto-fill details from uploaded documents
5. **Payment Retry**: Handle failed payments gracefully
6. **Progress Tracking**: Visual progress indicator for multi-step flows

---

## Support & Troubleshooting

### Common Issues

1. **Razorpay not loading**
   - Check environment variables
   - Verify internet connection
   - Check browser console for errors

2. **CKYC failing**
   - Verify customer details format
   - Check ID number format
   - Ensure DOB is in DD/MM/YYYY format

3. **Document upload failing**
   - Check file size (max 5MB)
   - Ensure file is an image
   - Verify both front and back uploaded

---

**Last Updated**: October 30, 2025  
**Version**: 1.0.0

