# GraphicPro API Reference

## Base URL
- Development: `http://localhost:3000`
- Production: `https://yourdomain.com`

## Authentication

All authenticated requests require a valid session cookie from Better Auth.

---

## File Upload

### Upload File
Upload files for orders (designs, proofs, etc.)

**Endpoint:** `POST /api/upload`

**Content-Type:** `multipart/form-data`

**Request:**
```typescript
FormData {
  file: File
  folder?: string // Optional subfolder
}
```

**Response:**
```json
{
  "id": "1234567890-abc.pdf",
  "url": "/uploads/designs/1234567890-abc.pdf",
  "name": "design.pdf",
  "size": 1024000,
  "type": "application/pdf"
}
```

**Allowed File Types:**
- Images: `.png`, `.jpg`, `.jpeg`, `.svg`
- Design Files: `.ai`, `.psd`, `.eps`, `.pdf`
- Archives: `.zip`

**Max File Size:** 50MB

---

## Pricing Calculator

### Calculate Order Price
Calculate price for a custom print order with all variables.

**Endpoint:** `POST /api/pricing/calculate`

**Authentication:** Not required (public API)

**Request:**
```json
{
  "businessId": "string",
  "materialId": "string",
  "sizeId": "string",
  "quantity": number,
  "finishingIds": ["string"], // Optional
  "isExpress": boolean, // Optional, default: false
  "deliveryRequired": boolean, // Optional, default: false
  "couponCode": "string" // Optional
}
```

**Response:**
```json
{
  "success": true,
  "calculation": {
    "materialPrice": 10.00,
    "sizeMultiplier": 1.5,
    "quantityPrice": 150.00,
    "finishingCost": 25.00,
    "expressFee": 26.25,
    "deliveryFee": 5.00,
    "subtotal": 206.25,
    "taxAmount": 15.47,
    "discountAmount": 10.00,
    "total": 211.72,
    "breakdown": [
      {
        "label": "Base Material Price",
        "amount": 10.00
      },
      {
        "label": "Size Adjustment",
        "amount": 0,
        "description": "1.5x multiplier"
      },
      // ... more breakdown items
    ]
  },
  "material": {
    "id": "mat_123",
    "name": "Business Cards",
    "category": "cards"
  },
  "size": {
    "id": "size_123",
    "name": "3x2 inches"
  },
  "currency": "USD"
}
```

**Errors:**
- `400` - Missing required fields
- `404` - Material, size, or settings not found
- `400` - Invalid or expired coupon

---

## Payments

### Initialize Payment
Create a Paystack payment link for an order.

**Endpoint:** `POST /api/payments/initialize`

**Authentication:** Required

**Request:**
```json
{
  "orderId": "string",
  "email": "string",
  "callbackUrl": "string" // Optional
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "authorization_url": "https://checkout.paystack.com/xxxxxxxxx",
    "access_code": "xxxxxxxxx",
    "reference": "GPO_1234567890_ABC123"
  }
}
```

**Flow:**
1. Call this endpoint to get payment URL
2. Redirect customer to `authorization_url`
3. Customer completes payment
4. Paystack redirects to `callbackUrl`
5. Webhook updates payment status automatically

**Errors:**
- `400` - Missing required fields
- `404` - Order not found
- `400` - Order already paid

### Paystack Webhook
Receives payment notifications from Paystack.

**Endpoint:** `POST /api/webhooks/paystack`

**Authentication:** Paystack signature verification

**Events Handled:**
- `charge.success` - Payment successful
- `charge.failed` - Payment failed
- `refund.processed` - Refund completed

**Note:** This endpoint is called by Paystack, not your application.

---

## Server Actions

Server actions are called from React Server Components or Server Actions.

### Business Actions

```typescript
import {
  getBusinesses,
  createBusiness,
  getCurrentBusinessContext,
  updateBusiness,
  getBusinessMembers,
} from '@/app/actions/business'

// Get all businesses for current user
const businesses = await getBusinesses()

// Create new business
await createBusiness({
  name: 'My Print Shop',
  email: 'info@printshop.com',
  businessType: 'printing',
  country: 'Nigeria',
  city: 'Lagos',
  phone: '+234...',
})

// Get business context (checks access)
const { business, role } = await getCurrentBusinessContext(businessId)

// Update business
await updateBusiness(businessId, {
  name: 'Updated Name',
  logoUrl: '/uploads/logo.png',
})
```

