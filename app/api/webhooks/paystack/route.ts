import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, payments } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { PaystackService } from '@/lib/payments/paystack'
import { getNotificationService, NotificationTemplates } from '@/lib/notifications/notification-service'

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()
    const signature = request.headers.get('x-paystack-signature')

    if (!signature) {
      return NextResponse.json(
        { error: 'Missing signature' },
        { status: 400 }
      )
    }

    // Validate webhook signature
    const isValid = PaystackService.validateWebhookSignature(
      body,
      signature
    )

    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid signature' },
        { status: 401 }
      )
    }

    const event = JSON.parse(body)

    // Handle different event types
    switch (event.event) {
      case 'charge.success':
        await handleSuccessfulPayment(event.data)
        break

      case 'charge.failed':
        await handleFailedPayment(event.data)
        break

      case 'refund.processed':
        await handleRefund(event.data)
        break

      default:
        console.log(`Unhandled event type: ${event.event}`)
    }

    return NextResponse.json({ received: true })
  } catch (error) {
    console.error('Webhook error:', error)
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    )
  }
}

async function handleSuccessfulPayment(data: any) {
  try {
    const reference = data.reference
    const metadata = data.metadata || {}
    const orderId = metadata.orderId

    if (!orderId) {
      console.error('No orderId in payment metadata')
      return
    }

    // Get order
    const order = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .then((rows) => rows[0])

    if (!order) {
      console.error(`Order not found: ${orderId}`)
      return
    }

    // Update or create payment record
    const existingPayment = await db
      .select()
      .from(payments)
      .where(eq(payments.transactionId, reference))
      .then((rows) => rows[0])

    if (existingPayment) {
      // Update existing payment
      await db
        .update(payments)
        .set({
          status: 'completed',
          updatedAt: new Date(),
        })
        .where(eq(payments.id, existingPayment.id))
    } else {
      // Create new payment record
      const paymentId = Math.random().toString(36).substring(7)
      await db.insert(payments).values({
        id: paymentId,
        orderId: order.id,
        businessId: order.businessId,
        amount: PaystackService.fromKobo(data.amount).toString(),
        currency: data.currency,
        status: 'completed',
        paymentMethod: data.channel,
        transactionId: reference,
        stripePaymentIntentId: data.id.toString(),
      })
    }

    // Update order payment status
    await db
      .update(orders)
      .set({
        paymentStatus: 'paid',
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))

    // Send notification to customer
    const notificationService = getNotificationService()
    const template = NotificationTemplates.paymentReceived({
      customerName: data.customer.first_name || data.customer.email,
      orderNumber: order.orderNumber,
      amount: PaystackService.formatCurrency(
        PaystackService.fromKobo(data.amount),
        data.currency
      ),
    })

    await notificationService.sendEmail({
      to: data.customer.email,
      subject: template.subject,
      message: template.message,
      html: template.html,
    })

    console.log(`Payment successful for order ${order.orderNumber}`)
  } catch (error) {
    console.error('Error handling successful payment:', error)
  }
}

async function handleFailedPayment(data: any) {
  try {
    const reference = data.reference
    const metadata = data.metadata || {}
    const orderId = metadata.orderId

    if (!orderId) return

    // Update payment record if exists
    const existingPayment = await db
      .select()
      .from(payments)
      .where(eq(payments.transactionId, reference))
      .then((rows) => rows[0])

    if (existingPayment) {
      await db
        .update(payments)
        .set({
          status: 'failed',
          updatedAt: new Date(),
        })
        .where(eq(payments.id, existingPayment.id))
    }

    console.log(`Payment failed for reference ${reference}`)
  } catch (error) {
    console.error('Error handling failed payment:', error)
  }
}

async function handleRefund(data: any) {
  try {
    const reference = data.transaction_reference

    // Update payment record
    const existingPayment = await db
      .select()
      .from(payments)
      .where(eq(payments.transactionId, reference))
      .then((rows) => rows[0])

    if (existingPayment) {
      await db
        .update(payments)
        .set({
          status: 'refunded',
          updatedAt: new Date(),
        })
        .where(eq(payments.id, existingPayment.id))

      // Update order payment status
      await db
        .update(orders)
        .set({
          paymentStatus: 'refunded',
          updatedAt: new Date(),
        })
        .where(eq(orders.id, existingPayment.orderId))
    }

    console.log(`Refund processed for reference ${reference}`)
  } catch (error) {
    console.error('Error handling refund:', error)
  }
}
