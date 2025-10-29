# 🗄️ Database Integration & Debugging Guide

## 📊 **Complete Data Flow for Page Reload**

### **Step-by-Step Flow**

```
1. User refreshes /plans page
   ↓
2. useEffect runs refetchQuotes() on mount
   ↓
3. Check Redux: Do we have quotes already?
   YES → Stop (quotes already loaded)
   NO → Continue
   ↓
4. Get vehicle from localStorage
   Key: "vehicle.selected"
   Value: { regNumber: "UP19L0520", make: "...", ... }
   ↓
5. Try to get quoteIds from localStorage
   Key: "quotes.ids.UP19L0520"
   Value: { comprehensive: 175002, ownDamage: 175003, thirdParty: 175004 }
   ↓
6a. IF quoteIds found → Fetch from PostgreSQL
    ↓
    Call: fetchStoredQuotes({ quoteIds })
    ↓
    API: GET /api/motor/quotes/stored?quoteId=175002&planType=1OD+1TP
    ↓
    PostgreSQL Query:
    SELECT id, "quoteId", "insurerCode", "resData"
    FROM quote_plans
    WHERE "quoteId" = 175002
    ↓
    Transform resData → API format
    ↓
    Return to Redux → Display

6b. IF quoteIds NOT found OR DB fails → Fetch from API
    ↓
    Get additional data from localStorage:
    - vehicle.lead.{regNumber} → clientLeadId
    - vehicle.api.{regNumber} → full vehicle data
    - ncb.percentage → NCB selection
    ↓
    Call: fetchAllQuotes() to external API
    ↓
    Extract quoteIds from response
    ↓
    Store: quotes.ids.{regNumber}
    ↓
    Return to Redux → Display
```

## 🔑 **LocalStorage Keys Reference**

| Key | Example Value | When Set | Used By |
|-----|---------------|----------|---------|
| `vehicle.selected` | `{ regNumber: "UP19L0520", make: "BAJAJ", ... }` | Vehicle search | Both paths |
| `quotes.ids.{regNumber}` | `{ comprehensive: 175002, ownDamage: 175003, thirdParty: 175004 }` | After quotes fetched | Database path |
| `vehicle.api.{regNumber}` | `{ rawData: {...}, fullResponse: {...} }` | Vehicle search | API fallback |
| `vehicle.lead.{regNumber}` | `{ leadData: { clientLeadId: "...", ... } }` | Lead creation | API fallback |
| `ncb.percentage` | `"50"` | NCB selection | API fallback |

## 🐛 **Debugging Your 500 Error**

### **Error Location**
```
GET /api/motor/quotes/stored?quoteId=175004&planType=1TP
Status: 500
```

### **Test Endpoint Created**
Access this URL to diagnose the issue:
```
http://localhost:4000/api/motor/quotes/stored/test?quoteId=175004
```

This will show:
- Database connection status
- Table structure
- Sample data
- Exact error details

### **Common Causes & Solutions**

#### 1. **Database Connection Failed**
**Error Code:** `ECONNREFUSED`

**Check:**
```bash
# Test PostgreSQL connection
psql -h 13.200.111.75 -p 5432 -U postgres_adm -d ensuredit
```

**Solution:**
- Verify `.env` file has correct credentials
- Check if PostgreSQL server is running
- Verify firewall/security group allows connections

#### 2. **Authentication Failed**
**Error Code:** `28P01`

**Check:** Password in `.env`
```
PGSQL_PASSWORD="aa2H5k32#"
```

**Solution:**
- Verify password is correct
- Check if special characters need escaping

#### 3. **Table Not Found**
**Error Code:** `42P01`

**Check:** Table exists
```sql
SELECT * FROM information_schema.tables 
WHERE table_name = 'quote_plans';
```

**Solution:**
- Verify table name is exactly `quote_plans`
- Check schema (public vs other)

#### 4. **Column Not Found**
**Error:** Column "quoteId" does not exist

**Check:** Column names in table
```sql
\d quote_plans
```

**Possible Issues:**
- Column might be named differently (e.g., `quote_id` vs `quoteId`)
- Column might not exist
- Case sensitivity

### **Verify Environment Variables**

