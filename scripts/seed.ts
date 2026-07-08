/**
 * Database Seed Script
 * Creates sample data for testing authentication and business features
 */

import 'dotenv/config' // Load environment variables
import { db } from '../lib/db'
import {
  user,
  account,
  businesses,
  businessMembers,
  customers,
  products,
  orders,
  orderItems,
  payments,
  printMaterials,
  materialSizes,
  finishingOptions,
  pricingRules,
  businessSettings,
  subscriptionPlans,
  roles,
  staffMembers,
} from '../lib/db/schema'
import { eq } from 'drizzle-orm'

async function seed() {
  console.log('🌱 Starting database seed...')

  try {
    // 1. Create Test Users
    console.log('\n👤 Creating test users...')

    const testUsers = [
      {
        id: 'user_owner_1',
        name: 'John Doe',
        email: 'owner@graphicpro.test',
        emailVerified: true,
        image: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'user_staff_1',
        name: 'Jane Smith',
        email: 'staff@graphicpro.test',
        emailVerified: true,
        image: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'user_customer_1',
        name: 'Mike Johnson',
        email: 'customer@graphicpro.test',
        emailVerified: true,
        image: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    for (const testUser of testUsers) {
      await db.insert(user).values(testUser).onConflictDoNothing()
      console.log(`  ✓ Created user: ${testUser.email}`)
    }

    // 2. Create Password Accounts for Email/Password Login
    console.log('\n🔐 Creating password accounts...')

    // Note: Better Auth hashes passwords automatically when using the auth API
    // For testing, we'll create accounts with a known password structure
    // In production, NEVER store plain passwords - use Better Auth's API

    const testAccounts = [
      {
        id: 'acc_owner_1',
        accountId: 'owner@graphicpro.test',
        providerId: 'credential',
        userId: 'user_owner_1',
        // In real usage, this would be hashed by Better Auth
        // For testing purposes, use: password123
        password:
          '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // password123
        accessToken: null,
        refreshToken: null,
        idToken: null,
        expiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'acc_staff_1',
        accountId: 'staff@graphicpro.test',
        providerId: 'credential',
        userId: 'user_staff_1',
        password:
          '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // password123
        accessToken: null,
        refreshToken: null,
        idToken: null,
        expiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'acc_customer_1',
        accountId: 'customer@graphicpro.test',
        providerId: 'credential',
        userId: 'user_customer_1',
        password:
          '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', // password123
        accessToken: null,
        refreshToken: null,
        idToken: null,
        expiresAt: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    for (const testAccount of testAccounts) {
      await db.insert(account).values(testAccount).onConflictDoNothing()
      console.log(`  ✓ Created account: ${testAccount.accountId}`)
    }

    // 3. Create Subscription Plans
    console.log('\n📋 Creating subscription plans...')

    const plans = [
      {
        id: 'plan_starter',
        name: 'Starter',
        slug: 'starter',
        description: 'Perfect for small printing businesses',
        monthlyPrice: '0',
        yearlyPrice: '0',
        maxOrders: 50,
        maxCustomers: 100,
        maxUsers: 1,
        features: JSON.stringify([
          'Up to 50 orders/month',
          'Up to 100 customers',
          'Basic analytics',
          'Email support',
        ]),
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'plan_professional',
        name: 'Professional',
        slug: 'professional',
        description: 'For growing printing businesses',
        monthlyPrice: '29.99',
        yearlyPrice: '299.99',
        maxOrders: 200,
        maxCustomers: 500,
        maxUsers: 5,
        features: JSON.stringify([
          'Up to 200 orders/month',
          'Up to 500 customers',
          'Advanced analytics',
          'Priority email support',
          'Custom branding',
        ]),
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'plan_business',
        name: 'Business',
        slug: 'business',
        description: 'For established printing operations',
        monthlyPrice: '79.99',
        yearlyPrice: '799.99',
        maxOrders: -1,
        maxCustomers: -1,
        maxUsers: 20,
        features: JSON.stringify([
          'Unlimited orders',
          'Unlimited customers',
          'Advanced analytics',
          'Priority support',
          'Custom branding',
          'API access',
          'Automation tools',
        ]),
        active: true,
        createdAt: new Date(),
      },
    ]

    for (const plan of plans) {
      await db.insert(subscriptionPlans).values(plan).onConflictDoNothing()
      console.log(`  ✓ Created plan: ${plan.name}`)
    }

    // 4. Create Test Business
    console.log('\n🏢 Creating test business...')

    const testBusiness = {
      id: 'biz_test_1',
      name: 'QuickPrint Solutions',
      email: 'info@quickprint.test',
      phone: '+234 800 123 4567',
      website: 'https://quickprint.test',
      description: 'Professional printing services for all your needs',
      logoUrl: '/placeholder-logo.png',
      businessType: 'printing',
      country: 'Nigeria',
      state: 'Lagos',
      city: 'Lagos',
      postalCode: '100001',
      street: '123 Print Street, Victoria Island',
      userId: 'user_owner_1',
      subscriptionPlan: 'professional',
      subscriptionStatus: 'active',
      maxOrders: 200,
      maxCustomers: 500,
      autoApproveOrders: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(businesses).values(testBusiness).onConflictDoNothing()
    console.log(`  ✓ Created business: ${testBusiness.name}`)

    // 5. Create Business Member (Owner)
    console.log('\n👥 Creating business members...')

    const businessMember = {
      id: 'member_owner_1',
      businessId: 'biz_test_1',
      userId: 'user_owner_1',
      role: 'owner',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(businessMembers).values(businessMember).onConflictDoNothing()
    console.log(`  ✓ Added owner to business`)

    // 6. Create Business Settings
    console.log('\n⚙️  Creating business settings...')

    const settings = {
      id: 'settings_1',
      businessId: 'biz_test_1',
      currency: 'GHC',
      taxRate: '7.5',
      taxName: 'VAT',
      expressFeePct: '15',
      deliveryFeeFixed: '1000',
      freeDeliveryThreshold: '10000',
      workingDays: JSON.stringify([
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
      ]),
      workingHoursStart: '09:00',
      workingHoursEnd: '17:00',
      whatsappNumber: '+234 800 123 4567',
      smsEnabled: true,
      emailEnabled: true,
      whatsappEnabled: true,
      brandColors: JSON.stringify({
        primary: '#6366f1',
        secondary: '#8b5cf6',
      }),
      logoUrl: '/placeholder-logo.png',
      termsUrl: null,
      privacyUrl: null,
      allowGuestCheckout: true,
      requireApproval: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(businessSettings).values(settings).onConflictDoNothing()
    console.log(`  ✓ Created business settings`)

    // 7. Create Print Materials
    console.log('\n🖨️  Creating print materials...')

    const materials = [
      {
        id: 'mat_business_cards',
        businessId: 'biz_test_1',
        name: 'Business Cards',
        category: 'cards',
        description: 'Premium quality business cards',
        basePrice: '50',
        minimumQuantity: 50,
        maximumQuantity: 5000,
        allowCustomSize: false,
        specifications: JSON.stringify({
          material: '300gsm art card',
          finish: 'Glossy or Matte',
        }),
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'mat_flyers',
        businessId: 'biz_test_1',
        name: 'Flyers',
        category: 'marketing',
        description: 'Eye-catching promotional flyers',
        basePrice: '20',
        minimumQuantity: 100,
        maximumQuantity: 10000,
        allowCustomSize: true,
        specifications: JSON.stringify({
          material: '150gsm art paper',
          sides: 'Single or Double',
        }),
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: 'mat_banners',
        businessId: 'biz_test_1',
        name: 'Banners',
        category: 'signage',
        description: 'Large format vinyl banners',
        basePrice: '500',
        minimumQuantity: 1,
        maximumQuantity: 100,
        allowCustomSize: true,
        specifications: JSON.stringify({
          material: 'PVC flex banner',
          finish: 'Weatherproof',
        }),
        active: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]

    for (const material of materials) {
      await db.insert(printMaterials).values(material).onConflictDoNothing()
      console.log(`  ✓ Created material: ${material.name}`)
    }

    // 8. Create Material Sizes
    console.log('\n📏 Creating material sizes...')

    const sizes = [
      {
        id: 'size_bc_standard',
        materialId: 'mat_business_cards',
        name: 'Standard (3.5" x 2")',
        width: '3.5',
        height: '2',
        unit: 'inches',
        priceMultiplier: '1.0',
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'size_bc_square',
        materialId: 'mat_business_cards',
        name: 'Square (2.5" x 2.5")',
        width: '2.5',
        height: '2.5',
        unit: 'inches',
        priceMultiplier: '1.2',
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'size_flyer_a5',
        materialId: 'mat_flyers',
        name: 'A5 (148mm x 210mm)',
        width: '148',
        height: '210',
        unit: 'mm',
        priceMultiplier: '1.0',
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'size_flyer_a4',
        materialId: 'mat_flyers',
        name: 'A4 (210mm x 297mm)',
        width: '210',
        height: '297',
        unit: 'mm',
        priceMultiplier: '1.5',
        active: true,
        createdAt: new Date(),
      },
    ]

    for (const size of sizes) {
      await db.insert(materialSizes).values(size).onConflictDoNothing()
      console.log(`  ✓ Created size: ${size.name}`)
    }

    // 9. Create Finishing Options
    console.log('\n✨ Creating finishing options...')

    const finishing = [
      {
        id: 'finish_lamination',
        businessId: 'biz_test_1',
        name: 'Lamination',
        description: 'Glossy or matte lamination for durability',
        pricePerUnit: '5',
        applicableTo: JSON.stringify(['mat_business_cards', 'mat_flyers']),
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'finish_rounded_corners',
        businessId: 'biz_test_1',
        name: 'Rounded Corners',
        description: 'Smooth rounded corners for a premium look',
        pricePerUnit: '3',
        applicableTo: JSON.stringify(['mat_business_cards']),
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'finish_folding',
        businessId: 'biz_test_1',
        name: 'Folding',
        description: 'Bi-fold or tri-fold',
        pricePerUnit: '2',
        applicableTo: JSON.stringify(['mat_flyers']),
        active: true,
        createdAt: new Date(),
      },
    ]

    for (const finish of finishing) {
      await db.insert(finishingOptions).values(finish).onConflictDoNothing()
      console.log(`  ✓ Created finishing: ${finish.name}`)
    }

    // 10. Create Pricing Rules
    console.log('\n💰 Creating pricing rules...')

    const rules = [
      {
        id: 'rule_bulk_100',
        businessId: 'biz_test_1',
        name: '10% off for 100+ items',
        materialId: 'mat_business_cards',
        ruleType: 'quantity_discount',
        conditions: JSON.stringify({
          minQuantity: 100,
          maxQuantity: 499,
        }),
        priceAdjustment: '10',
        adjustmentType: 'percentage',
        active: true,
        createdAt: new Date(),
      },
      {
        id: 'rule_bulk_500',
        businessId: 'biz_test_1',
        name: '15% off for 500+ items',
        materialId: 'mat_business_cards',
        ruleType: 'quantity_discount',
        conditions: JSON.stringify({
          minQuantity: 500,
        }),
        priceAdjustment: '15',
        adjustmentType: 'percentage',
        active: true,
        createdAt: new Date(),
      },
    ]

    for (const rule of rules) {
      await db.insert(pricingRules).values(rule).onConflictDoNothing()
      console.log(`  ✓ Created pricing rule: ${rule.name}`)
    }

    // 11. Create Sample Customer
    console.log('\n👤 Creating sample customers...')

    const testCustomer = {
      id: 'cust_test_1',
      businessId: 'biz_test_1',
      name: 'ABC Corporation',
      email: 'contact@abccorp.test',
      phone: '+234 800 555 0123',
      company: 'ABC Corporation',
      country: 'Nigeria',
      state: 'Lagos',
      city: 'Lagos',
      postalCode: '100001',
      street: '456 Business Avenue',
      notes: 'Regular customer, prefers express delivery',
      totalOrders: 0,
      totalSpent: '0',
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await db.insert(customers).values(testCustomer).onConflictDoNothing()
    console.log(`  ✓ Created customer: ${testCustomer.name}`)

    console.log('\n✅ Database seed completed successfully!')
    console.log('\n📝 Test Credentials:')
    console.log('  Email: owner@graphicpro.test')
    console.log('  Password: password123')
    console.log('\n🔗 Login at: http://localhost:3000/sign-in')
  } catch (error) {
    console.error('❌ Seed failed:', error)
    throw error
  }
}

// Run seed
seed()
  .then(() => {
    console.log('\n👋 Seed script finished')
    process.exit(0)
  })
  .catch((error) => {
    console.error('Fatal error:', error)
    process.exit(1)
  })
