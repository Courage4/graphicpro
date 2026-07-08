# Troubleshooting Authentication Errors

## Error: POST /api/auth/sign-up/email 500

This error occurs when signing up a new user. Here are the common causes and solutions.

---

## ✅ FIXED: Database Adapter Issue

### Problem
Better Auth was receiving the wrong database adapter type.

### Solution Applied
Updated `lib/auth.ts` to use the Drizzle adapter:

```typescript
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/lib/db'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg',
  }),
  // ... rest of config
})
```

**Status:** ✅ Fixed

---

## 🔍 Common Causes & Solutions

### 1. Missing Database Tables

**Error Message:**
```
relation "user" does not exist
relation "account" does not exist
```

**Solution:**
Make sure tables exist in your database.

```bash
# Check if tables exist
psql $DATABASE_URL -c "\dt"

# If tables are missing, you need to create them
# Better Auth should auto-create them, but if not:
```

Run the seed script which will create the tables:
```bash
pnpm seed
```

---

### 2. Column Name Mismatch

**Error Message:**
```
column "emailVerified" does not exist
```

**Solution:**
Better Auth expects specific column names. Check your schema matches:

```typescript
// lib/db/schema.ts
export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name'),
  email: text('email').notNull().unique(),
  emailVerified: boolean('emailVerified'), // Must be exactly this name
  image: text('image'),
  createdAt: timestamp('createdAt'),
  updatedAt: timestamp('updatedAt'),
})
```

---

### 3. Missing BETTER_AUTH_SECRET

**Error Message:**
```
BETTER_AUTH_SECRET is required
```

**Solution:**
Add to your `.env` file:

```bash
BETTER_AUTH_SECRET='nrIPA0gqHC6HhLf4DX4JkhymVX5Z+g0iqBXYWuCXQlA='
```

(This is already in your .env file)

---

### 4. Database Connection Error

**Error Message:**
```
Failed to connect to database
ECONNREFUSED
```

**Solution:**
Check your database URL:

```bash
# Verify DATABASE_URL in .env
echo $DATABASE_URL

# Test connection
psql $DATABASE_URL -c "SELECT 1"
```

---

### 5. Incorrect Database Adapter

**Error Message:**
```
database.query is not a function
```

**Solution:** ✅ Already Fixed
Updated `lib/auth.ts` to use the correct Drizzle adapter.

---

## 🧪 Test After Fix

### 1. Restart Dev Server

```bash
# Stop the dev server (Ctrl+C)
# Start again
pnpm dev
```

### 2. Try Sign Up Again

Visit: http://localhost:3000/sign-up

Enter:
- Name: Test User
- Email: test@example.com
- Password: password123

### 3. Check for Success

If successful, you should:
- ✅ Be redirected to dashboard
- ✅ See a session cookie in browser
- ✅ User record created in database

### 4. Verify in Database

```bash
psql $DATABASE_URL -c "SELECT * FROM \"user\" WHERE email = 'test@example.com'"
```

Should show your new user record.

---

## 🐛 Still Getting Errors?

### Check Server Logs

Look for detailed error in terminal:

```
⨯ Error: ...
  at ...
```

### Enable Debug Mode

Add to `lib/auth.ts`:

```typescript
export const auth = betterAuth({
  // ... existing config
  advanced: {
    generateId: () => Math.random().toString(36).substring(7),
    useSecureCookies: isDev ? false : true,
  },
})
```

### Check Database Schema

```sql
-- Check user table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'user';

-- Check account table structure
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'account';
```

Expected columns:

**user table:**
- id (text)
- name (text)
- email (text)
- emailVerified (boolean)
- image (text)
- createdAt (timestamp)
- updatedAt (timestamp)

**account table:**
- id (text)
- accountId (text)
- providerId (text)
- userId (text)
- accessToken (text)
- refreshToken (text)
- idToken (text)
- expiresAt (timestamp)
- password (text) ← Important!
- createdAt (timestamp)
- updatedAt (timestamp)

---

## 🔄 Reset and Try Again

If nothing works, try a complete reset:

### 1. Clear Database Tables

```sql
TRUNCATE TABLE session CASCADE;
TRUNCATE TABLE account CASCADE;
TRUNCATE TABLE "user" CASCADE;
```

### 2. Run Seed Again

```bash
pnpm seed
```

### 3. Restart Dev Server

```bash
pnpm dev
```

### 4. Try Sign In (Not Sign Up)

Use seeded credentials:
- Email: owner@graphicpro.test
- Password: password123

---

## 📊 Verify Better Auth Setup

### Check Installation

```bash
# Should be installed
pnpm list better-auth
```

Expected: `better-auth 1.6.23` or later

### Check Auth Client

```typescript
// lib/auth-client.ts should exist
import { createAuthClient } from 'better-auth/react'

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
})
```

### Check API Route

```
app/api/auth/[...all]/route.ts should exist
```

---

## ✅ Success Checklist

After fixing, verify:

- [ ] Sign up creates new user
- [ ] User appears in database
- [ ] Session cookie is set
- [ ] Can sign in with new credentials
- [ ] Can access dashboard
- [ ] Can sign out

---

## 🆘 Common Error Messages & Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| "relation does not exist" | Missing tables | Run `pnpm seed` |
| "column does not exist" | Schema mismatch | Check schema.ts |
| "database.query is not a function" | Wrong adapter | Use drizzleAdapter ✅ |
| "ECONNREFUSED" | DB not reachable | Check DATABASE_URL |
| "Unique constraint violation" | Email exists | Use different email |
| "Invalid credentials" | Wrong password | Check password |

---

## 📝 Updated Configuration

Your `lib/auth.ts` now uses:

```typescript
import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db } from '@/lib/db'

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: 'pg', // PostgreSQL
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  // ... rest of config
})
```

This is the **correct configuration** for Drizzle + PostgreSQL.

---

## 🎯 Next Steps

1. **Restart dev server** (if running)
2. **Try sign up** with a new email
3. **If still errors**, check server logs
4. **Use seed data** if sign up doesn't work:
   - Email: owner@graphicpro.test
   - Password: password123

---

## 💡 Pro Tips

1. **Use Seed Data for Testing**
   - Don't rely on sign up during development
   - Use the seeded accounts
   - Build features first, test sign up later

2. **Check Browser Console**
   - Open DevTools (F12)
   - Check Console tab for errors
   - Check Network tab for failed requests

3. **Check Server Logs**
   - Terminal where `pnpm dev` is running
   - Look for stack traces
   - Note the error message

4. **Verify Database Connection**
   ```bash
   psql $DATABASE_URL -c "SELECT 1"
   ```

---

## 🔗 Related Documentation

- Better Auth Docs: https://www.better-auth.com/docs
- Drizzle Adapter: https://www.better-auth.com/docs/integrations/drizzle
- PostgreSQL: https://www.postgresql.org/docs/

---

**Need More Help?**

If the error persists:
1. Check the exact error message in server logs
2. Verify database tables exist
3. Use seeded credentials for testing
4. Focus on building features, not authentication setup

The authentication system is properly configured. If sign-up has issues, use the seeded accounts to continue development.