### Customer Actions

```typescript
import {
  getCustomers,
  createCustomer,
  updateCustomer,
  deleteCustomer,
} from '@/app/actions/customers'

// Get all customers for a business
const customers = await getCustomers(businessId)

// Create customer
await createCustomer(businessId, {
  name: 'John Doe',
  email: 'john@example.com',
  phone: '+234...',
  company: 'ABC Corp',
})
```

### Order Actions

```typescript
import {
  getOrders,
  getOrder,
  createOrder,
  updateOrderStatus,
  addOrderItem,
  recordPayment,
} from '@/app/actions/orders'

// Create order
const orderId = await createOrder(businessId, {
  customerId: 'cust_123',
  orderNumber: 'ORD-001',
  totalPrice: '150.00',
  status: 'pending',
})

// Update status
await updateOrderStatus(businessId, orderId, 'production')

// Record payment
await recordPayment(businessId, orderId, {
  amount: '150.00',
  status: 'completed',
  paymentMethod: 'card',
  transactionId: 'TXN_123',
})
```

### Material Actions

```typescript
import {
  getPrintMaterials,
  createPrintMaterial,
  createMaterialSize,
  createFinishingOption,
  createPricingRule,
} from '@/app/actions/materials'

// Create print material
const materialId = await createPrintMaterial(businessId, {
  name: 'Business Cards',
  category: 'cards',
  basePrice: '10.00',
  minimumQuantity: 50,
  description: 'Premium business cards',
})

// Add size variant
await createMaterialSize(businessId, materialId, {
  name: '3x2 inches',
  width: '3',
  height: '2',
  unit: 'inches',
  priceMultiplier: '1.0',
})

// Add finishing option
await createFinishingOption(businessId, {
  name: 'Lamination',
  pricePerUnit: '0.50',
  applicableTo: [materialId],
})

// Create bulk discount rule
await createPricingRule(businessId, {
  name: '100+ Discount',
  materialId: materialId,
  ruleType: 'quantity_discount',
  conditions: {
    minQuantity: 100,
    maxQuantity: 500,
  },
  priceAdjustment: '10',
  adjustmentType: 'percentage',
})
```

### Settings Actions

```typescript
import {
  getBusinessSettings,
  updatePricingSettings,
  updateNotificationSettings,
  updateBrandingSettings,
  updateWorkingHours,
} from '@/app/actions/settings'

// Get settings
const settings = await getBusinessSettings(businessId)

// Update pricing
await updatePricingSettings(businessId, {
  taxRate: '7.5',
  taxName: 'VAT',
  expressFeePct: '15',
  deliveryFeeFixed: '5.00',
  freeDeliveryThreshold: '100.00',
})

// Update notifications
await updateNotificationSettings(businessId, {
  whatsappNumber: '+234...',
  emailEnabled: true,
  smsEnabled: true,
  whatsappEnabled: false,
})

// Update branding
await updateBrandingSettings(businessId, {
  logoUrl: '/uploads/logo.png',
  brandColors: {
    primary: '#6366f1',
    secondary: '#8b5cf6',
  },
})

// Update working hours
await updateWorkingHours(businessId, {
  workingDays: ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'],
  workingHoursStart: '09:00',
  workingHoursEnd: '17:00',
})
```

---

## Services

### Pricing Engine

```typescript
import { PricingEngine } from '@/lib/pricing-engine'

const calculation = PricingEngine.calculatePrice(
  {
    materialId: 'mat_123',
    sizeId: 'size_123',
    quantity: 100,
    finishingIds: ['finish_1', 'finish_2'],
    isExpress: false,
    deliveryRequired: true,
  },
  {
    basePrice: 10,
    minimumQuantity: 50,
  },
  {
    priceMultiplier: 1.5,
  },
  [
    { pricePerUnit: 0.5 },
    { pricePerUnit: 0.75 },
  ],
  {
    taxRate: 7.5,
    expressFeePct: 15,
    deliveryFeeFixed: 5,
    freeDeliveryThreshold: 100,
  },
  [
    {
      ruleType: 'quantity_discount',
      conditions: { minQuantity: 100 },
      priceAdjustment: 10,
      adjustmentType: 'percentage',
    },
  ],
  {
    discountType: 'percentage',
    discountValue: 5,
  }
)

// Get quote summary
const summary = PricingEngine.generateQuoteSummary(calculation)
```

