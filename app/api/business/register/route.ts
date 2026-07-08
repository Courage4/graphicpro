import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { businesses, businessSettings, users, businessMembers } from '@/lib/db/schema'
import { nanoid } from 'nanoid'
import { auth } from '@/lib/auth'
import { headers } from 'next/headers'

export async function POST(req: NextRequest) {
  try {
    // Get authenticated user
    const session = await auth.api.getSession({
      headers: await headers(),
    })

    if (!session) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      )
    }

    const body = await req.json()
    const {
      name,
      type,
      email,
      phone,
      whatsapp,
      country,
      state,
      city,
      address,
      currency,
      subscriptionPlan,
    } = body

    // Validate required fields
    if (!name || !type || !email || !phone || !country || !state || !city) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Create business
    const businessId = `biz_${nanoid(16)}`
    const [business] = await db
      .insert(businesses)
      .values({
        id: businessId,
        ownerId: session.user.id,
        name,
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        email,
        phone,
        whatsapp: whatsapp || null,
        country,
        state,
        city,
        address: address || null,
        status: 'active',
        subscriptionPlan: subscriptionPlan || 'professional',
        subscriptionStatus: 'trial',
        trialEndsAt: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning()

    // Create business settings
    await db.insert(businessSettings).values({
      id: `settings_${nanoid(16)}`,
      businessId: business.id,
      currency: currency || 'GHC',
      taxEnabled: false,
      taxRate: '0',
      expressDeliveryFee: '0',
      deliveryFee: '0',
      allowCustomerRegistration: true,
      requireEmailVerification: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    // Add owner as business member
    await db.insert(businessMembers).values({
      id: `member_${nanoid(16)}`,
      businessId: business.id,
      userId: session.user.id,
      role: 'owner',
      status: 'active',
      joinedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date(),
    })

    return NextResponse.json(business, { status: 201 })
  } catch (error) {
    console.error('Error registering business:', error)
    return NextResponse.json(
      { error: 'Failed to register business' },
      { status: 500 }
    )
  }
}
