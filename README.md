# GraphicPro - SaaS Platform for Graphic Design & Printing Businesses

A modern, enterprise-grade multi-tenant SaaS platform built with Next.js 15, enabling graphic design and printing companies to manage customers, orders, payments, and operations.

## 🌟 Overview

GraphicPro provides print businesses with:
- **Dynamic Pricing Engine** - Calculate prices based on materials, sizes, quantities, finishing, and delivery
- **Payment Processing** - Integrated Paystack payment gateway with webhooks
- **Multi-Tenancy** - Complete business isolation with role-based access control
- **File Management** - Upload and manage design files (AI, PSD, PDF, etc.)
- **Notifications** - Multi-channel alerts via Email, SMS, and WhatsApp
- **Order Tracking** - Real-time status updates and timeline
- **Business Management** - Comprehensive settings for pricing, taxes, delivery, and more

---

## 🚀 Tech Stack

### Frontend
- **Next.js 15** - App Router, React Server Components
- **React 19** - Latest React features
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Beautiful UI components
- **Lucide React** - Icon library

### Backend
- **Next.js Server Actions** - Server-side mutations
- **Neon PostgreSQL** - Serverless database
- **Drizzle ORM** - Type-safe database queries
- **Better Auth** - Authentication with Google OAuth

### Integrations
- **Paystack** - Payment processing (card, bank, mobile money)
- **Resend** - Email notifications
- **SMS Gateway** - SMS notifications (configurable)
- **WhatsApp API** - WhatsApp notifications (configurable)

### Infrastructure
- **Vercel** - Deployment platform
- **Vercel Analytics** - Performance monitoring

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- pnpm (or npm/yarn)
- Neon PostgreSQL database
- Paystack account
- Resend account

### Setup

1. **Clone and Install**
```bash
git clone <repository>
cd graphicpro
pnpm install
```

2. **Configure Environment**
```bash
# Copy and configure .env
cp .env.example .env
```

Required environment variables:
```env
# Database (already configured)
DATABASE_URL='postgresql://...'

# Auth
BETTER_AUTH_SECRET='...'
GOOGLE_CLIENT_ID='...'
GOOGLE_CLIENT_SECRET='...'

# Payments
PAYSTACK_SECRET_KEY='sk_test_...'
PAYSTACK_PUBLIC_KEY='pk_test_...'

# Email
RESEND_API_KEY='re_...'
EMAIL_FROM='noreply@yourdomain.com'

# Optional: SMS & WhatsApp
SMS_API_KEY=''
WHATSAPP_API_KEY=''
```

3. **Run Development Server**
```bash
pnpm dev
```

Visit http://localhost:3000

---

## 📚 Documentation

| Document | Description |
|----------|-------------|
| [IMPLEMENTATION_STATUS.md](./IMPLEMENTATION_STATUS.md) | Complete feature implementation status |
| [SETUP_GUIDE.md](./SETUP_GUIDE.md) | Detailed setup and deployment guide |
| [API_REFERENCE.md](./API_REFERENCE.md) | Complete API and service documentation |
| [NEXT_TASKS.md](./NEXT_TASKS.md) | Detailed breakdown of remaining tasks |
| [QUICK_START.md](./QUICK_START.md) | Quick start guide for developers |

---

## ✨ Key Features

### ✅ Implemented

#### 1. **Dynamic Pricing Engine**
Advanced pricing calculator that considers:
- Base material pricing
- Size multipliers
- Quantity-based pricing
- Bulk discount rules
- Finishing costs (lamination, binding, etc.)
- Express service fees
- Delivery charges with free threshold
- Tax calculation
- Coupon/discount codes

```typescript
import { PricingEngine } from '@/lib/pricing-engine'

const price = PricingEngine.calculatePrice(input, material, size, finishing, settings, rules, coupon)
```

#### 2. **Payment Processing**
Full Paystack integration:
- Payment initialization
- Transaction verification
- Webhook handling
- Refund processing
- Multiple payment channels (card, bank, mobile money)

```typescript
import { getPaystackService } from '@/lib/payments/paystack'

const payment = await paystack.initializeTransaction({
  email: 'customer@email.com',
  amount: 10000, // in kobo
  metadata: { orderId }
})
```

#### 3. **File Storage System**
Abstracted file storage supporting multiple providers:
- Public folder uploads (default)
- UploadThing (configurable)
- File validation (type, size)
- Organized folder structure

