import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, customers } from '@/lib/db/schema'
import { eq, and } from 'drizzle-orm'

export async function POST(req: NextRequest) {
  try {
    const { orderNumber, email } = await req.json()

    if (!orderNumber || !email) {
      return NextResponse.json(
        { error: 'Order number and email are required' },
        { status: 400 }
      )
    }

    // Find order with customer email verification
    const order = await db
      .select({
        order: orders,
        customer: customers,
      })
      .from(orders)
      .innerJoin(customers, eq(orders.customerId, customers.id))
      .where(eq(orders.orderNumber, orderNumber))
      .then((rows) => rows[0])

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    // Verify email matches
    if (order.customer.email.toLowerCase() !== email.toLowerCase()) {
      return NextResponse.json(
        { error: 'Order not found or email does not match' },
        { status: 404 }
      )
    }

    return NextResponse.json(order.order)
  } catch (error) {
    console.error('Error looking up order:', error)
    return NextResponse.json(
      { error: 'Failed to lookup order' },
      { status: 500 }
    )
  }
}
