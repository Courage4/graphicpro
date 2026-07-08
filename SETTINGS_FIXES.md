# Settings Page - Fixes Applied

## Issues Fixed

### 1. Logo Upload Not Saving to Database
**Problem**: Logo was uploading to the file system but not saving to the database.

**Solution**: 
- Modified `handleLogoUpload` to automatically save the logo URL to the database after successful upload
- Added `folder: 'logos'` parameter to organize uploads
- Auto-refreshes page after successful save

### 2. Settings Not Persisting
**Problem**: Business information and pricing settings were not saving correctly.

**Solution**:
- Enhanced API endpoint to handle dynamic fields
- Added proper error handling and validation
- Added console logging for debugging

### 3. Subscription Plan Updates
**Problem**: Subscription plan changes weren't being saved.

**Solution**:
- Updated business API to accept `subscriptionPlan` field
- Made update logic dynamic to handle partial updates

## Files Modified

### 1. `app/dashboard/[businessId]/settings/settings-client.tsx`
- ✅ Auto-save logo after upload
- ✅ Added comprehensive error handling
- ✅ Added console logging for debugging
- ✅ Fixed duplicate code blocks

### 2. `app/api/business/[businessId]/route.ts`
- ✅ Added support for `subscriptionPlan` updates
- ✅ Made update logic dynamic (only updates provided fields)
- ✅ Better error messages

### 3. `app/api/upload/route.ts`
- ✅ Added file type validation (only images)
- ✅ Added file size validation (max 5MB)
- ✅ Better error messages with details
- ✅ Added success flag to response
- ✅ Added console logging

### 4. Directory Structure
- ✅ Created `public/uploads/logos/` directory
- ✅ Added `.gitkeep` to track empty directory

## How It Works Now

### Logo Upload Flow:
1. User selects image file
2. Client validates file size (max 5MB)
3. File uploads to `/api/upload` with `folder: 'logos'`
4. Server validates file type and size
5. File saved to `public/uploads/logos/[unique-name].[ext]`
6. Server returns URL: `/uploads/logos/[unique-name].[ext]`
7. Client automatically saves URL to database via `/api/business/[businessId]/settings`
8. Page refreshes to show new logo
9. Success message displayed

### Business Info Save Flow:
1. User edits business information
2. Clicks "Save Business Info"
3. Data sent to `/api/business/[businessId]`
4. Database updated with new values
5. Page refreshes
6. Success message displayed

### Settings Save Flow:
1. User edits pricing/fees
2. Clicks "Save Settings"
3. Data sent to `/api/business/[businessId]/settings`
4. If settings exist: UPDATE
5. If settings don't exist: INSERT (creates new record)
6. Page refreshes
7. Success message displayed

## Debugging

### Check Console Logs:
Open browser DevTools (F12) and check:

1. **When uploading logo:**
```
File uploaded successfully: /uploads/logos/[timestamp]-[random].[ext]
```

2. **When saving settings:**
```
Saving settings: { logoUrl: "...", currency: "GHS", ... }
Settings save response: { id: "...", logoUrl: "...", ... }
```

3. **If errors occur:**
```
Settings save error: [error details]
```

### Check Database:
Query to verify settings are saved:
```sql
SELECT * FROM business_settings WHERE business_id = 'biz_test_1';
```

Query to verify business info:
```sql
SELECT * FROM businesses WHERE id = 'biz_test_1';
```

### Check File System:
Logo should be saved at:
```
public/uploads/logos/[timestamp]-[random].[ext]
```

## Testing Checklist

### Logo Upload:
- [ ] Upload a logo (PNG, JPG, GIF, WEBP, SVG)
- [ ] Check console for success message
- [ ] Check logo appears in settings page
- [ ] Refresh page - logo should still show
- [ ] Check dashboard nav - logo should appear
- [ ] Try uploading >5MB file - should show error
- [ ] Try uploading non-image file - should show error

### Business Information:
- [ ] Change business name
- [ ] Change email
- [ ] Change phone
- [ ] Add WhatsApp number
- [ ] Add address
- [ ] Click "Save Business Info"
- [ ] Check success message
- [ ] Refresh page - changes should persist
- [ ] Check dashboard nav - name should update

### Pricing & Fees:
- [ ] Change currency
- [ ] Change delivery fee
- [ ] Change express delivery fee
- [ ] Enable tax
- [ ] Set tax rate
- [ ] Click "Save Settings"
- [ ] Check success message
- [ ] Refresh page - changes should persist

### Subscription:
- [ ] Click "Upgrade Plan"
- [ ] Modal should open with 3 plans
- [ ] Select Basic or Pro plan
- [ ] Should redirect to Paystack
- [ ] Complete payment (or use test mode)
- [ ] Should redirect to celebration page
- [ ] Plan should update in database

## Common Issues & Solutions

### Issue: "Failed to upload logo"
**Cause**: File too large or invalid type
**Solution**: 
- Use image files only (PNG, JPG, GIF, WEBP, SVG)
- Keep file size under 5MB
- Check console for specific error

### Issue: "Failed to save logo"
**Cause**: Database connection or settings table issue
**Solution**:
- Check database connection
- Verify `business_settings` table exists
- Check console for error details

### Issue: Logo doesn't appear after upload
**Cause**: URL path issue or Next.js static file serving
**Solution**:
- Check that file exists in `public/uploads/logos/`
- Try hard refresh (Ctrl+F5)
- Check browser Network tab for 404 errors
- Verify URL in database matches file path

### Issue: Settings don't persist after refresh
**Cause**: Database not updating or page cache
**Solution**:
- Check console for save errors
- Verify API response shows updated data
- Check database directly
- Clear browser cache

### Issue: Changes save but don't show on page
**Cause**: Page not refreshing from server
**Solution**:
- Hard refresh (Ctrl+F5)
- Check `router.refresh()` is called after save
- Clear Next.js cache: delete `.next` folder and restart

## API Endpoints Summary

### POST `/api/upload`
**Request**: FormData with `file` and optional `folder`
**Response**: `{ success: true, url: "/uploads/[folder]/[filename]", ... }`

### PATCH `/api/business/[businessId]`
**Request**: `{ name?, email?, phone?, whatsapp?, address?, subscriptionPlan? }`
**Response**: Updated business object

### PATCH `/api/business/[businessId]/settings`
**Request**: `{ logoUrl?, currency?, taxEnabled?, taxRate?, expressDeliveryFee?, deliveryFee? }`
**Response**: Updated or created settings object

## Next Steps

1. Test all functionality with the checklist above
2. Check console logs for any errors
3. Verify database updates
4. Add Paystack keys for subscription testing
5. Test on different browsers and devices

---

**Status**: ✅ All fixes applied and ready for testing!
