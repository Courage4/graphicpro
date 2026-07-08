# Database Seed Script

## Overview

This seed script populates your database with sample data to test the authentication flow and business features.

## What Gets Created

### 1. **Test Users** (3 users)
- **Owner:** owner@graphicpro.test
- **Staff:** staff@graphicpro.test  
- **Customer:** customer@graphicpro.test

**Password for all:** `password123`

### 2. **Authentication Accounts**
- Email/password accounts for each user
- Passwords are properly hashed (bcrypt)

### 3. **Subscription Plans** (3 plans)
- Starter (Free)
- Professional ($29.99/month)
- Business ($79.99/month)

### 4. **Sample Business**
- **Name:** QuickPrint Solutions
- **Owner:** owner@graphicpro.test
- **Plan:** Professional
- **Location:** Lagos, Nigeria

### 5. **Business Settings**
- Tax: 7.5% VAT
- Express fee: 15%
- Delivery: ₦1,000 (free over ₦10,000)
- Working hours: Mon-Fri, 9AM-5PM
- Notifications: Email, SMS, WhatsApp enabled

### 6. **Print Materials** (3 materials)
- Business Cards (50+ qty, ₦50 base)
- Flyers (100+ qty, ₦20 base)
- Banners (1+ qty, ₦500 base)

### 7. **Material Sizes** (4 sizes)
- Business Cards: Standard (3.5"x2"), Square (2.5"x2.5")
- Flyers: A5, A4

### 8. **Finishing Options** (3 options)
- Lamination (₦5/unit)
- Rounded Corners (₦3/unit)
- Folding (₦2/unit)

### 9. **Pricing Rules** (2 rules)
- 10% off for 100-499 items
- 15% off for 500+ items

### 10. **Sample Customer**
- ABC Corporation
- Regular customer with notes

---

## Installation

First, install tsx for running TypeScript:

```bash
pnpm add -D tsx
```

---

## Usage

### Run the seed script:

```bash
pnpm seed
```

### Expected output:

```
🌱 Starting database seed...

👤 Creating test users...
  ✓ Created user: owner@graphicpro.test
  ✓ Created user: staff@graphicpro.test
  ✓ Created user: customer@graphicpro.test

🔐 Creating password accounts...
  ✓ Created account: owner@graphicpro.test
  ✓ Created account: staff@graphicpro.test
  ✓ Created account: customer@graphicpro.test

📋 Creating subscription plans...
  ✓ Created plan: Starter
  ✓ Created plan: Professional
  ✓ Created plan: Business

🏢 Creating test business...
  ✓ Created business: QuickPrint Solutions

... (more output)

✅ Database seed completed successfully!

📝 Test Credentials:
  Email: owner@graphicpro.test
  Password: password123

🔗 Login at: http://localhost:3000/sign-in
```

---

## Testing Authentication Flow

### 1. **Sign In with Email/Password**

```bash
# Start dev server
pnpm dev

# Visit: http://localhost:3000/sign-in
# Email: owner@graphicpro.test
# Password: password123
```

### 2. **Test Business Access**

After signing in, you should:
- See the business dashboard
- Access business ID: `biz_test_1`
- See owner role permissions

### 3. **Test Materials & Pricing**

Navigate to:
```
/dashboard/biz_test_1/products
```

You'll see the sample materials created.

### 4. **Test Price Calculator API**

```bash
curl -X POST http://localhost:3000/api/pricing/calculate \
  -H "Content-Type: application/json" \
  -d '{
    "businessId": "biz_test_1",
    "materialId": "mat_business_cards",
    "sizeId": "size_bc_standard",
    "quantity": 100,
    "isExpress": false,
    "deliveryRequired": true
  }'
```

Expected response:
```json
{
  "success": true,
  "calculation": {
    "materialPrice": 50,
    "quantityPrice": 5000,
    "total": 5537.5,
    "breakdown": [...]
  }
}
```

---

## Verify Data in Database

### Using Drizzle Studio:

```bash
pnpm db:studio
```

Then visit: http://localhost:4983

### Using psql:

```bash
psql $DATABASE_URL

-- Check users
SELECT * FROM "user";

-- Check accounts (passwords)
SELECT id, "accountId", "providerId", "userId" FROM "account";

-- Check businesses
SELECT * FROM businesses;

-- Check materials
SELECT * FROM print_materials;
```

---

## Clean Up (Reset Database)

To remove seed data and start fresh:

```sql
-- Delete in reverse order (due to foreign keys)
DELETE FROM order_items;
DELETE FROM orders;
DELETE FROM payments;
DELETE FROM customers;
DELETE FROM pricing_rules;
DELETE FROM finishing_options;
DELETE FROM material_sizes;
DELETE FROM print_materials;
DELETE FROM business_settings;
DELETE FROM business_members;
DELETE FROM businesses;
DELETE FROM subscription_plans;
DELETE FROM account;
DELETE FROM "user";
```

Or create a reset script:

```bash
# scripts/reset.ts
import { db } from '../lib/db'
import { sql } from 'drizzle-orm'

async function reset() {
  await db.execute(sql`TRUNCATE TABLE order_items CASCADE`)
  await db.execute(sql`TRUNCATE TABLE orders CASCADE`)
  await db.execute(sql`TRUNCATE TABLE payments CASCADE`)
  await db.execute(sql`TRUNCATE TABLE customers CASCADE`)
  await db.execute(sql`TRUNCATE TABLE pricing_rules CASCADE`)
  await db.execute(sql`TRUNCATE TABLE finishing_options CASCADE`)
  await db.execute(sql`TRUNCATE TABLE material_sizes CASCADE`)
  await db.execute(sql`TRUNCATE TABLE print_materials CASCADE`)
  await db.execute(sql`TRUNCATE TABLE business_settings CASCADE`)
  await db.execute(sql`TRUNCATE TABLE business_members CASCADE`)
  await db.execute(sql`TRUNCATE TABLE businesses CASCADE`)
  await db.execute(sql`TRUNCATE TABLE subscription_plans CASCADE`)
  await db.execute(sql`TRUNCATE TABLE account CASCADE`)
  await db.execute(sql`TRUNCATE TABLE "user" CASCADE`)
  console.log('✅ Database reset complete')
}

reset()
```

---

## Troubleshooting

### Error: "Module not found: tsx"
```bash
pnpm add -D tsx
```

### Error: "Cannot find module '../lib/db'"
```bash
# Make sure you're in the project root
cd c:\Users\THINKPAK P52\CONTRACT\graphicpro
pnpm seed
```

### Error: "Unique constraint violation"
```bash
# The seed script already ran
# Either skip (it's idempotent) or reset the database first
```

### Password not working
```bash
# Make sure you're using: password123
# The hash in the seed matches this password
```

---

## Test Accounts

| Email | Password | Role | Business |
|-------|----------|------|----------|
| owner@graphicpro.test | password123 | Owner | QuickPrint Solutions |
| staff@graphicpro.test | password123 | Staff | (Not assigned yet) |
| customer@graphicpro.test | password123 | Customer | (External) |

---

## Next Steps After Seeding

1. **Sign in** with owner@graphicpro.test
2. **Test the dashboard** at `/dashboard/biz_test_1`
3. **View materials** at `/dashboard/biz_test_1/products`
4. **Test pricing API** with curl
5. **Build the Material Management UI** to interact with this data

---

## Production Warning

⚠️ **Never use this seed in production!**

This seed is for development and testing only:
- Uses weak test passwords
- Creates demo data
- Should only run in development environment

For production:
- Users sign up through the UI
- Passwords are hashed by Better Auth
- Real data is created through the application
