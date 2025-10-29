# Environment Variables Setup

This document describes all environment variables needed for the application.

## Setup Instructions

1. Create a `.env.local` file in the root directory
2. Copy the variables below and fill in your actual values
3. Never commit `.env.local` to version control

## Required Environment Variables

### Application
```bash
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME=SureDrive
```

### Backend API
```bash
# Backend API base URL (for server-side API routes)
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api

# Frontend API base URL (for client-side calls to Next.js API routes)
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
```

### Authentication (Required)
```bash
# Keycloak/OAuth2 Authentication
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=en-gateway
AUTH_CLIENT_SECRET=tYAH8s1sqF1yfOL5s40qg5A6fmpXqnT2
AUTH_USERNAME=spinny_b2c_test
AUTH_PASSWORD=spinny@test

# JWT (Optional - for custom session management)
JWT_SECRET=your-jwt-secret-here
JWT_EXPIRY=7d
```

### Payment Gateway (Razorpay)
```bash
# Get from https://dashboard.razorpay.com/
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_xxxxxxxxxxxxxx
RAZORPAY_SECRET=your-razorpay-secret-here
```

### Database (Optional - for caching/sessions)
```bash
DATABASE_URL=postgresql://user:password@localhost:5432/insurance_db
REDIS_URL=redis://localhost:6379
```

### Third-Party Services (Optional)
```bash
# SMS Gateway for OTP
SMS_API_KEY=your-sms-api-key-here
SMS_SENDER_ID=SUREDRIVE

# Email Service
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@example.com
EMAIL_PASSWORD=your-email-password
EMAIL_FROM=noreply@suredrive.com
```

### Analytics & Monitoring (Optional)
```bash
# Vercel Analytics
NEXT_PUBLIC_VERCEL_ANALYTICS_ID=auto

# Google Analytics
NEXT_PUBLIC_GA_TRACKING_ID=G-XXXXXXXXXX

# Sentry
NEXT_PUBLIC_SENTRY_DSN=https://xxxxx@sentry.io/xxxxx
SENTRY_AUTH_TOKEN=your-sentry-auth-token
```

### Logging
```bash
LOG_LEVEL=info
ENABLE_REQUEST_LOGGING=true
```

### Rate Limiting (Optional)
```bash
RATE_LIMIT_MAX_REQUESTS=100
RATE_LIMIT_WINDOW_MS=900000
```

### File Storage (Optional - AWS S3)
```bash
AWS_ACCESS_KEY_ID=your-aws-access-key
AWS_SECRET_ACCESS_KEY=your-aws-secret-key
AWS_REGION=ap-south-1
AWS_S3_BUCKET=insurance-documents
```

### Feature Flags
```bash
ENABLE_BETA_FEATURES=false
ENABLE_DEBUG_MODE=false
ENABLE_API_MOCKING=true
```

## Local Development `.env.local`

For local development, create a `.env.local` file with these minimal settings:

```bash
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
BACKEND_API_URL=http://localhost:8000/api
BACKEND_API_KEY=local-dev-key
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api
NEXT_PUBLIC_RAZORPAY_KEY=rzp_test_xxxxxxxxxxxxxx
RAZORPAY_SECRET=test_secret_here
ENABLE_API_MOCKING=true
ENABLE_DEBUG_MODE=true
LOG_LEVEL=debug
```

## Production Environment

For production deployment on Vercel:

1. Go to your Vercel project settings
2. Navigate to Environment Variables section
3. Add all required variables (marked as required above)
4. Set `NODE_ENV=production`
5. Update URLs to production values
6. Use production API keys and secrets

## Testing Environment Variables

To verify your environment variables are loaded correctly:

```bash
npm run dev
```

Check the console for any warnings about missing environment variables.

## Security Notes

- **Never commit** `.env.local` or `.env.production` files
- Keep all API keys and secrets secure
- Rotate keys regularly
- Use different keys for development and production
- Prefix public variables with `NEXT_PUBLIC_` only if they need to be exposed to the browser
- Store sensitive values in Vercel's encrypted environment variables

