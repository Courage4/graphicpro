# Testing Authentication Flow

## Quick Start

### 1. Run the Seed Script

```bash
pnpm seed
```

This creates test users and sample data.

### 2. Start Development Server

```bash
pnpm dev
```

### 3. Test Authentication

Visit: http://localhost:3000/sign-in

**Test Credentials:**
- Email: `owner@graphicpro.test`
- Password: `password123`

---

## What to Test

### ✅ Authentication Flow

#### 1. **Sign In (Email/Password)**
- [x] Visit `/sign-in`
- [x] Enter: owner@graphicpro.test / password123
- [x] Should redirect to dashboard
- [x] Should create session cookie

#### 2. **Sign Out**
- [x] Click sign out button
- [x] Should clear session
- [x] Should redirect to home/sign-in

#### 3. **Google OAuth** (Optional)
- [x] Click "Sign in with Google"
- [x] Should redirect to Google
- [x] Should return and create account

#### 4. **Protected Routes**
- [x] Try accessing `/dashboard` without login
- [x] Should redirect to `/sign-in`
- [x] After login, should access dashboard

---

## Database Verification

### Check User Was Created

```sql
-- Check user table
SELECT id, name, email, "emailVerified" FROM "user" WHERE email = 'owner@graphicpro.test';

-- Expected result:
-- id: user_owner_1
-- name: John Doe
-- email: owner@graphicpro.test
-- emailVerified: true
```

### Check Password Account

```sql
-- Check account table (where password is stored)
SELECT 
  id, 
  "accountId", 
  "providerId", 
  "userId",
  substring(password, 1, 20) as "passwordHash",
  "createdAt"
FROM account 
WHERE "accountId" = 'owner@graphicpro.test';

-- Expected result:
-- providerId: credential
-- passwordHash: $2a$10$N9qo8uLOickgx... (bcrypt hash)
```

### Check Business Access

```sql
-- Check business membership
SELECT 
  bm.id,
  bm.role,
  u.email,
  b.name as business_name
FROM business_members bm
JOIN "user" u ON u.id = bm."userId"
JOIN businesses b ON b.id = bm."businessId"
WHERE u.email = 'owner@graphicpro.test';

-- Expected result:
-- role: owner
-- business_name: QuickPrint Solutions
```

---

## API Testing

### 1. Test Session Endpoint

```bash
# Get current session (after login)
curl -X GET http://localhost:3000/api/auth/session \
  -H "Cookie: better-auth.session_token=YOUR_COOKIE"
```

Expected response:
```json
{
  "user": {
    "id": "user_owner_1",
    "name": "John Doe",
    "email": "owner@graphicpro.test"
  },
  "session": {
    "id": "...",
    "userId": "user_owner_1",
    "expiresAt": "..."
  }
}
```

### 2. Test Protected Server Action

```typescript
// In a Server Component
import { getBusinesses } from '@/app/actions/business'

export default async function Page() {
  const businesses = await getBusinesses()
  // Should return business if authenticated
  // Should throw error if not authenticated
}
```

---

## Frontend Testing

### 1. **Sign In Page** (`/sign-in`)

Check for:
- [x] Email input field
- [x] Password input field
- [x] Sign in button
- [x] Google OAuth button (if configured)
- [x] Link to sign up page

### 2. **Dashboard** (`/dashboard`)

After sign in, check for:
- [x] Business selector (if multiple businesses)
- [x] Redirect to `/dashboard/biz_test_1`
- [x] User name displayed
- [x] Navigation menu
- [x] Sign out button

### 3. **Business Dashboard** (`/dashboard/biz_test_1`)

Check for:
- [x] Business name: "QuickPrint Solutions"
- [x] Owner role access
- [x] Can navigate to orders, customers, products
- [x] Can access settings

---

## Test Different Roles

### Owner Account (Full Access)
```
Email: owner@graphicpro.test
Password: password123
Business: QuickPrint Solutions
Role: owner
```

**Should have access to:**
- ✅ All business data
- ✅ Settings
- ✅ Staff management
- ✅ Business settings

### Staff Account (Limited Access)
```
Email: staff@graphicpro.test
Password: password123
```

**Note:** Not yet assigned to business. Test by:
1. Sign in as owner
2. Invite staff@graphicpro.test
3. Sign in as staff
4. Check limited permissions

### Customer Account (External)
```
Email: customer@graphicpro.test
Password: password123
```

**Should have access to:**
- ✅ Public ordering portal (when built)
- ✅ Order tracking
- ❌ Business dashboard

---

## Common Issues

### Issue: "Invalid credentials"

**Solution:**
- Verify you're using: `owner@graphicpro.test`
- Password must be exactly: `password123`
- Check seed script ran successfully
- Check database has account record

```sql
SELECT * FROM account WHERE "accountId" = 'owner@graphicpro.test';
```

### Issue: "Unauthorized" error in dashboard

**Solution:**
- Check session cookie exists
- Verify user is authenticated
- Clear cookies and sign in again

```bash
# Check session in browser DevTools
# Application > Cookies > better-auth.session_token
```

### Issue: No businesses found

**Solution:**
- Check business was created in seed
- Check business_members table

```sql
SELECT * FROM businesses WHERE "userId" = 'user_owner_1';
SELECT * FROM business_members WHERE "userId" = 'user_owner_1';
```

---

## Test Checklist

### Authentication
- [ ] Sign in with email/password works
- [ ] Session persists across page refreshes
- [ ] Sign out clears session
- [ ] Protected routes redirect to sign-in
- [ ] After sign-in, can access dashboard

### Authorization
- [ ] Owner can access business dashboard
- [ ] Owner can access all pages
- [ ] Can view business data
- [ ] Business context is correct

### Data Access
- [ ] Can list businesses
- [ ] Can view business details
- [ ] Can access products/materials
- [ ] Can access customers
- [ ] Can access orders

### API Endpoints
- [ ] Pricing calculator works
- [ ] File upload works
- [ ] Protected routes require auth
- [ ] Server actions enforce permissions

---

## Next Steps After Testing

Once authentication works:

1. **Build Material Management UI**
   - Use the seeded materials
   - Test CRUD operations
   - Verify permissions

2. **Build Settings Pages**
   - Load seeded settings
   - Update settings
   - Test saving

3. **Build Public Order Form**
   - Use seeded materials
   - Test price calculator
   - Integrate payment

---

## Development Workflow

```bash
# 1. Start fresh
pnpm seed

# 2. Start dev server
pnpm dev

# 3. Test sign in
# Visit: http://localhost:3000/sign-in
# Email: owner@graphicpro.test
# Password: password123

# 4. Explore dashboard
# Visit: http://localhost:3000/dashboard/biz_test_1

# 5. Test APIs
curl http://localhost:3000/api/pricing/calculate -d '...'

# 6. Build features!
```

---

## Success Criteria

✅ **Authentication is working when:**

1. Can sign in with test credentials
2. Session persists in cookies
3. Dashboard loads with business data
4. Can navigate to different pages
5. Server actions work with authentication
6. Sign out clears session properly
7. Protected routes are enforced

---

**Happy Testing!** 🚀

If everything works, you're ready to build the UI features!