```typescript
import { getStorageProvider } from '@/lib/storage/storage-provider'

const storage = getStorageProvider()
const file = await storage.upload(file, { maxSize, allowedTypes, folder })
```

#### 4. **Notification System**
Multi-channel notification support:
- Email (via Resend)
- SMS (configurable gateway)
- WhatsApp (configurable)
- Pre-built templates for common events
- Business setting-based channel selection

```typescript
import { getNotificationService } from '@/lib/notifications/notification-service'

const notifications = getNotificationService()
await notifications.sendEmail({
  to: 'customer@email.com',
  subject: 'Order Confirmation',
  html: '<p>Your order has been received</p>'
})
```

#### 5. **Multi-Tenant Architecture**
Complete business isolation:
- Business-level data separation
- Role-based access control
- Business context validation
- Member management

#### 6. **Comprehensive Database Schema**
20+ tables including:
- Users & Authentication
- Businesses & Settings
- Materials & Pricing
- Orders & Payments
- Customers & Staff
- Invoices & Coupons
- Analytics & Audit Logs

---

## 📁 Project Structure

```
graphicpro/
├── app/
│   ├── actions/              # Server Actions (CRUD operations)
│   │   ├── business.ts
│   │   ├── customers.ts
│   │   ├── orders.ts
│   │   ├── products.ts
│   │   ├── materials.ts      # Material management
│   │   └── settings.ts       # Business settings
│   │
│   ├── api/                  # API Routes
│   │   ├── auth/            # Better Auth endpoints
│   │   ├── upload/          # File upload
│   │   ├── payments/        # Payment initialization
│   │   ├── webhooks/        # Paystack webhooks
│   │   └── pricing/         # Price calculator
│   │
│   ├── dashboard/           # Business dashboard
│   │   └── [businessId]/
│   │       ├── page.tsx     # Dashboard home
│   │       ├── orders/      # Order management
│   │       ├── customers/   # Customer management
│   │       ├── products/    # Product management
│   │       ├── materials/   # Material management (UI needed)
│   │       └── settings/    # Settings pages (UI needed)
│   │
│   ├── sign-in/            # Authentication pages
│   ├── sign-up/
│   └── layout.tsx          # Root layout
│
├── components/
│   ├── ui/                 # shadcn/ui components
│   └── ...                 # Custom components
│
├── lib/
│   ├── db/
│   │   ├── index.ts       # Database connection
│   │   └── schema.ts      # Drizzle schema
│   │
│   ├── pricing-engine.ts  # Pricing calculator
│   │
│   ├── payments/
│   │   └── paystack.ts    # Paystack integration
│   │
│   ├── storage/
│   │   └── storage-provider.ts  # File storage
│   │
│   ├── notifications/
│   │   └── notification-service.ts  # Notifications
│   │
│   ├── auth.ts            # Better Auth config
│   ├── auth-client.ts     # Auth client
│   └── utils.ts           # Utilities
│
├── public/
│   └── uploads/           # File uploads directory
│
└── .env                   # Environment variables
```

---

## 🎯 Current Status

### ✅ Complete (Backend)
- Database schema (20+ tables)
- Authentication (Better Auth + Google OAuth)
- Server Actions (all CRUD operations)
- Pricing Engine
- Payment Integration (Paystack)
- File Storage System
- Notification System
- API Routes
- Multi-tenancy
- Role-based access control

### ⚠️ Partial (Frontend)
- Dashboard layout
- Basic pages (orders, customers, products)
- Navigation

### ❌ Not Started
- Material management UI
- Business settings UI
- Customer portal (public ordering)
- Order tracking page
- Dashboard analytics
- Invoice generation UI
- Staff management UI
- Reports & export

**Backend Completion: 95%**
**Frontend Completion: 30%**
**Overall: 60%**

---

## 🚧 Next Steps

### Immediate Priorities

1. **Material Management UI** (Week 1)
   - List materials
   - Create/edit material forms
   - Manage sizes and finishing options
   - Set pricing rules

2. **Business Settings UI** (Week 1)
   - Pricing settings
   - Notification preferences
   - Branding
   - Working hours

3. **Customer Portal** (Week 2)
   - Public product catalog
   - Order placement wizard
   - Dynamic price calculator
   - File upload interface
   - Checkout with Paystack

4. **Order Tracking** (Week 2)
   - Public tracking page
   - Status timeline
   - Customer notifications

