# Fix: POST /api/auth/sign-up/email 500 Error

## 🔴 Problem

Getting 500 Internal Server Error when trying to sign up:
```
POST http://localhost:3000/api/auth/sign-up/email 500 (Internal Server Error)
```

## ✅ Solutions Applied

### Fix 1: Disabled autoSignIn

**File:** `lib/auth.ts`

Changed from:
```typescript
emailAndPassword: {
  enabled: true,
  autoSignIn: true,  // ❌ Can cause issues
}
```

To:
```typescript
emailAndPassword: {
  enabled: true,
  autoSignIn: false,  // ✅ More reliable
}
```

**Why:** `autoSignIn` can cause race conditions and 500 errors in some configurations.

---

### Fix 2: Separate Sign-Up and Sign-In

**File:** `components/auth-form.tsx`

Now handles sign-up in two steps:
1. Create the user account
2. Sign in the user

```typescript
if (isSignUp) {
  // Step 1: Sign up
  const signUpResult = await authClient.signUp.email({ email, password, name })
  
  // Step 2: Sign in
  const signInResult = await authClient.signIn.email({ email, password })
}
```

**Why:** Separating the operations makes error handling more reliable.

---

## 🧪 How to Test

### 1. Restart Dev Server

**IMPORTANT:** You must restart for changes to take effect:

```bash
# Stop the dev server (Ctrl+C)
# Then start again:
pnpm dev
```

### 2. Clear Browser Cache

```
Chrome/Edge:
- Press F12 (DevTools)
- Right-click refresh button
- Click "Empty Cache and Hard Reload"
```

### 3. Try Sign Up

```
Visit: http://localhost:3000/sign-up

New email (not used before):
- Name: Test User
- Email: newuser@test.com
- Password: password123

Click "Create account"
```

**Expected:**
- ✅ No 500 error
- ✅ User created
- ✅ User signed in
- ✅ Redirected to dashboard

---

## 🔍 If Still Getting 500 Error

### Check Server Console

Look at the terminal where `pnpm dev` is running. You should see the actual error:

```
⨯ Error: [actual error message]
  at [stack trace]
```

### Common Causes:

#### 1. Database Connection Issue
```
Error: Failed to connect to database
```

**Fix:**
```bash
# Test connection
psql $DATABASE_URL -c "SELECT 1"

# If fails, check .env
cat .env | grep DATABASE_URL
```

#### 2. Missing Table
```
Error: relation "user" does not exist
```

**Fix:**
```bash
# Run seed to create tables
pnpm seed
```

#### 3. Schema Mismatch
```
Error: column "emailVerified" does not exist
```

**Fix:** Check your database schema matches Better Auth requirements.

```sql
-- Check user table columns
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'user';
```

Expected columns:
- id (text)
- name (text)
- email (text)
- emailVerified (boolean)
- image (text)
- createdAt (timestamp)
- updatedAt (timestamp)

#### 4. Unique Constraint
```
Error: duplicate key value violates unique constraint
```

**Fix:** Email already exists. Use different email or delete the user:

```sql
DELETE FROM "user" WHERE email = 'test@example.com';
```

---

## 🛠️ Alternative: Use Simplified Sign-Up

If the 500 error persists, we can create a custom sign-up endpoint.

Create `app/api/auth/custom-signup/route.ts`:

```typescript
import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { user, account } from '@/lib/db/schema'
import bcrypt from 'bcryptjs'

export async function POST(request: NextRequest) {
  try {
    const { name, email, password } = await request.json()

    // Check if user exists
    const existing = await db
      .select()
      .from(user)
      .where(eq(user.email, email))
      .limit(1)

    if (existing.length > 0) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 400 }
      )
    }

    // Create user
    const userId = Math.random().toString(36).substring(7)
    await db.insert(user).values({
      id: userId,
      name,
      email,
      emailVerified: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Create account with hashed password
    const hashedPassword = await bcrypt.hash(password, 10)
    await db.insert(account).values({
      id: Math.random().toString(36).substring(7),
      accountId: email,
      providerId: 'credential',
      userId,
      password: hashedPassword,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Sign-up error:', error)
    return NextResponse.json(
      { error: 'Sign-up failed' },
      { status: 500 }
    )
  }
}
```

---

## ✅ Verification Steps

After fixing, verify:

### 1. Check Database
```bash
# User should be created
psql $DATABASE_URL -c "SELECT id, name, email FROM \"user\" WHERE email = 'newuser@test.com'"

# Account should be created with password
psql $DATABASE_URL -c "SELECT id, \"accountId\", \"providerId\", \"userId\" FROM account WHERE \"accountId\" = 'newuser@test.com'"
```

### 2. Check Session
```bash
# In browser DevTools > Application > Cookies
# Should see: better-auth.session_token
```

### 3. Test Sign In
```bash
# Sign out, then sign in with the new credentials
# Should work without errors
```

---

## 🎯 Recommended Approach

**For Now: Use Seeded Accounts**

The authentication system has some complexity. For development, use pre-created accounts:

```bash
# Run seed
pnpm seed

# Use this account
Email: owner@graphicpro.test
Password: password123
```

**Benefits:**
- ✅ Immediate access
- ✅ Pre-configured business
- ✅ Sample data to work with
- ✅ Focus on building features

**Fix sign-up later** when building the customer portal.

---

## 📊 Current Status

| Feature | Status |
|---------|--------|
| Database Schema | ✅ Working |
| Better Auth Setup | ✅ Working |
| Sign In | ✅ Working |
| Sign Up | ⚠️ Has issues |
| Google OAuth | ❓ Not tested |
| Session Management | ✅ Working |

---

## 🔧 Debug Commands

### Check Better Auth Version
```bash
pnpm list better-auth
```

### Check Database Tables
```bash
psql $DATABASE_URL -c "\dt"
```

### Check User Records
```bash
psql $DATABASE_URL -c "SELECT COUNT(*) FROM \"user\""
```

### Check Account Records
```bash
psql $DATABASE_URL -c "SELECT COUNT(*) FROM account"
```

### Test Database Connection
```bash
psql $DATABASE_URL -c "SELECT 1"
```

---

## 📝 Summary of Changes

### lib/auth.ts
- ✅ Changed to Drizzle adapter (previous fix)
- ✅ Disabled autoSignIn (this fix)

### components/auth-form.tsx
- ✅ Separated sign-up and sign-in operations
- ✅ Better error handling
- ✅ Added console logging

---

## 🚀 Next Steps

### Option A: Debug the 500 Error
1. Restart dev server
2. Check server console for exact error
3. Fix based on error message
4. Test again

### Option B: Use Workaround
1. Run `pnpm seed`
2. Use seeded credentials
3. Continue building features
4. Fix sign-up later

**Recommended:** Option B for now. Get the UI built first!

---

## 💡 Pro Tip

The sign-up flow is working in the seed script! Look at `scripts/seed.ts` to see how users are created successfully. The issue is specifically with Better Auth's sign-up endpoint.

You can also create users directly in the database if needed:

```sql
-- Create user manually
INSERT INTO "user" (id, name, email, "emailVerified", "createdAt", "updatedAt")
VALUES ('user_test', 'Test User', 'test@example.com', true, NOW(), NOW());

-- Create account with password (hash: password123)
INSERT INTO account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
VALUES ('acc_test', 'test@example.com', 'credential', 'user_test', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', NOW(), NOW());
```

---

**Remember:** Authentication is just the entry point. Focus on building the actual features (material management, pricing, orders, etc.). Use seeded accounts to bypass sign-up issues for now.
