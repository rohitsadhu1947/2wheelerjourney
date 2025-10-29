# Environment Variables Configuration

## Required Environment Variables

Create a `.env.local` file in the project root with the following variables:

```env
# Backend API Configuration
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api

# Authentication Configuration (Keycloak)
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=your_client_id_here
AUTH_CLIENT_SECRET=your_client_secret_here
AUTH_USERNAME=your_username_here
AUTH_PASSWORD=your_password_here
```

## Variable Descriptions

### BACKEND_API_URL
- **Purpose:** Base URL for the backend API gateway
- **Default:** `https://api-predev.ensuredit.com/en-gateway/api`
- **Usage:** Used by `backendClient` for all server-side API calls

### AUTH_TOKEN_URL
- **Purpose:** Keycloak token endpoint for authentication
- **Default:** `https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token`
- **Usage:** Used to obtain access tokens for API authentication

### AUTH_CLIENT_ID
- **Purpose:** OAuth2 client identifier
- **Required:** Yes
- **Usage:** Part of the OAuth2 password grant flow

### AUTH_CLIENT_SECRET
- **Purpose:** OAuth2 client secret
- **Required:** Yes
- **Security:** Never commit this to version control
- **Usage:** Part of the OAuth2 password grant flow

### AUTH_USERNAME
- **Purpose:** Service account username for API authentication
- **Required:** Yes
- **Usage:** Used to obtain access tokens on behalf of the service

### AUTH_PASSWORD
- **Purpose:** Service account password
- **Required:** Yes
- **Security:** Never commit this to version control
- **Usage:** Used with username to obtain access tokens

## Optional Environment Variables

```env
# Next.js Configuration
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### NODE_ENV
- **Purpose:** Application environment
- **Values:** `development`, `production`, `test`
- **Default:** `development`
- **Usage:** Controls security features like HTTPS-only cookies

### NEXT_PUBLIC_APP_URL
- **Purpose:** Public URL of the application
- **Default:** `http://localhost:3000`
- **Usage:** Used for generating absolute URLs

## Setup Instructions

1. Copy the template above
2. Create a `.env.local` file in the project root
3. Replace placeholder values with actual credentials
4. Never commit `.env.local` to version control (already in `.gitignore`)

## Security Notes

⚠️ **Important Security Considerations:**

1. **Never commit credentials** to version control
2. **Use different credentials** for each environment (dev, staging, production)
3. **Rotate secrets regularly** especially if they may have been exposed
4. **Limit service account permissions** to only what's needed
5. **Monitor token usage** for suspicious activity
6. **Use environment-specific URLs** (don't use production URLs in development)

## Verification

To verify your environment variables are loaded correctly:

1. Start the development server: `npm run dev`
2. Check the console for authentication messages
3. The application should automatically fetch an auth token on startup
4. Look for: `✅ Server authentication token obtained`

## Troubleshooting

### Token Fetch Fails
- Verify `AUTH_TOKEN_URL` is correct
- Check `AUTH_CLIENT_ID` and `AUTH_CLIENT_SECRET` are valid
- Ensure `AUTH_USERNAME` and `AUTH_PASSWORD` are correct
- Check network connectivity to the auth server

### API Calls Fail with 401
- Token may have expired (tokens are auto-refreshed)
- Check if auth credentials are still valid
- Verify the service account has necessary permissions

### Missing Environment Variables
- Ensure `.env.local` file exists in project root
- Restart the development server after adding variables
- Check for typos in variable names

## Key-Value Pairs for Copy-Paste

```
BACKEND_API_URL=https://api-predev.ensuredit.com/en-gateway/api
AUTH_TOKEN_URL=https://login-qa.ensuredit.com/auth/realms/ensuredit-sprint/protocol/openid-connect/token
AUTH_CLIENT_ID=
AUTH_CLIENT_SECRET=
AUTH_USERNAME=
AUTH_PASSWORD=
```

> Fill in the empty values with your actual credentials.

