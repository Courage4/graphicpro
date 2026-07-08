# GraphicPro - Quick Reference Card

## 🚀 Quick Commands

```bash
# Install dependencies
pnpm install

# Run database seed
pnpm seed

# Start development
pnpm dev

# Build for production
pnpm build

# Start production
pnpm start
```

## 🔑 Test Credentials

```
Email: owner@graphicpro.test
Password: password123
```

## 🌐 Important URLs

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Home page |
| http://localhost:3000/sign-in | Sign in |
| http://localhost:3000/sign-up | Sign up |
| http://localhost:3000/dashboard | Dashboard (redirects to business) |
| http://localhost:3000/dashboard/biz_test_1 | Test business dashboard |

## 📊 Test Business Data

| Field | Value |
|-------|-------|
| Business ID | `biz_test_1` |
| Business Name | QuickPrint Solutions |
| Owner | owner@graphicpro.test |
| Location | Lagos, Nigeria |
| Plan | Professional |

## 🎨 Sample Materials

| Material | ID | Base Price | Min Qty |
|----------|----|-----------:|--------:|
| Business Cards | `mat_business_cards` | ₦50 | 50 |
| Flyers | `mat_flyers` | ₦20 | 100 |
| Banners | `mat_banners` | ₦500 | 1 |

## 🔧 API Endpoints

### Calculate Price
```bash
POST /api/pricing/calculate
Content-Type: application/json

{
  "businessId": "biz_test_1",
  "materialId": "mat_business_cards",
  "sizeId": "size_bc_standard",
  "quantity": 100
}
```

### Upload File
```bash
POST /api/upload
Content-Type: multipart/form-data

file: [File]
folder: "designs"
```

### Initialize Payment
```bash
POST /api/payments/initialize
Content-Type: application/json

{
  "orderId": "order_123",
  "email": "customer@email.com"
}
```

## 📝 Server Actions

```typescript
// Business
import { 
  getBusinesses, 
  createBusiness, 
  getCurrentBusinessContext 
} from '@/app/actions/business'

// Materials
import {
  getPrintMaterials,
  createPrintMaterial,
  getMaterialSizes,
  getFinishingOptions
} from '@/app/actions/materials'

// Settings
import {
  getBusinessSettings,
  updatePricingSettings,
  updateNotificationSettings
} from '@/app/actions/settings'

// Customers
import {
  getCustomers,
  createCustomer
} from '@/app/actions/customers'

// Orders
import {
  getOrders,
  createOrder,
  updateOrderStatus
} from '@/app/actions/orders'
```

## 🔍 Database Tables

### Core Tables
- `user` - User accounts
- `account` - Authentication (passwords here!)
- `session` - Active sessions
- `businesses` - Business records
- `business_members` - Business access

### Print Management
- `print_materials` - Print products
- `material_sizes` - Size variants
- `finishing_options` - Finishing services
- `pricing_rules` - Discount rules
- `business_settings` - Configuration

### Operations
- `customers` - Business customers
- `orders` - Customer orders
- `order_items` - Order line items
- `payments` - Payment records
- `invoices` - Invoice records

## 🔐 Where is the Password?

**Table:** `account`
**Field:** `password`
**Location:** `lib/db/schema.ts` line 57

```typescript
export const account = pgTable('account', {
  // ...
  password: text('password'), // ← HERE
  // ...
})
```

## 💡 Key Services

### Pricing Engine
```typescript
import { PricingEngine } from '@/lib/pricing-engine'

const calculation = PricingEngine.calculatePrice(
  input, material, size, finishing, settings, rules, coupon
)
```

### Paystack
```typescript
import { getPaystackService } from '@/lib/payments/paystack'

const paystack = getPaystackService()
const payment = await paystack.initializeTransaction({ ... })
```

### Storage
```typescript
import { getStorageProvider } from '@/lib/storage/storage-provider'

const storage = getStorageProvider()
const file = await storage.upload(file, options)
```

### Notifications
```typescript
import { getNotificationService } from '@/lib/notifications/notification-service'

const notifications = getNotificationService()
await notifications.sendEmail({ ... })
```

## 📚 Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview |
| `QUICK_START.md` | Get started guide |
| `IMPLEMENTATION_STATUS.md` | Feature status |
| `SETUP_GUIDE.md` | Setup instructions |
| `API_REFERENCE.md` | API documentation |
| `NEXT_TASKS.md` | What to build next |
| `TEST_AUTH.md` | Test authentication |
| `SEED_SUMMARY.md` | Seed script info |
| `scripts/README.md` | Seed documentation |

## 🎯 Development Workflow

```bash
# 1. Fresh start
pnpm seed

# 2. Start dev
pnpm dev

# 3. Sign in
# Visit: http://localhost:3000/sign-in
# Email: owner@graphicpro.test
# Password: password123

# 4. View dashboard
# Visit: http://localhost:3000/dashboard/biz_test_1

# 5. Test API
curl http://localhost:3000/api/pricing/calculate -d '...'

# 6. Build features!
```

## 🐛 Troubleshooting

### Can't sign in?
```bash
# Check seed ran
pnpm seed

# Check database
psql $DATABASE_URL -c "SELECT * FROM account WHERE accountId = 'owner@graphicpro.test'"
```

### No data in dashboard?
```bash
# Re-run seed
pnpm seed

# Check business exists
psql $DATABASE_URL -c "SELECT * FROM businesses WHERE id = 'biz_test_1'"
```

### API errors?
```bash
# Check dev server running
pnpm dev

# Check database connection
echo $DATABASE_URL
```

## 🎨 Next Features to Build

### Priority 1 (This Week)
1. Material Management UI
2. Business Settings UI
3. Dashboard Analytics

### Priority 2 (Next Week)
4. Public Order Form
5. Order Tracking Page
6. Invoice Generation

## 📊 Project Status

```
Backend:  ████████████████████████████████████████ 100%
Frontend: ███████████░░░░░░░░░░░░░░░░░░░░░░░░░░░░  30%
Overall:  ████████████████░░░░░░░░░░░░░░░░░░░░░░░  60%
```

## ✨ Key Features Ready

- ✅ Authentication (Better Auth + Google)
- ✅ Multi-tenant architecture
- ✅ Dynamic pricing engine
- ✅ Payment processing (Paystack)
- ✅ File storage system
- ✅ Multi-channel notifications
- ✅ Complete database schema
- ✅ All CRUD server actions
- ✅ RESTful API routes

## 🔗 Useful Links

- **Neon Dashboard:** https://console.neon.tech
- **Vercel Dashboard:** https://vercel.com/dashboard
- **Paystack Dashboard:** https://dashboard.paystack.com
- **Next.js Docs:** https://nextjs.org/docs
- **Better Auth Docs:** https://www.better-auth.com/docs

## 💪 You Have Everything You Need!

✅ Complete backend system
✅ Sample data for testing
✅ Authentication working
✅ All services integrated
✅ Comprehensive documentation

**Now build the UI!** 🚀

---

**Need Help?** Check the documentation files or review existing code patterns.
