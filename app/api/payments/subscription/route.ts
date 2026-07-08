import { NextRequest, NextResponse } from 'next/server'
import { getPaystackService, PaystackService } from '@/lib/payments/paystack'
import { db } from '@/lib/db'
import { businesses } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { businessId, planId, email } = body

    if (!businessId || !planId || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get business
    const business = await db
      .select()
      .from(businesses)
      .where(eq(businesses.id, businessId))
      .then((rows) => rows[0])

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      )
    }

    // Define plan prices (in GHS)
    const planPrices: Record<string, number> = {
      free: 0,
      basic: 49.99,
      pro: 99.99,
    }

    const amount = planPrices[planId]

    if (amount === undefined) {
      return NextResponse.json(
        { error: 'Invalid plan' },
        { status: 400 }
      )
    }

    // If free plan, just update and return
    if (amount === 0) {
      await db
        .update(businesses)
        .set({
          subscriptionPlan: planId,
          updatedAt: new Date(),
        })
        .where(eq(businesses.id, businessId))

      return NextResponse.json({
        success: true,
        free: true,
        message: 'Subscription updated to free plan',
      })
    }

    // Initialize Paystack payment
    const paystack = getPaystackService()
    const reference = PaystackService.generateReference('SUB')

    const response = await paystack.initializeTransaction({
      email,
      amount: PaystackService.toKobo(amount), // Convert to pesewas
      reference,
      callback_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/${businessId}/subscription/success?reference=${reference}`,
      metadata: {
        businessId,
        planId,
        type: 'subscription',
        businessName: business.name,
      },
      currency: 'GHS',
      channels: ['card', 'mobile_money', 'bank_transfer', 'bank'],
    })

    if (!response.status) {
      throw new Error(response.message || 'Payment initialization failed')
    }

    return NextResponse.json({
      success: true,
      authorization_url: response.data.authorization_url,
      reference: response.data.reference,
    })
  } catch (error: any) {
    console.error('Subscription payment error:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to initialize payment' },
      { status: 500 }
    )
  }
}
