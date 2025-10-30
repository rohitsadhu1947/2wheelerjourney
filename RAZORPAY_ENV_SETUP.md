# Razorpay Environment Variables Setup

This document contains the environment variables required for Razorpay payment integration.

## Required Environment Variables

Add the following environment variables to your `.env.local` file in the root of your project:

```bash
# Razorpay Configuration
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_0PzFa5CBdPdcxC
RAZORPAY_KEY_SECRET=WMKzTRQFTuegtSNpRXrVhWOg
```

## Environment File Setup

### 1. Create .env.local file

If you don't have a `.env.local` file in your project root, create one:

```bash
touch .env.local
```

### 2. Add the variables

Copy and paste the following into your `.env.local` file:

```bash
# ======================
# RAZORPAY CREDENTIALS
# ======================
# Public Key ID - Used in frontend for checkout
NEXT_PUBLIC_RAZORPAY_KEY_ID=rzp_live_0PzFa5CBdPdcxC

# Secret Key - Used in backend for verification (keep this secure!)
RAZORPAY_KEY_SECRET=WMKzTRQFTuegtSNpRXrVhWOg
```

### 3. Restart your development server

After adding the environment variables, restart your Next.js development server:

```bash
npm run dev
# or
pnpm dev
# or
yarn dev
```

## Important Notes

### ⚠️ Security Best Practices

1. **Never commit `.env.local` to version control**
   - Add `.env.local` to your `.gitignore` file
   - The secret key should never be exposed to the frontend

2. **Use NEXT_PUBLIC_ prefix wisely**
   - Only use `NEXT_PUBLIC_` prefix for variables that need to be accessible in the browser
   - Keep sensitive keys (like `RAZORPAY_KEY_SECRET`) without the prefix

3. **Production Environment**
   - For production, set these environment variables in your hosting platform (Vercel, AWS, etc.)
   - Never hardcode credentials in your code

### 🔄 Development vs Production

- **Development**: Use test keys provided by Razorpay (prefix: `rzp_test_`)
- **Production**: Use live keys (prefix: `rzp_live_`)

The keys provided above are **LIVE KEYS**. Make sure you're ready for production before using them.

## Verification

To verify that the environment variables are loaded correctly:

1. Check the browser console for any Razorpay errors
2. The Razorpay popup should open without errors
3. Payment flow should work smoothly

## File Structure

Your project structure should look like:

```
insurance-ui/
├── .env.local          # ← Add your environment variables here
├── .gitignore          # ← Ensure .env.local is listed
├── app/
├── components/
├── lib/
└── ...
```

## Troubleshooting

### Issue: Razorpay not loading
**Solution**: Check that `NEXT_PUBLIC_RAZORPAY_KEY_ID` is set correctly and restart your dev server

### Issue: Payment fails with authentication error
**Solution**: Verify that both Key ID and Key Secret are correct and match your Razorpay account

### Issue: Environment variables not updating
**Solution**: 
1. Stop the development server
2. Clear Next.js cache: `rm -rf .next`
3. Restart the development server

## Additional Resources

- [Razorpay Documentation](https://razorpay.com/docs/)
- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Razorpay Checkout Integration](https://razorpay.com/docs/payment-gateway/web-integration/standard/)

---

**Last Updated**: October 30, 2025

