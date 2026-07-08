# Implementation Plan - Customer Order & Product Management

## Features to Implement

### 1. Fix Pricing & Fees Settings ✅ (Will do first)
- Update settings interface to match schema
- Use correct field names: `deliveryFeeFixed`, `expressFeePct`, `taxRate`
- Add toggle for tax enable/disable
- Test delivery fee and tax calculation

### 2. Paystack Payment Integration for Orders (Will do second)
- Create order payment initialization API
- Integrate Paystack on "Create Order" button
- Upload artwork file before payment
- Create order only after successful payment
- Redirect to order success/thank you page
- Show order details and tracking number

### 3. Service Type Options (Will do third)
- Add service type selection to order page:
  1. Design and Print
  2. Print only (I have my design)
  3. Design only (I need only the soft-copy)
- Update order form based on service type
- Hide/show artwork upload based on selection
- Different pricing for each service type

### 4. Product Management Enhancement (Will do fourth)
- Update product creation to support:
  - Design + Print price
  - Print only price
  - Design only price
- Add product edit functionality
- Add product delete functionality
- Update product list with edit/delete buttons

### 5. Database Schema Updates (If needed)
- Check if printMaterials table needs new fields
- Add service type pricing fields if needed
- Migration strategy

## Implementation Order

### Phase 1: Settings & Fees (30 mins)
1. Update BusinessSettings interface
2. Fix settings form fields
3. Update API to use correct schema fields
4. Test fee calculations

### Phase 2: Order Payment Flow (1 hour)
1. Create order creation API with Paystack
2. Upload artwork endpoint
3. Payment initialization
4. Payment verification
5. Order success page
6. Email notifications

### Phase 3: Service Types (45 mins)
1. Add service type selector to order page
2. Conditional form rendering
3. Update pricing API to handle service types
4. Update order creation

### Phase 4: Product Management (1 hour)
1. Update product schema/interface
2. Update product creation form
3. Add edit product page
4. Add delete product functionality
5. Update product list UI

## Timeline
Total estimated time: 3-4 hours of focused work

## Notes
- Will implement in phases
- Each phase will be tested before moving to next
- May need to update database schema
- Will use existing Paystack integration
