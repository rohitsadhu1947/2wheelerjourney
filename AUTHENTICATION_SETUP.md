# 🔐 Authentication Setup Guide

## Overview

The application uses **OAuth2 Password Grant** authentication with Keycloak. A bearer token is automatically fetched on app initialization and included in all API requests.

## Architecture

### Flow Diagram
```
App Load
    ↓
AuthInitializer Component
    ↓
Fetch Token from /api/auth/token
    ↓
Store in SessionStorage & Memory
    ↓
API Requests (auto-inject token)
    ↓
Token Expired? → Refresh automatically
```

## Components

### 1. Auth API Route (`/api/auth/token`)
**Path:** `app/api/auth/token/route.ts`

Fetches access token from Keycloak using credentials stored in environment variables.

**Endpoint:** `POST /api/auth/token`

**Response:**
```json
{
  "success": true,
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_in": 3600,
  "token_type": "Bearer",
  "expires_at": 1234567890000
}
```

### 2. Auth Manager (`auth-manager.ts`)
**Path:** `lib/api/auth-manager.ts`

Singleton class that manages token lifecycle:
- ✅ Fetches token on initialization
- ✅ Caches token in memory and sessionStorage
- ✅ Auto-refreshes before expiry (60s buffer)
- ✅ Provides `getAccessToken()` for all API calls
- ✅ Thread-safe (prevents multiple simultaneous fetches)

### 3. Auth Initializer Component
**Path:** `components/auth-initializer.tsx`

React component that fetches token when app loads.
- Wrapped around app in `layout.tsx`
- Shows loading spinner during initialization
- Continues even if auth fails (lets individual APIs handle errors)

### 4. HTTP Clients Integration

#### Frontend Client (`lib/api/client.ts`)
- Calls `/api/auth/token` to get token
- Adds `Authorization: Bearer {token}` header to all requests
- Auto-refreshes expired tokens

#### Backend Client (`lib/api/backend-client.ts`)
- Directly calls Keycloak (server-side only)
- Caches token in memory
- Adds `Authorization: Bearer {token}` to backend API calls

## Environment Variables

### Required Variables

Add these to `.env.local`:

```bash
# Keycloak Authentication
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=en-gateway
AUTH_CLIENT_SECRET=tYAH8s1sqF1yfOL5s40qg5A6fmpXqnT2
AUTH_USERNAME=spinny_b2c_test
AUTH_PASSWORD=spinny@test
```

### Security Notes

**⚠️ Important:**
- These credentials are **server-side only** (not exposed to browser)
- Used in Next.js API routes and server-side code
- Never prefix with `NEXT_PUBLIC_` (would expose to browser)
- Store production credentials in Vercel environment variables

## Usage

### Automatic (Recommended)

All API calls automatically include the token. No manual code needed!

```typescript
// In Redux slice or component
import axios from 'axios'

// Token is automatically added via interceptor
const response = await axios.get('/api/plans?quoteId=123')
```

### Manual (If Needed)

```typescript
import { getAccessToken } from '@/lib/api/auth-manager'

// Get current valid token
const token = await getAccessToken()

// Use in custom requests
fetch('/some-api', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
})
```

## Token Lifecycle

### Client-Side (Browser)
```
1. App loads → AuthInitializer runs
2. Calls POST /api/auth/token
3. Stores token in sessionStorage + memory
4. All axios requests auto-inject token
5. Before expiry (60s buffer) → auto-refresh
6. Tab closed → token cleared from session
```

### Server-Side (API Routes)
```
1. API route called
2. backend-client interceptor runs
3. Checks cached token validity
4. If expired → fetch new token from Keycloak
5. Add to request headers
6. Backend API receives authenticated request
```

## Testing Authentication

### Check if Auth is Configured
```bash
curl http://localhost:3000/api/auth/token
```

**Response:**
```json
{
  "configured": true,
  "authUrl": "https://login-qa.ensuredit.com/..."
}
```

### Test Token Fetch
```bash
curl -X POST http://localhost:3000/api/auth/token
```

**Response:**
```json
{
  "success": true,
  "access_token": "eyJ...",
  "expires_in": 3600
}
```

### Verify Token in Browser
1. Open browser DevTools → Console
2. Check for: `✅ Authentication initialized`
3. Check sessionStorage: `auth_token_data`