Check your `.env` file:
```bash
# View environment variables (without exposing password)
cd /Users/chanduk/Documents/insurance-ui
grep PGSQL .env
```

Should show:
```
PGSQL_DATABASE="ensuredit"
PGSQL_HOST="13.200.111.75"
PGSQL_USERNAME="postgres_adm"
PGSQL_PORT="5432"
```

### **Check Server Logs**

When the error occurs, check terminal output for:
```
❌ Error fetching stored quotes: {
  message: "...",
  code: "...",
  detail: "...",
}
```

## 🔧 **Manual Database Query Test**

Connect to PostgreSQL and run:

```sql
-- Check if table exists in api_first schema
SELECT * FROM pg_tables 
WHERE schemaname = 'api_first' 
  AND tablename = 'quote_plans';

-- Check table structure
\d api_first.quote_plans

-- Test query with actual quoteId
SELECT 
  id,
  "quoteId",
  "insurerCode",
  "resData"
FROM api_first.quote_plans
WHERE "quoteId" = 175004;

-- Check data format
SELECT 
  id,
  "quoteId",
  "insurerCode",
  jsonb_pretty("resData") as formatted_data
FROM api_first.quote_plans
WHERE "quoteId" = 175004
LIMIT 1;
```

## 📝 **Expected Database Schema**

**Schema Name:** `api_first` ⚠️ **IMPORTANT**

```sql
CREATE SCHEMA IF NOT EXISTS api_first;

CREATE TABLE api_first.quote_plans (
  id SERIAL PRIMARY KEY,
  "quoteId" INTEGER NOT NULL,
  "insurerCode" VARCHAR(50),
  "resData" JSONB NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Example resData structure
{
  "QUOTE": {
    "data": {
      "insurerCode": "DIGIT",
      "inspectionRequired": true,
      "insurerAPIData": { ... },
      "idvDetails": { ... },
      "premiumDetails": { ... }
    },
    "status": "SUCCESS"
  }
}
```

**Connection Configuration:**
- Default search_path set to: `api_first,public`
- All queries use fully qualified table names: `api_first.quote_plans`

## 🚀 **Quick Fixes**

### **1. Disable Database Path (Use API Only)**

In `app/plans/page.tsx`, comment out database fetch:

```typescript
// STEP 1: Try to fetch from database first
// const storedQuoteIdsStr = localStorage.getItem(storedQuoteIdsKey)
// if (storedQuoteIdsStr) { ... }

// Skip directly to API
console.log('⚠️ Database disabled, using API only')
```

### **2. Clear Stored QuoteIds**

```javascript
// In browser console
localStorage.removeItem('quotes.ids.UP19L0520')
```

### **3. Test with Simple Query**

Modify `/api/motor/quotes/stored/route.ts` to add logging:

```typescript
console.log('Querying with quoteId:', quoteId)
const result = await query(queryText, [parseInt(quoteId, 10)])
console.log('Query result:', result)
```

## 📞 **Next Steps**

1. Access test endpoint: `/api/motor/quotes/stored/test?quoteId=175004`
2. Check server terminal for detailed error logs
3. Verify database connection with `psql` command
4. Check table structure matches expected format
5. If DB issues persist, temporarily disable DB path (use API only)

## 🎯 **Expected Behavior After Fix**

### Console Logs (Success Case)
```
🔄 Refetching quotes for vehicle: UP19L0520
📦 Found stored quoteIds, fetching from database: { comprehensive: 175002, ownDamage: 175003, thirdParty: 175004 }
🔍 Fetching stored quotes for quoteId: 175002, planType: 1OD+1TP
✅ Found 2 quote plans in database
✅ Successfully formatted quotes from database
✅ Quotes loaded from database successfully
```

### LocalStorage State
```javascript
localStorage.getItem('quotes.ids.UP19L0520')
// → "{"comprehensive":175002,"ownDamage":175003,"thirdParty":175004}"

localStorage.getItem('vehicle.selected')
// → "{"regNumber":"UP19L0520","make":"BAJAJ",...}"
```

### Redux State
```javascript
state.vehicle.quotesData = {
  comprehensive: { quotes: [...], quoteId: 175002 },
  ownDamage: { quotes: [...], quoteId: 175003 },
  thirdParty: { quotes: [...], quoteId: 175004 }
}
```