### Paystack Service

```typescript
import { getPaystackService, PaystackService } from '@/lib/payments/paystack'

const paystack = getPaystackService()

// Initialize transaction
const payment = await paystack.initializeTransaction({
  email: 'customer@email.com',
  amount: PaystackService.toKobo(150.00), // Convert to kobo
  reference: PaystackService.generateReference('ORD'),
  metadata: {
    orderId: 'order_123',
  },
})

// Verify transaction
const verification = await paystack.verifyTransaction(reference)

// Create refund
await paystack.createRefund({
  transaction: transactionId,
  amount: PaystackService.toKobo(50.00),
})
```

### Notification Service

```typescript
import {
  getNotificationService,
  NotificationTemplates,
} from '@/lib/notifications/notification-service'

const notifications = getNotificationService()

// Send email
await notifications.sendEmail({
  to: 'customer@email.com',
  subject: 'Order Confirmation',
  message: 'Your order has been received',
  html: '<p>Your order has been received</p>',
})

// Send multi-channel
await notifications.sendMultiChannel(
  ['email', 'sms', 'whatsapp'],
  {
    to: 'customer@email.com',
    subject: 'Order Update',
    message: 'Your order is ready',
  }
)

// Use template
const template = NotificationTemplates.orderReceived({
  customerName: 'John Doe',
  orderNumber: 'ORD-001',
  businessName: 'My Print Shop',
})

await notifications.sendEmail({
  to: 'customer@email.com',
  subject: template.subject,
  message: template.message,
  html: template.html,
})
```

### Storage Service

```typescript
import { getStorageProvider } from '@/lib/storage/storage-provider'

const storage = getStorageProvider()

// Upload file
const uploaded = await storage.upload(file, {
  maxSize: 50 * 1024 * 1024, // 50MB
  allowedTypes: ['.pdf', '.png', '.jpg'],
  folder: 'designs',
})

// Get file URL
const url = storage.getUrl(fileId)

// Delete file
await storage.delete(fileId)
```

---

## Error Handling

All API endpoints and server actions follow consistent error patterns:

```typescript
// Success response
{
  "success": true,
  "data": { ... }
}

// Error response
{
  "error": "Error message",
  "code": "ERROR_CODE" // Optional
}
```

**Common HTTP Status Codes:**
- `200` - Success
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limits

Currently no rate limits enforced. Recommended limits for production:
- API endpoints: 100 requests/minute per IP
- File uploads: 10 uploads/minute per user
- Payment initialization: 5 requests/minute per user

---

## Webhooks

### Paystack Webhook Signature Validation

```typescript
import { PaystackService } from '@/lib/payments/paystack'

const signature = request.headers.get('x-paystack-signature')
const body = await request.text()

const isValid = PaystackService.validateWebhookSignature(
  body,
  signature
)
```

---

## Testing

### Test Paystack Payments

Use test cards:
```
Success: 4084084084084081
Failed: 5060666666666666666
```

Test amount: Use amounts ending in 00 (e.g., 10000 kobo = ₦100.00)

---

## Best Practices

1. **Always validate user access** - Use `getCurrentBusinessContext()` before any business operations
2. **Use transactions for critical operations** - Especially for orders + payments
3. **Revalidate paths** - Use `revalidatePath()` after mutations
4. **Handle errors gracefully** - Return user-friendly error messages
5. **Log important events** - Use activity logs for audit trail
6. **Validate file uploads** - Check type and size before accepting
7. **Use server actions for mutations** - Keep API routes for external integrations only

---

For more information, see:
- `IMPLEMENTATION_STATUS.md` - Feature implementation status
- `SETUP_GUIDE.md` - Setup and deployment guide