## Troubleshooting

### Auth Not Initializing

**Symptom:** App loads but no token fetched

**Solutions:**
1. Check environment variables are set
2. Check browser console for errors
3. Verify Keycloak URL is accessible
4. Check credentials are correct

### Token Expired Errors

**Symptom:** API calls fail with 401 errors

**Solutions:**
1. Token should auto-refresh - check auth-manager logs
2. Clear sessionStorage and reload page
3. Check token expiry time in sessionStorage

### Server-Side Token Errors

**Symptom:** API routes fail with auth errors

**Solutions:**
1. Check server console logs
2. Verify environment variables on server
3. Test Keycloak endpoint directly
4. Check firewall/network access

## API Request Examples

### Frontend (Automatic)
```typescript
import axios from 'axios'

// Token automatically included
const { data } = await axios.get('/api/plans?quoteId=123')
```

### Backend API Route (Automatic)
```typescript
import backendClient from '@/lib/api/backend-client'

// Token automatically fetched and included
const response = await backendClient.get('/vehicles/search')
```

## Token Storage

### Browser (Client-Side)
- **Location:** `sessionStorage.auth_token_data`
- **Scope:** Current tab only
- **Persistence:** Until tab closes
- **Security:** Not accessible by other domains

### Server (API Routes)
- **Location:** Memory cache
- **Scope:** Node.js process
- **Persistence:** Until server restarts
- **Security:** Never exposed to browser

## Development vs Production

### Development
```bash
# .env.local
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/...
AUTH_CLIENT_ID=en-gateway
AUTH_CLIENT_SECRET=tYAH8s1sqF1yfOL5s40qg5A6fmpXqnT2
AUTH_USERNAME=spinny_b2c_test
AUTH_PASSWORD=spinny@test
```

### Production (Vercel)
1. Go to Project Settings → Environment Variables
2. Add all AUTH_* variables
3. Use production Keycloak URL if different
4. Use production credentials
5. Deploy

## Security Best Practices

✅ **DO:**
- Store credentials in environment variables
- Use different credentials for dev/staging/prod
- Rotate credentials regularly
- Monitor token usage logs
- Use HTTPS in production

❌ **DON'T:**
- Commit credentials to git
- Share credentials in chat/email
- Use production credentials in development
- Store tokens in localStorage (use sessionStorage)
- Expose credentials to browser

## Monitoring

### Client-Side Logs
```javascript
// Browser console
✅ Authentication initialized
🔄 Fetching new authentication token...
✅ New token fetched successfully
```

### Server-Side Logs
```javascript
// Next.js console
✅ Server authentication token obtained
🔄 Backend Request: GET /vehicles
✅ Backend Response: 200
```

## FAQ

### Q: How often is the token refreshed?
**A:** Automatically before expiry (60 second buffer). Typical token validity is 1 hour.

### Q: What happens if token fetch fails?
**A:** App continues to load. Individual API calls will handle authentication errors.

### Q: Can I manually refresh the token?
**A:** Yes, call `authManager.initialize()` but auto-refresh should handle this.

### Q: Is the token shared across tabs?
**A:** No, each tab has its own token in sessionStorage.

### Q: What if Keycloak is down?
**A:** Auth will fail but app will still load. Mock APIs will continue to work.

## Files Modified

1. ✅ `app/api/auth/token/route.ts` - Token endpoint
2. ✅ `lib/api/auth-manager.ts` - Token manager
3. ✅ `lib/api/client.ts` - Frontend client with auth
4. ✅ `lib/api/backend-client.ts` - Backend client with auth
5. ✅ `components/auth-initializer.tsx` - Init component
6. ✅ `app/layout.tsx` - Wrapped with AuthInitializer
7. ✅ `ENV_SETUP.md` - Updated with auth variables

## Summary

✅ **Automatic Authentication**
- Token fetched on app load
- Auto-injected into all API requests
- Auto-refreshed before expiry
- Cached for performance

✅ **Secure**
- Credentials stored in environment variables
- Server-side only (not exposed to browser)
- BFF pattern for added security

✅ **Developer Friendly**
- No manual token management needed
- Works with existing Redux slices
- Clear logging for debugging

**You're all set! Just add the environment variables and start the app.** 🚀

