import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { orders } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { getPaystackService, PaystackService } from '@/lib/payments/paystack'
import { headers } from 'next/headers'

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({ headers: await headers() })
    const body = await request.json()

    const { orderId, email, callbackUrl } = body

    if (!orderId || !email) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    // Get order
    const order = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .then((rows) => rows[0])

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Check if order is already paid
    if (order.paymentStatus === 'paid') {
      return NextResponse.json(
        { error: 'Order already paid' },
        { status: 400 }
      )
    }

    // Initialize payment with Paystack
    const paystackService = getPaystackService()
    const reference = PaystackService.generateReference('GPO')

    const amountInKobo = PaystackService.toKobo(
      parseFloat(order.totalPrice)
    )

    const paymentData = await paystackService.initializeTransaction({
      email,
      amount: amountInKobo,
      reference,
      callback_url: callbackUrl || `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/${order.businessId}/orders/${orderId}`,
      metadata: {
        orderId: order.id,
        orderNumber: order.orderNumber,
        businessId: order.businessId,
        customerId: order.customerId,
        userId: session?.user?.id,
      },
      currency: order.currency === 'USD' ? 'GHC' : order.currency,
    })

    return NextResponse.json({
      success: true,
      data: paymentData.data,
    })
  } catch (error: any) {
    console.error('Payment initialization error:', error)
    return NextResponse.json(
      { error: error.message || 'Payment initialization failed' },
      { status: 500 }
    )
  }
}
