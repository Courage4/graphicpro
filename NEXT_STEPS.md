# Next Steps - Implementation Status

## ✅ Completed
1. Fixed Settings & Fees with correct schema fields
2. Updated database schema with:
   - Service type pricing fields in `printMaterials`
   - `serviceType`, `artworkUrl`, `deliveryMethod`, `paymentReference` in `orders`
3. Pushed schema changes to database

## 🚧 In Progress - Need to Continue

### 1. Update Order Page with Service Types
File: `app/[businessId]/order/page.tsx`
- Add service type selector (3 options)
- Conditional artwork upload (hide for "Design only")
- Use appropriate pricing based on service type

### 2. Create Order with Paystack Payment
Files to create/update:
- `app/api/orders/create/route.ts` - Order creation with payment
- `app/[businessId]/order/success/page.tsx` - Order success page
- Update order page to handle payment flow

### 3. Update Product Management
Files to update:
- `app/dashboard/[businessId]/products/new/page.tsx` - Add service pricing fields
- `app/dashboard/[businessId]/products/[productId]/edit/page.tsx` - Create edit page
- `app/dashboard/[businessId]/products/page.tsx` - Add edit/delete buttons
- `app/api/materials/[materialId]/route.ts` - Add DELETE and PATCH endpoints

## Priority Order
1. Service type selector on order page (30 mins)
2. Paystack payment integration (45 mins)
3. Product edit/delete (30 mins)

Total remaining: ~2 hours