5. **Dashboard Analytics** (Week 3)
   - KPI cards
   - Revenue charts
   - Order analytics
   - Top products/customers

See [NEXT_TASKS.md](./NEXT_TASKS.md) for detailed task breakdown.

---

## 🔧 Configuration

### Payment Gateway (Paystack)

1. Create account at https://paystack.com
2. Get API keys from Dashboard
3. Set webhook URL: `https://yourdomain.com/api/webhooks/paystack`
4. Add to `.env`:
```env
PAYSTACK_SECRET_KEY='sk_test_...'
PAYSTACK_PUBLIC_KEY='pk_test_...'
```

### Email Service (Resend)

1. Create account at https://resend.com
2. Get API key
3. Add to `.env`:
```env
RESEND_API_KEY='re_...'
EMAIL_FROM='noreply@yourdomain.com'
```

### File Storage

**Option A: Public Folder (Default)**
```env
STORAGE_PROVIDER='public'
```

**Option B: UploadThing**
```env
STORAGE_PROVIDER='uploadthing'
UPLOADTHING_SECRET='sk_live_...'
```

---

## 📊 Database Schema Highlights

### Core Tables
- `user` - User accounts
- `businesses` - Print businesses
- `customers` - Business customers
- `orders` - Customer orders
- `payments` - Payment records

### Print Management
- `printMaterials` - Print products (cards, flyers, etc.)
- `materialSizes` - Size variants
- `finishingOptions` - Lamination, binding, etc.
- `pricingRules` - Discount rules

### Business Operations
- `businessSettings` - Taxes, delivery, notifications
- `staffMembers` - Staff accounts
- `roles` - Custom roles
- `invoices` - Invoice records
- `coupons` - Discount codes

### Analytics & Logs
- `analyticsEvents` - Business analytics
- `activityLogs` - User activity
- `auditLogs` - System audit trail
- `orderStatusHistory` - Order tracking

---

## 🧪 Testing

### Test Authentication
```bash
# Visit sign-up page
http://localhost:3000/sign-up

# Or use Google OAuth
http://localhost:3000/sign-in
```

### Test API Endpoints

**Upload File:**
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "file=@design.pdf"
```

**Calculate Price:**
```bash
curl -X POST http://localhost:3000/api/pricing/calculate \
  -H "Content-Type: application/json" \
  -d '{"businessId":"...","materialId":"...","sizeId":"...","quantity":100}'
```

**Initialize Payment:**
```bash
curl -X POST http://localhost:3000/api/payments/initialize \
  -H "Content-Type: application/json" \
  -d '{"orderId":"...","email":"customer@email.com"}'
```

---

## 🚀 Deployment

### Vercel (Recommended)

```bash
# Install Vercel CLI
pnpm add -g vercel

# Deploy
vercel --prod
```

### Environment Variables

Set all environment variables in Vercel Dashboard:
- Go to Project Settings > Environment Variables
- Add all variables from `.env`
- Update `NEXT_PUBLIC_APP_URL` to production domain

### Post-Deployment

1. Configure custom domain
2. Update OAuth redirect URIs
3. Update Paystack webhook URL
4. Test payment flow
5. Monitor error logs

---

## 📈 Performance

- React Server Components for optimal performance
- Server Actions reduce client-side JavaScript
- Neon PostgreSQL serverless database
- Vercel Edge Network CDN
- Optimized images and assets

---

## 🔒 Security

- Better Auth session management
- CSRF protection (to be implemented)
- Rate limiting (to be implemented)
- SQL injection protection (Drizzle ORM)
- Input validation
- Webhook signature verification
- Role-based access control

---

## 🤝 Contributing

This is a commercial project. For questions or issues:
1. Check documentation files
2. Review implementation status
3. Test with development environment

---

## 📄 License

Proprietary - All rights reserved

---

## 👥 Support

For questions or issues:
- Review documentation files
- Check implementation status
- Test API endpoints
- Verify environment configuration

---

## 🎉 Quick Links

- **Documentation**: See documentation files in root directory
- **Paystack Docs**: https://paystack.com/docs
- **Next.js Docs**: https://nextjs.org/docs
- **Drizzle Docs**: https://orm.drizzle.team/docs
- **Better Auth Docs**: https://www.better-auth.com/docs

---

**Version**: 0.1.0 (Alpha)
**Last Updated**: January 2025
**Status**: Development (Backend complete, Frontend in progress)

---

Built with ❤️ using Next.js 15, React 19, and TypeScript
