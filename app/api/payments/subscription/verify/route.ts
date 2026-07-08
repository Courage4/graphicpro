import { NextRequest, NextResponse } from 'next/server'
import { getPaystackService } from '@/lib/payments/paystack'
import { db } from '@/lib/db'
import { businesses } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { reference } = body

    if (!reference) {
      return NextResponse.json(
        { error: 'Payment reference is required' },
        { status: 400 }
      )
    }

    // Verify payment with Paystack
    const paystack = getPaystackService()
    const verification = await paystack.verifyTransaction(reference)

    if (!verification.status || verification.data.status !== 'success') {
      return NextResponse.json(
        { error: 'Payment verification failed', status: verification.data.status },
        { status: 400 }
      )
    }

    // Extract metadata
    const { businessId, planId } = verification.data.metadata

    if (!businessId || !planId) {
      return NextResponse.json(
        { error: 'Invalid payment metadata' },
        { status: 400 }
      )
    }

    // Update business subscription
    await db
      .update(businesses)
      .set({
        subscriptionPlan: planId,
        updatedAt: new Date(),
      })
      .where(eq(businesses.id, businessId))

    return NextResponse.json({
      success: true,
      verified: true,
      planId,
      businessId,
      amount: verification.data.amount / 100, // Convert from pesewas
      paidAt: verification.data.paid_at,
    })
  } catch (error: any) {
    console.error('Payment verification error:', error)
    return NextResponse.json(
      { error: error.message || 'Payment verification failed' },
      { status: 500 }
    )
  }
}
