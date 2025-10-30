# Quick Start Guide - Insurance Flow Setup

## Step 1: Add Environment Variables

Create or update `.env.local` in the project root:

```bash
# Razorpay Credentials
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_0PzFa5CBdPdcxC
RAZORPAY_KEY_SECRET=WMKzTRQFTuegtSNpRXrVhWOg
```

## Step 2: Restart Development Server

```bash
# Stop the current server (Ctrl+C)
# Then restart:
pnpm dev
# or
npm run dev
# or
yarn dev
```

## Step 3: Test the Flows

### Test ICICI Flow:
1. Go to plans page
2. Select an ICICI Lombard plan
3. Click "Buy Now"
4. **Expect**: Customer popup opens
5. Fill basic details → CKYC verification
6. Complete form
7. Click "Proceed to Payment"
8. **Expect**: Razorpay opens immediately
9. Complete payment
10. **Expect**: Navigate to checkout

### Test Digit Flow:
1. Go to plans page
2. Select a Digit Insurance plan
3. Click "Buy Now"
4. **Expect**: No popup, form opens directly
5. Fill all details
6. Click "Proceed to Payment"
7. **Expect**: Proposal submits, then CKYC runs
8. If CKYC fails: Document upload dialog appears
   - Select document type
   - Upload front and back images
   - Submit
9. **Expect**: Razorpay opens after successful CKYC
10. Complete payment
11. **Expect**: Navigate to checkout

## What Was Implemented

### ✅ New Files Created:
- `lib/constants/insurer-flows.ts` - Flow configuration
- `app/api/motor/proposal/route.ts` - Proposal API
- `app/api/ckyc/nstp/route.ts` - Document-based CKYC
- `app/api/motor/mapTransaction/route.ts` - Transaction mapping
- `components/document-upload-dialog.tsx` - Document upload UI

### ✅ Files Modified:
- `components/razorpay-popup.tsx` - Real Razorpay integration
- `app/proposal/page.tsx` - Complete flow logic

### ✅ Documentation:
- `RAZORPAY_ENV_SETUP.md` - Environment setup
- `INSURANCE_FLOW_IMPLEMENTATION.md` - Complete guide

## Key Features

1. **Modular Flow System**: Easy to add new insurers
2. **Real Razorpay Integration**: Production-ready payment
3. **Document Upload**: With type selector (Aadhaar, PAN, etc.)
4. **Error Handling**: Stays on page with errors, only navigates on success
5. **Loading States**: Visual feedback during API calls
6. **localStorage**: Policy download details saved

## Troubleshooting

### Razorpay not opening?
- Check `.env.local` file exists and has correct keys
- Restart dev server
- Check browser console for errors

### CKYC failing?
- Verify date format (DD/MM/YYYY)
- Check ID number format
- Ensure all required fields filled

### Document upload not working?
- Check file is an image
- File size must be < 5MB
- Upload both front and back

## Next Steps

1. ✅ Environment variables added
2. ✅ Server restarted
3. ✅ Test both flows
4. 📝 Add more insurers (optional - see configuration guide)
5. 🚀 Deploy to production

## Support

For detailed documentation, see:
- `INSURANCE_FLOW_IMPLEMENTATION.md` - Complete implementation guide
- `RAZORPAY_ENV_SETUP.md` - Razorpay configuration
- Configuration: `lib/constants/insurer-flows.ts`

---

**Ready to test!** 🎉

