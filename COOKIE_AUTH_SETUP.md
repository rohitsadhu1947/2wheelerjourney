# 🍪 Cookie-Based Authentication Setup

## Overview

The authentication system now uses **secure HTTP-only cookies** instead of sessionStorage for better security and persistence.

## Benefits of Cookie Storage

✅ **Security**
- HTTP-only cookies prevent XSS attacks
- Secure flag for HTTPS-only transmission
- SameSite protection against CSRF attacks

✅ **Persistence**
- Survives browser refreshes
- Works across tabs
- Automatic expiration

✅ **Server-Side Access**
- Cookies available in API routes
- No client-side JavaScript access needed
- Better for SSR/SSG

## Architecture

### Flow Diagram
```
App Load
    ↓
AuthInitializer Component
    ↓
Fetch Token from /api/auth/token
    ↓
Store in HTTP-only Cookie + Memory
    ↓
API Requests (auto-inject from cookie)
    ↓
Token Expired? → Refresh automatically
```

## Cookie Configuration

### Security Settings
```typescript
response.cookies.set('auth_token', tokenData, {
  httpOnly: true,        // Prevent XSS attacks
  secure: true,          // HTTPS only in production
  sameSite: 'strict',    // CSRF protection
  maxAge: 3600,          // 1 hour (matches token expiry)
  path: '/',             // Available site-wide
})
```

### Cookie Structure
```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expires_at": 1234567890000,
  "token_type": "Bearer"
}
```

## API Endpoints

### 1. Token Fetch (`POST /api/auth/token`)
Fetches token and stores in cookie.

**Response:**
```json
{
  "success": true,
  "access_token": "eyJ...",
  "expires_in": 3600,
  "expires_at": 1234567890000
}
```

**Cookie Set:** `auth_token` (HTTP-only)

### 2. Token Verify (`GET /api/auth/token/verify`)
Checks if cookie token is valid.

**Response:**
```json
{
  "valid": true,
  "token": "eyJ...",
  "expires_at": 1234567890000,
  "token_type": "Bearer"
}
```

### 3. Token Clear (`POST /api/auth/token/clear`)
Removes token cookie (logout).

**Response:**
```json
{
  "success": true,
  "message": "Token cleared successfully"
}
```

## Usage

### Automatic (No Changes Needed)
All existing code works the same:

```typescript
// Token automatically retrieved from cookie
const response = await axios.get('/api/plans?quoteId=123')
```

### Manual Token Access
```typescript
import { getAccessToken } from '@/lib/api/auth-manager'

// Get current valid token
const token = await getAccessToken()
```

## Security Features

### HTTP-Only Cookies
- ✅ Cannot be accessed via JavaScript
- ✅ Prevents XSS token theft
- ✅ Server-side only access

### Secure Transmission
- ✅ HTTPS-only in production
- ✅ SameSite=strict for CSRF protection
- ✅ Automatic expiration

### Token Validation
- ✅ Server-side expiry checking
- ✅ Automatic cleanup of expired tokens
- ✅ Buffer time before expiry

## Testing

### Check Cookie
```bash
# After authentication, check browser DevTools
# Application → Cookies → localhost:3000
# Should see: auth_token (HTTP-only)
```

### Verify Token
```bash
curl -X GET http://localhost:3000/api/auth/token/verify \
  -H "Cookie: auth_token=..." \
  --cookie-jar cookies.txt
```

### Clear Token
```bash
curl -X POST http://localhost:3000/api/auth/token/clear \
  --cookie cookies.txt
```

## Migration from SessionStorage

### What Changed
- ✅ Token now stored in HTTP-only cookie
- ✅ Automatic server-side validation
- ✅ Better security and persistence
- ✅ Same API for developers

### What Stayed the Same
- ✅ AuthManager API unchanged
- ✅ Automatic token injection
- ✅ Auto-refresh before expiry
- ✅ Error handling

## Environment Variables

Same as before - no changes needed:

```bash
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=en-gateway
AUTH_CLIENT_SECRET=tYAH8s1sqF1yfOL5s40qg5A6fmpXqnT2
AUTH_USERNAME=spinny_b2c_test
AUTH_PASSWORD=spinny@test
```

## Browser Compatibility

### Supported Browsers
- ✅ Chrome 80+
- ✅ Firefox 75+
- ✅ Safari 13+
- ✅ Edge 80+

### Cookie Limits
- **Size:** 4KB per cookie
- **Count:** 50 cookies per domain
- **Our Usage:** ~1KB per token (well within limits)

## Troubleshooting

### Cookie Not Set
1. Check HTTPS in production
2. Verify domain settings
3. Check browser cookie settings
4. Look for CORS issues

### Token Not Found
1. Check cookie expiration
2. Verify cookie path
3. Check server logs
4. Test with curl

### Security Warnings
1. Ensure HTTPS in production
2. Check SameSite settings
3. Verify HTTP-only flag
4. Monitor for XSS attempts

## Production Considerations

### HTTPS Required
```bash
# Production environment
NODE_ENV=production
# Cookies will automatically use secure flag
```

### Domain Settings
```typescript
// For subdomain sharing (if needed)
response.cookies.set('auth_token', tokenData, {
  domain: '.yourdomain.com', // Share across subdomains
  // ... other settings
})
```

### Monitoring
- Monitor cookie usage
- Track authentication failures
- Log token refresh events
- Alert on security issues

## Summary

✅ **Enhanced Security**
- HTTP-only cookies prevent XSS
- Secure transmission in production
- CSRF protection with SameSite

✅ **Better Persistence**
- Survives browser refreshes
- Works across tabs
- Automatic expiration

✅ **Developer Friendly**
- Same API as before
- Automatic token management
- Clear error handling

**The authentication system is now more secure and robust! 🍪🔐**

